import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const memoryCache = new Map();
const MANIFEST_KEY = 'be-fast-assets-manifest';
const DRACO_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';

export class AssetLoader {
  constructor(renderer = null) {
    this.manifest = null;
    this.renderer = renderer;
    this.gltfLoader = new GLTFLoader();
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath(DRACO_PATH);
    this.gltfLoader.setDRACOLoader(this.dracoLoader);

    if (renderer) {
      this.ktx2Loader = new KTX2Loader();
      this.ktx2Loader.setTranscoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/basis/');
      this.ktx2Loader.detectSupport(renderer);
      this.gltfLoader.setKTX2Loader(this.ktx2Loader);
    }
  }

  async loadManifest(manifestUrl) {
    if (this.manifest) return this.manifest;
    try {
      const response = await fetch(manifestUrl, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`Manifest HTTP ${response.status}`);
      this.manifest = await response.json();
      localStorage.setItem(MANIFEST_KEY, JSON.stringify(this.manifest));
    } catch (_) {
      try {
        this.manifest = JSON.parse(localStorage.getItem(MANIFEST_KEY));
      } catch (_) {}
      this.manifest ||= {
        player: { fallback: 'procedural-character' },
        weapon_sword: { fallback: 'procedural-sword' },
        weapon_axe: { fallback: 'procedural-axe' },
        weapon_bow: { fallback: 'procedural-bow' },
        tree_pine: { fallback: 'procedural-pine' },
        prop_glass: { fallback: 'procedural-glass' },
        env_hdri: { fallback: 'procedural-environment' }
      };
    }
    return this.manifest;
  }

  async loadModel(key, fallbackFactory, options = {}) {
    if (memoryCache.has(key)) return memoryCache.get(key).clone();
    const entry = this.manifest?.[key];
    if (!entry?.url) {
      const fallback = this.createFallback(key, fallbackFactory);
      memoryCache.set(key, fallback);
      return fallback.clone();
    }

    const base = options.baseUrl || new URL('../public/assets/', window.location.href);
    const url = new URL(entry.url, base).href;
    try {
      const gltf = await this.gltfLoader.loadAsync(url);
      const scene = gltf.scene || gltf.scenes?.[0];
      if (!scene) throw new Error(`GLB has no scene: ${key}`);
      this.anchorToGround(scene);
      this.ensureSockets(scene, entry.socket || 'handSocket');
      this.applyExternalPBR(scene, options.textureMaps);
      memoryCache.set(key, scene);
      return scene.clone();
    } catch (error) {
      console.warn(`[AssetLoader] ${key}: external asset unavailable, using fallback`, error);
      const fallback = this.createFallback(key, fallbackFactory);
      memoryCache.set(key, fallback);
      return fallback.clone();
    }
  }

  async loadEnvironment(key = 'env_hdri', fallback = null) {
    const entry = this.manifest?.[key];
    if (!entry?.url) return fallback;
    const base = new URL('../public/assets/', window.location.href);
    const url = new URL(entry.url, base).href;
    try {
      const texture = await new RGBELoader().loadAsync(url);
      const width = texture.image?.width || 0;
      const height = texture.image?.height || 0;
      if (width < 64 || height < 32) {
        throw new Error(`HDR too small for IBL: ${width}x${height}`);
      }
      texture.mapping = THREE.EquirectangularReflectionMapping;
      memoryCache.set(key, texture);
      return texture;
    } catch (error) {
      console.warn('[AssetLoader] HDR unavailable, using procedural environment', error);
      memoryCache.set(key, fallback);
      return fallback;
    }
  }

  createFallback(key, fallbackFactory) {
    if (typeof fallbackFactory === 'function') return fallbackFactory();
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(.8, .8, .8),
      new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: .75 })
    );
    group.add(mesh);
    group.userData.fallback = true;
    group.userData.assetKey = key;
    this.anchorToGround(group);
    this.ensureSockets(group, 'handSocket');
    return group;
  }

  anchorToGround(root) {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    if (!Number.isFinite(box.min.y)) return root;
    root.position.y -= box.min.y;
    root.updateMatrixWorld(true);
    return root;
  }

  ensureSockets(root, socketName) {
    const candidates = [
      socketName,
      'handSocket',
      'Hand_R',
      'hand_r',
      'RightHand',
      'mixamorigRightHand'
    ];
    let socket = null;
    root.traverse(object => {
      if (!socket && candidates.includes(object.name)) socket = object;
    });
    if (!socket) {
      socket = new THREE.Object3D();
      socket.name = 'handSocket';
      root.add(socket);
      socket.position.set(.55, 1.25, .08);
    } else {
      socket.name = 'handSocket';
    }
    root.userData.handSocket = socket;
    return socket;
  }

  applyExternalPBR(root, textureMaps = {}) {
    if (!textureMaps || Object.keys(textureMaps).length === 0) return root;
    const textureLoader = new THREE.TextureLoader();
    root.traverse(object => {
      if (!object.isMesh || !object.material) return;
      const material = object.material;
      if (!Array.isArray(material)) {
        this.applyMaterialMaps(material, textureMaps, textureLoader);
      } else {
        material.forEach(part => this.applyMaterialMaps(part, textureMaps, textureLoader));
      }
    });
    return root;
  }

  applyMaterialMaps(material, textureMaps, textureLoader) {
    const apply = (property, url) => {
      if (!url) return;
      try {
        const texture = textureLoader.load(url);
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.anisotropy = this.renderer?.capabilities?.getMaxAnisotropy?.() || 8;
        if (property === 'map') texture.colorSpace = THREE.SRGBColorSpace;
        material[property] = texture;
        material.needsUpdate = true;
      } catch (_) {}
    };
    apply('map', textureMaps.map);
    apply('normalMap', textureMaps.normalMap);
    apply('roughnessMap', textureMaps.roughnessMap);
    apply('aoMap', textureMaps.aoMap);
  }

  attachWeapon(model, weaponName, socket) {
    const target = socket || model.userData?.handSocket;
    if (target) {
      model.position.set(0, 0, 0);
      model.rotation.set(0, 0, 0);
      target.add(model);
      model.userData.weaponName = weaponName;
    }
    return model;
  }

  dispose() {
    this.dracoLoader.dispose();
    this.ktx2Loader?.dispose();
  }
}
