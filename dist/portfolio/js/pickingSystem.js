import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export class PickingSystem {
  constructor(camera, renderer, root, maxDistance = 5.5) {
    this.camera = camera;
    this.renderer = renderer;
    this.root = root;
    this.maxDistance = maxDistance;
    this.raycaster = new THREE.Raycaster();
    this.raycaster.params.Mesh.threshold = 0.15;
    this.hovered = null;
  }

  screenPoint(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    return new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
  }

  pick(clientX, clientY) {
    this.raycaster.setFromCamera(this.screenPoint(clientX, clientY), this.camera);
    const hits = this.raycaster.intersectObjects(this.root.children, true);
    for (const hit of hits) {
      if (hit.distance > this.maxDistance) continue;
      let object = hit.object;
      while (object && !object.userData?.interactive) object = object.parent;
      if (object) return { object, point: hit.point, distance: hit.distance };
    }
    return null;
  }

  setHover(hit) {
    if (this.hovered?.object === hit?.object) return hit;
    if (this.hovered?.object?.userData?.outline) {
      this.hovered.object.userData.outline.visible = false;
    }
    this.hovered = hit;
    if (hit?.object) {
      const outline = hit.object.userData.outline;
      if (outline) {
        outline.visible = true;
      } else {
        const helper = new THREE.BoxHelper(hit.object, 0xbdf7ff);
        helper.material.depthTest = false;
        helper.material.transparent = true;
        helper.material.opacity = .78;
        hit.object.userData.outline = helper;
        hit.object.parent?.add(helper);
      }
    }
    return hit;
  }

  dispose() {}
}
