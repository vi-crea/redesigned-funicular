import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const SKIN = {
  porcelain: 0xf4d8c3,
  fair: 0xddb08a,
  warm: 0xc98a63,
  brown: 0x95613f,
  deep: 0x583526
};

const HAIR = {
  dark: 0x3b2a22,
  blonde: 0xd8b36a,
  pink: 0xe879f9,
  white: 0xe5e7eb
};

const OUTFIT = {
  violet: 0xa855f7,
  green: 0x22c55e,
  blue: 0x3b82f6,
  red: 0xef4444
};

function limb(geometry, material, position) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createModularCharacter(options = {}) {
  const state = options.state || {};
  const textures = options.textures || null;
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: SKIN[state.skin] || SKIN.warm, roughness: 0.82, map: textures?.skin || null, bumpMap: textures?.skin || null, bumpScale: .018 });
  const hair = new THREE.MeshStandardMaterial({ color: HAIR[state.hair] || HAIR.dark, roughness: 0.68, map: textures?.hair || null, bumpMap: textures?.hair || null, bumpScale: .025 });
  const topTexture = state.textile === 'knit' ? textures?.cotton : state.textile === 'denim' ? textures?.denim : textures?.cotton;
  const top = new THREE.MeshStandardMaterial({ color: OUTFIT[state.outfit] || OUTFIT.violet, roughness: state.textile === 'knit' ? .88 : .72, map: topTexture || null, bumpMap: topTexture || null, bumpScale: state.textile === 'knit' ? .045 : .032 });
  const pants = new THREE.MeshStandardMaterial({ color: state.pants === 'beige' ? 0xc6a66b : state.pants === 'black' ? 0x17151f : 0x31548a, roughness: .82, map: textures?.denim || null, bumpMap: textures?.denim || null, bumpScale: .028 });
  const shoes = new THREE.MeshStandardMaterial({ color: state.shoes === 'white' ? 0xe5e7eb : state.shoes === 'brown' ? 0x6f4a32 : 0x24202f, roughness: .58, metalness: .04, map: textures?.leather || null, bumpMap: textures?.leather || null, bumpScale: .035 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x201825, roughness: 0.75 });

  const pelvis = limb(new THREE.SphereGeometry(.35, 12, 8), pants, new THREE.Vector3(0, 1.12, 0));
  pelvis.scale.set(1, .55, .72);
  group.add(pelvis);

  const torso = limb(new THREE.CapsuleGeometry(.42, .72, 5, 10), top, new THREE.Vector3(0, 1.78, 0));
  torso.scale.set(state.build === 'strong' ? 1.18 : state.build === 'light' ? .88 : 1, 1, .78);
  group.add(torso);

  const neck = limb(new THREE.CylinderGeometry(.12, .14, .24, 10), skin, new THREE.Vector3(0, 2.38, 0));
  group.add(neck);

  const head = limb(new THREE.SphereGeometry(.36, 18, 14), skin, new THREE.Vector3(0, 2.72, 0));
  head.scale.set(.92, 1.05, .9);
  group.add(head);

  const hairMesh = limb(new THREE.SphereGeometry(.365, 18, 10, 0, Math.PI * 2, 0, Math.PI * .48), hair, new THREE.Vector3(0, 2.84, 0));
  hairMesh.scale.set(1, .72, 1);
  group.add(hairMesh);

  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: .38 });
  const iris = new THREE.MeshStandardMaterial({ color: 0x3d2518, roughness: .32 });
  const pupil = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: .25 });
  [-.12, .12].forEach(x => {
    const eye = limb(new THREE.SphereGeometry(.055, 12, 8), eyeWhite, new THREE.Vector3(x, 2.72, .315));
    eye.scale.set(1.18, .82, .42);
    group.add(eye);
    const irisMesh = limb(new THREE.SphereGeometry(.026, 10, 8), iris, new THREE.Vector3(x, 2.72, .36));
    irisMesh.scale.set(1, 1, .35);
    group.add(irisMesh);
    const pupilMesh = limb(new THREE.SphereGeometry(.012, 8, 6), pupil, new THREE.Vector3(x, 2.72, .375));
    group.add(pupilMesh);
  });
  const browMaterial = new THREE.MeshStandardMaterial({ color: HAIR[state.hair] || HAIR.dark, roughness: .8 });
  [-.12, .12].forEach(x => {
    const brow = limb(new THREE.BoxGeometry(.14, .018, .018), browMaterial, new THREE.Vector3(x, 2.81, .33));
    brow.rotation.z = x < 0 ? -.08 : .08;
    group.add(brow);
  });
  const nose = limb(new THREE.SphereGeometry(.035, 10, 8), skin, new THREE.Vector3(0, 2.64, .355));
  nose.scale.set(.75, 1.15, .6);
  group.add(nose);
  const mouth = limb(new THREE.TorusGeometry(.08, .012, 6, 18, Math.PI), new THREE.MeshStandardMaterial({ color: 0x9b4b55, roughness: .65 }), new THREE.Vector3(0, 2.54, .345));
  mouth.rotation.z = Math.PI;
  mouth.scale.set(1, .58, .45);
  group.add(mouth);

  if (state.makeup && state.makeup !== 'none') {
    const makeupColors = { pink: 0xec4899, purple: 0xa855f7, gold: 0xfbbf24, dark: 0x27272a };
    const makeup = limb(new THREE.TorusGeometry(.12, .018, 6, 16, Math.PI), new THREE.MeshStandardMaterial({ color: makeupColors[state.makeup] }), new THREE.Vector3(0, 2.66, .31));
    makeup.rotation.z = Math.PI;
    group.add(makeup);
  }

  if (state.accessory === 'glasses') {
    const glasses = new THREE.Group();
    [-.14, .14].forEach(x => {
      const lens = limb(new THREE.TorusGeometry(.09, .012, 6, 16), dark, new THREE.Vector3(x, 2.72, .34));
      glasses.add(lens);
    });
    const bridge = limb(new THREE.BoxGeometry(.12, .018, .018), dark, new THREE.Vector3(0, 2.72, .34));
    glasses.add(bridge);
    group.add(glasses);
  } else if (state.accessory === 'scarf') {
    const scarf = limb(new THREE.TorusGeometry(.31, .055, 8, 18), new THREE.MeshStandardMaterial({ color: 0xf4b44b }), new THREE.Vector3(0, 2.32, 0));
    scarf.rotation.x = Math.PI / 2;
    group.add(scarf);
  }

  const armPivotL = new THREE.Group();
  armPivotL.position.set(-.56, 2.05, 0);
  const armPivotR = new THREE.Group();
  armPivotR.position.set(.56, 2.05, 0);
  const armGeo = new THREE.CapsuleGeometry(.1, .58, 4, 8);
  const handGeo = new THREE.SphereGeometry(.115, 10, 8);
  armPivotL.add(limb(armGeo, top, new THREE.Vector3(0, -.34, 0)));
  armPivotL.add(limb(handGeo, skin, new THREE.Vector3(0, -.78, 0)));
  armPivotR.add(limb(armGeo, top, new THREE.Vector3(0, -.34, 0)));
  armPivotR.add(limb(handGeo, skin, new THREE.Vector3(0, -.78, 0)));
  group.add(armPivotL, armPivotR);

  const legPivotL = new THREE.Group();
  legPivotL.position.set(-.22, 1.12, 0);
  const legPivotR = new THREE.Group();
  legPivotR.position.set(.22, 1.12, 0);
  const thighGeo = new THREE.CapsuleGeometry(.13, .48, 4, 8);
  const shoeGeo = new THREE.BoxGeometry(.28, .16, .46);
  legPivotL.add(limb(thighGeo, pants, new THREE.Vector3(0, -.36, 0)));
  legPivotL.add(limb(shoeGeo, shoes, new THREE.Vector3(0, -.98, .08)));
  legPivotR.add(limb(thighGeo, pants, new THREE.Vector3(0, -.36, 0)));
  legPivotR.add(limb(shoeGeo, shoes, new THREE.Vector3(0, -.98, .08)));
  group.add(legPivotL, legPivotR);

  const weaponRoot = new THREE.Group();
  weaponRoot.name = 'handSocket';
  weaponRoot.position.set(.12, -.78, .08);
  armPivotR.add(weaponRoot);

  group.userData = {
    armPivotL,
    armPivotR,
    legPivotL,
    legPivotR,
    weaponRoot,
    handSocket: weaponRoot,
    weapon: null,
    action: 'idle',
    actionBlend: 1
  };

  group.updateMatrixWorld(true);
  const feetBox = new THREE.Box3().setFromObject(group);
  if (Number.isFinite(feetBox.min.y)) {
    group.position.y -= feetBox.min.y;
    group.updateMatrixWorld(true);
  }

  const groundGlow = limb(
    new THREE.CircleGeometry(.72, 24),
    new THREE.MeshBasicMaterial({ color: 0xe9d5ff, transparent: true, opacity: .38, depthWrite: false }),
    new THREE.Vector3(0, .03, 0)
  );
  groundGlow.rotation.x = -Math.PI / 2;
  group.add(groundGlow);

  return group;
}

