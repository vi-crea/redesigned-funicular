import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function terrainHeight(x, z) {
  return (
    Math.sin(x * .045) * 1.1 +
    Math.cos(z * .038) * .9 +
    Math.sin((x + z) * .018) * 1.8
  );
}

export function createTerrain(scene, quality = 'high', textures = null, theme = null) {
  const segments = quality === 'low' ? 28 : quality === 'medium' ? 44 : 72;
  const size = 150;
  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const colors = [];
  const indices = [];
  const color = new THREE.Color();

  for (let iz = 0; iz <= segments; iz++) {
    const z = (iz / segments - .5) * size;
    for (let ix = 0; ix <= segments; ix++) {
      const x = (ix / segments - .5) * size;
      const y = terrainHeight(x, z);
      positions.push(x, y, z);
      const shade = THREE.MathUtils.clamp(.72 + y * .025 + Math.random() * .08, .58, 1);
      color.setRGB(.38 * shade, .58 * shade, .28 * shade);
      colors.push(color.r, color.g, color.b);
    }
  }

  for (let iz = 0; iz < segments; iz++) {
    for (let ix = 0; ix < segments; ix++) {
      const a = iz * (segments + 1) + ix;
      const b = a + 1;
      const c = a + segments + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const terrain = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 1,
      map: textures?.grass || null,
      bumpMap: textures?.soil || null,
      bumpScale: .16
    })
  );
  terrain.receiveShadow = true;
  terrain.userData.getHeight = terrainHeight;
  scene.add(terrain);

  const path = new THREE.Mesh(
    new THREE.RingGeometry(7, 11, 48, 1, 0, Math.PI * 2),
    new THREE.MeshStandardMaterial({ color: 0xb99a63, roughness: 1, map: textures?.sand || null, bumpMap: textures?.stone || null, bumpScale: .08 })
  );
  path.rotation.x = -Math.PI / 2;
  path.position.set(-10, 1.15, -2);
  path.scale.set(2.6, 1.1, 1);
  path.receiveShadow = true;
  scene.add(path);

  const river = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 150),
    new THREE.MeshPhysicalMaterial({
      color: 0x55a9c9,
      roughness: .12,
      metalness: .05,
      normalScale: new THREE.Vector2(.12, .12),
      transmission: .15,
      transparent: true,
      opacity: .82
    })
  );
  river.rotation.x = -Math.PI / 2;
  river.rotation.z = -.18;
  river.position.set(38, .65, 0);
  river.receiveShadow = true;
  scene.add(river);

  addRocks(scene, quality, textures);
  addGrass(scene, quality, textures);
  return terrain;
}

function addRocks(scene, quality, textures) {
  const count = quality === 'low' ? 12 : quality === 'medium' ? 24 : 38;
  const geometry = new THREE.DodecahedronGeometry(1, 0);
  const material = new THREE.MeshStandardMaterial({ color: 0x788087, roughness: .95, map: textures?.stone || null, bumpMap: textures?.stone || null, bumpScale: .16 });
  for (let i = 0; i < count; i++) {
    const angle = i * 2.399;
    const radius = 18 + (i % 9) * 3.8;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (Math.abs(x - 38) < 9) continue;
    const rock = new THREE.Mesh(geometry, material);
    const scale = .35 + (i % 5) * .18;
    rock.scale.set(scale * 1.3, scale * .75, scale);
    rock.position.set(x, terrainHeight(x, z) + scale * .45, z);
    rock.rotation.set(i * .17, i * .31, i * .11);
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
  }
}

function addGrass(scene, quality, textures) {
  if (quality === 'low') return;
  const count = quality === 'medium' ? 300 : 900;
  const geometry = new THREE.ConeGeometry(.09, .72, 3);
  const material = new THREE.MeshStandardMaterial({ color: 0x587f3d, roughness: 1, map: textures?.leaf || null, transparent: true, alphaTest: .15 });
  const grass = new THREE.InstancedMesh(geometry, material, count);
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    let x = (Math.random() - .5) * 110;
    let z = (Math.random() - .5) * 110;
    if (Math.abs(x - 38) < 8) x += 14;
    const y = terrainHeight(x, z);
    const scale = .55 + Math.random() * 1.1;
    matrix.compose(
      new THREE.Vector3(x, y + .25 * scale, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.random() * Math.PI, (Math.random() - .5) * .12)),
      new THREE.Vector3(scale, scale, scale)
    );
    grass.setMatrixAt(i, matrix);
    color.setHSL(.27 + Math.random() * .035, .55, .30 + Math.random() * .12);
    grass.setColorAt(i, color);
  }
  grass.receiveShadow = true;
  grass.castShadow = false;
  scene.add(grass);
}

export function addProceduralTrees(scene, quality = 'high', textures = null) {
  const trees = [];
  const count = quality === 'low' ? 18 : quality === 'medium' ? 32 : 52;
  for (let i = 0; i < count; i++) {
    const angle = i * 2.399;
    const radius = 12 + (i % 11) * 4.1;
    let x = Math.cos(angle) * radius;
    let z = Math.sin(angle) * radius;
    if (Math.abs(x - 38) < 10) x += 16;
    if (Math.abs(x) < 5 && Math.abs(z) < 8) continue;
    const group = new THREE.Group();
    const scale = .75 + (i % 5) * .12;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(.22 * scale, .38 * scale, 2.4 * scale, 8),
      new THREE.MeshStandardMaterial({ color: 0x6b4428, roughness: 1, map: textures?.bark || null, bumpMap: textures?.bark || null, bumpScale: .12 })
    );
    trunk.position.y = 1.2 * scale;
    trunk.castShadow = true;
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.55 * scale, 1),
      new THREE.MeshStandardMaterial({
        color: i % 3 === 0 ? 0x668f4e : i % 3 === 1 ? 0x739c55 : 0x557b43,
        roughness: .88,
        map: textures?.leaf || null,
        bumpMap: textures?.leaf || null,
        bumpScale: .035
      })
    );
    crown.position.y = 3.55 * scale;
    crown.scale.set(1, .82, 1);
    crown.castShadow = true;
    const crownLeft = crown.clone();
    crownLeft.position.set(-.55 * scale, 3.15 * scale, .12 * scale);
    crownLeft.scale.set(.72, .64, .72);
    const crownRight = crown.clone();
    crownRight.position.set(.55 * scale, 3.25 * scale, -.08 * scale);
    crownRight.scale.set(.68, .62, .68);
    group.add(trunk, crown, crownLeft, crownRight);
    group.position.set(x, terrainHeight(x, z), z);
    group.rotation.y = i * 1.37;
    group.userData.interactive = true;
    group.userData.kind = 'tree';
    group.userData.label = 'Arbre';
    scene.add(group);
    trees.push({ trunk: group, crown, radius: 1.05 * scale });
  }
  return trees;
}
