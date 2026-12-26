import { mkdir, writeFile, readFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const offline = process.argv.includes('--offline');
const root = new URL('../', import.meta.url);
const assets = join(root.pathname, 'public/assets');

const dirs = [
  'models/characters',
  'models/weapons',
  'models/nature',
  'models/props',
  'environments',
  'textures'
];

await Promise.all(dirs.map(dir => mkdir(join(assets, dir), { recursive: true })));

function align4(value) {
  return value + ((4 - (value % 4)) % 4);
}

function createBoxGlb(name, size = [1, 1, 1]) {
  const [sx, sy, sz] = size;
  const positions = new Float32Array([
    -sx/2,-sy/2, sz/2,  sx/2,-sy/2, sz/2,  sx/2, sy/2, sz/2, -sx/2, sy/2, sz/2,
    sx/2,-sy/2,-sz/2, -sx/2,-sy/2,-sz/2,-sx/2, sy/2,-sz/2, sx/2, sy/2,-sz/2,
    -sx/2, sy/2, sz/2,  sx/2, sy/2, sz/2,  sx/2, sy/2,-sz/2,-sx/2, sy/2,-sz/2,
    -sx/2,-sy/2,-sz/2, sx/2,-sy/2,-sz/2, sx/2,-sy/2, sz/2,-sx/2,-sy/2, sz/2,
    sx/2,-sy/2, sz/2, sx/2,-sy/2,-sz/2, sx/2, sy/2,-sz/2, sx/2, sy/2, sz/2,
    -sx/2,-sy/2,-sz/2,-sx/2,-sy/2, sz/2,-sx/2, sy/2, sz/2,-sx/2, sy/2,-sz/2
  ]);
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i += 12) {
  }
  for (let i = 0; i < 24; i++) {
    const face = Math.floor(i / 4);
    const normal = [
      [0,0,1], [0,0,-1], [0,1,0], [0,-1,0], [1,0,0], [-1,0,0]
    ][face];
    normals[i*3] = normal[0];
    normals[i*3+1] = normal[1];
    normals[i*3+2] = normal[2];
  }
  const indices = new Uint16Array([
    0,1,2,0,2,3, 4,5,6,4,6,7, 8,9,10,8,10,11,
    12,13,14,12,14,15,16,17,18,16,18,19,20,21,22,20,22,23
  ]);
  const posBytes = Buffer.from(positions.buffer);
  const normBytes = Buffer.from(normals.buffer);
  const idxBytes = Buffer.from(indices.buffer);
  const payload = Buffer.concat([posBytes, normBytes, idxBytes]);

  const posOffset = 0;
  const normOffset = posBytes.length;
  const idxOffset = normOffset + normBytes.length;
  const gltf = {
    asset: { version: '2.0', generator: 'BE FAST demo asset generator' },
    scenes: [{ nodes: [0] }],
    nodes: [{ name: name, mesh: 0 }],
    meshes: [{ name: `${name}_mesh`, primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, mode: 4 }] }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 24, type: 'VEC3', min: [-sx/2,-sy/2,-sz/2], max: [sx/2,sy/2,sz/2] },
      { bufferView: 1, componentType: 5126, count: 24, type: 'VEC3' },
      { bufferView: 2, componentType: 5123, count: 36, type: 'SCALAR', min: [0], max: [23] }
    ],
    bufferViews: [
      { buffer: 0, byteOffset: posOffset, byteLength: posBytes.length, target: 34962 },
      { buffer: 0, byteOffset: normOffset, byteLength: normBytes.length, target: 34962 },
      { buffer: 0, byteOffset: idxOffset, byteLength: idxBytes.length, target: 34963 }
    ],
    buffers: [{ byteLength: payload.length }]
  };

  let json = Buffer.from(JSON.stringify(gltf));
  const jsonPad = align4(json.length) - json.length;
  json = Buffer.concat([json, Buffer.alloc(jsonPad, 0x20)]);
  const binPad = align4(payload.length) - payload.length;
  const bin = Buffer.concat([payload, Buffer.alloc(binPad, 0)]);
  const total = 12 + 8 + json.length + 8 + bin.length;
  const out = Buffer.alloc(total);
  let offset = 0;
  out.writeUInt32LE(0x46546c67, offset); offset += 4;
  out.writeUInt32LE(2, offset); offset += 4;
  out.writeUInt32LE(total, offset); offset += 4;
  out.writeUInt32LE(json.length, offset); offset += 4;
  out.writeUInt32LE(0x4e4f534a, offset); offset += 4;
  json.copy(out, offset); offset += json.length;
  out.writeUInt32LE(bin.length, offset); offset += 4;
  out.writeUInt32LE(0x004e4942, offset); offset += 4;
  bin.copy(out, offset);
  return out;
}

function createHDR() {
  const width = 1;
  const height = 1;
  const header = '#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y 1 +X 1\n';
  const scanlineHeader = Buffer.from([0x02, 0x02, 0x00, 0x01]);
  const rgbe = Buffer.from([224, 205, 180, 128]);
  return Buffer.concat([Buffer.from(header), scanlineHeader, rgbe]);
}

const placeholders = {
  'models/characters/player.glb': [1.0, 2.2, .7],
  'models/weapons/sword.glb': [.12, 1.2, .08],
  'models/weapons/axe.glb': [.75, 1.2, .12],
  'models/weapons/bow.glb': [.75, 1.6, .12],
  'models/nature/pine.glb': [1.8, 4.2, 1.8],
  'models/props/glass.glb': [.35, .55, .35],
};

for (const [path, size] of Object.entries(placeholders)) {
  await writeFile(join(assets, path), createBoxGlb(path, size));
}
await writeFile(join(assets, 'environments/sunset.hdr'), createHDR());

const soldierUrl = 'https://threejs.org/examples/models/gltf/Soldier.glb';
if (!offline) {
  try {
    const response = await fetch(soldierUrl);
    if (response.ok) {
      await writeFile(join(assets, 'models/characters/player.glb'), Buffer.from(await response.arrayBuffer()));
      console.log('Downloaded demo Soldier.glb (Three.js example asset).');
    }
  } catch (_) {
    console.log('Network unavailable; generated valid placeholder assets.');
  }
}

await writeFile(join(assets, 'SOURCES.json'), JSON.stringify({
  'models/characters/player.glb': {
    source: soldierUrl,
    license: 'Three.js example asset / verify upstream license before commercial use',
    mode: offline ? 'placeholder-or-existing' : 'download-or-placeholder'
  },
  placeholderAssets: 'Generated locally as minimal valid GLB 2.0 and RGBE/HDR placeholders.'
}, null, 2));

console.log(`Demo assets ready in ${assets}`);