export function equipWeapon(character, weaponName) {
  if (!character.userData) return;
  if (character.userData.weapon) {
    character.userData.weaponRoot.remove(character.userData.weapon);
  }

  let weapon;
  if (weaponName === 'axe') {
    weapon = new THREE.Group();
    weapon.add(limb(new THREE.CylinderGeometry(.035, .035, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0x76512f }), new THREE.Vector3(0, -.2, 0)));
    weapon.add(limb(new THREE.BoxGeometry(.42, .34, .08), new THREE.MeshStandardMaterial({ color: 0xb7bcc7, metalness: .45, roughness: .32 }), new THREE.Vector3(.12, .32, 0)));
  } else if (weaponName === 'bow') {
    weapon = new THREE.Group();
    const bowShape = new THREE.TorusGeometry(.58, .035, 8, 24, Math.PI * 1.45);
    weapon.add(limb(bowShape, new THREE.MeshStandardMaterial({ color: 0x8f6c3d, roughness: .5 }), new THREE.Vector3(0, 0, 0)));
  } else {
    weapon = new THREE.Group();
    weapon.add(limb(new THREE.CylinderGeometry(.045, .045, .82, 8), new THREE.MeshStandardMaterial({ color: 0x5f3f28 }), new THREE.Vector3(0, -.42, 0)));
    weapon.add(limb(new THREE.BoxGeometry(.12, .82, .04), new THREE.MeshStandardMaterial({ color: 0xd8dee8, metalness: .55, roughness: .25 }), new THREE.Vector3(0, .38, 0)));
  }
  weapon.rotation.z = weaponName === 'bow' ? Math.PI / 2 : 0;
  character.userData.weapon = weapon;
  character.userData.weaponRoot.add(weapon);
}

