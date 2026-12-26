import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import { spawn } from 'node:child_process';

const root = new URL('../', import.meta.url).pathname;

async function run(command, args) {
  await new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, stdio: 'inherit' });
    child.on('exit', code => code === 0 ? resolve() : reject(new Error(`${command} exited ${code}`)));
  });
}

await run(process.execPath, ['scripts/fetch-demo-assets.mjs', '--offline']);

const manifest = JSON.parse(await readFile(join(root, 'public/assets/manifest.json'), 'utf8'));
for (const [key, entry] of Object.entries(manifest)) {
  if (!entry.url) throw new Error(`Missing manifest url: ${key}`);
}

const glbs = [
  'public/assets/models/characters/player.glb',
  'public/assets/models/weapons/sword.glb',
  'public/assets/models/weapons/axe.glb',
  'public/assets/models/weapons/bow.glb',
  'public/assets/models/nature/pine.glb',
  'public/assets/models/props/glass.glb'
];
for (const file of glbs) {
  const bytes = await readFile(join(root, file));
  if (bytes.readUInt32LE(0) !== 0x46546c67) throw new Error(`Invalid GLB: ${file}`);
  console.log(`Valid GLB: ${file}`);
}

const hdr = await readFile(join(root, 'public/assets/environments/sunset.hdr'), 'utf8');
if (!hdr.includes('#?RADIANCE')) throw new Error('Invalid HDR placeholder');

await run(process.execPath, ['scripts/build.mjs']);
console.log('Fallback test passed.');
