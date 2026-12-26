import { cp, mkdir, rm, access } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const dist = join(root, 'dist');
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

for (const entry of ['index.html', 'portfolio', 'public', 'src']) {
  await cp(join(root, entry), join(dist, entry), { recursive: true });
}

for (const file of [
  'dist/index.html',
  'dist/portfolio/game.html',
  'dist/public/assets/manifest.json'
]) {
  await access(join(root, file));
}

console.log('Build ready in dist/');