export function animateModularCharacter(character, delta, movement, sprint, attacking = false) {
  if (!character?.userData) return;
  const data = character.userData;
  const time = performance.now() * .001;
  const moving = movement.lengthSq() > .02;
  data.action = attacking ? 'attack' : sprint && moving ? 'run' : moving ? 'walk' : 'idle';
  const speed = data.action === 'run' ? 10 : data.action === 'walk' ? 7 : 2.2;
  const phase = time * speed;
  const blend = Math.min(1, delta * 9);

  let armSwing = moving ? Math.sin(phase) * .48 : Math.sin(time * 1.5) * .035;
  let legSwing = moving ? Math.sin(phase) * .58 : 0;
  if (attacking) {
    armSwing = -1.15;
    legSwing = .12;
  }

  data.armPivotL.rotation.x = THREE.MathUtils.lerp(data.armPivotL.rotation.x, armSwing, blend);
  data.armPivotR.rotation.x = THREE.MathUtils.lerp(data.armPivotR.rotation.x, -armSwing, blend);
  data.legPivotL.rotation.x = THREE.MathUtils.lerp(data.legPivotL.rotation.x, legSwing, blend);
  data.legPivotR.rotation.x = THREE.MathUtils.lerp(data.legPivotR.rotation.x, -legSwing, blend);

  character.position.y = THREE.MathUtils.lerp(character.position.y, moving ? .04 + Math.abs(Math.sin(phase)) * .035 : 0, blend);
}
