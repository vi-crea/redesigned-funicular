import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const cache = new Map();
const overrides = new Map();

function canvasTexture(name, size, painter) {
  if (cache.has(name)) return cache.get(name);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  painter(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.name = name;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  cache.set(name, texture);
  return texture;
}

function noise(ctx, size, base, flecks) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < flecks; i++) {
    const shade = 20 + Math.random() * 70;
    ctx.fillStyle = `rgba(${shade},${shade + 8},${shade - 4},${0.05 + Math.random() * .16})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 4, 1 + Math.random() * 4);
  }
}

export function setTextureOverride(name, url) {
  overrides.set(name, url);
}

export async function loadTexture(name, quality = 'high') {
  const override = overrides.get(name);
  if (override) {
    const texture = await new THREE.TextureLoader().loadAsync(override);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = quality === 'low' ? 2 : quality === 'medium' ? 4 : 8;
    return texture;
  }
  return cache.get(name) || null;
}

export function createProceduralTextures(quality = 'high') {
  const size = quality === 'low' ? 128 : quality === 'medium' ? 256 : 512;

  const grass = canvasTexture('grass', size, (ctx, s) => {
    noise(ctx, s, '#4f7f3f', s * 1.2);
    for (let i = 0; i < s; i += 8) {
      ctx.strokeStyle = i % 16 ? 'rgba(125,170,73,.35)' : 'rgba(37,91,44,.42)';
      ctx.beginPath();
      ctx.moveTo(i, s);
      ctx.lineTo(i + 3, s - 8 - Math.random() * 10);
      ctx.stroke();
    }
  });

  const soil = canvasTexture('soil', size, (ctx, s) => noise(ctx, s, '#74604a', s * 1.5));
  const sand = canvasTexture('sand', size, (ctx, s) => noise(ctx, s, '#c8ad73', s * 1.3));

  const stone = canvasTexture('stone', size, (ctx, s) => {
    noise(ctx, s, '#747981', s * 1.8);
    ctx.strokeStyle = 'rgba(45,49,54,.18)';
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * s, Math.random() * s);
      ctx.lineTo(Math.random() * s, Math.random() * s);
      ctx.stroke();
    }
  });

  const bark = canvasTexture('bark', size, (ctx, s) => {
    noise(ctx, s, '#69472d', s * 1.1);
    ctx.strokeStyle = 'rgba(45,27,18,.42)';
    ctx.lineWidth = 4;
    for (let x = 8; x < s; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x - 8, s * .3, x + 10, s * .65, x - 4, s);
      ctx.stroke();
    }
  });

  const leaf = canvasTexture('leaf', size, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    for (let i = 0; i < s * .8; i++) {
      ctx.fillStyle = `hsl(${105 + Math.random() * 28},${45 + Math.random() * 25}%,${24 + Math.random() * 26}%`;
      ctx.beginPath();
      ctx.arc(Math.random() * s, Math.random() * s, 2 + Math.random() * 7, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const wood = canvasTexture('wood', size, (ctx, s) => {
    noise(ctx, s, '#815733', s * .7);
    ctx.strokeStyle = 'rgba(72,39,20,.28)';
    for (let y = 0; y < s; y += 18) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(s * .3, y + 5, s * .7, y - 5, s, y + 3);
      ctx.stroke();
    }
  });

  const cotton = canvasTexture('cotton', size, (ctx, s) => {
    noise(ctx, s, '#dfe2e8', s * .9);
    ctx.strokeStyle = 'rgba(120,125,135,.12)';
    for (let i = 0; i < s; i += 5) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
    }
  });
  const denim = canvasTexture('denim', size, (ctx, s) => {
    noise(ctx, s, '#31548a', s * 1.2);
    ctx.strokeStyle = 'rgba(210,225,255,.12)';
    ctx.lineWidth = 2;
    for (let i = -s; i < s * 2; i += 9) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + s, s); ctx.stroke();
    }
  });
  const leather = canvasTexture('leather', size, (ctx, s) => noise(ctx, s, '#4b3022', s * 1.8));
  const skin = canvasTexture('skin', size, (ctx, s) => {
    noise(ctx, s, '#c98a63', s * 1.9);
    ctx.strokeStyle = 'rgba(80,45,35,.08)';
    for (let i = 0; i < s; i += 12) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.bezierCurveTo(i + 4, s * .3, i - 3, s * .7, i + 2, s); ctx.stroke();
    }
  });
  const hairTexture = canvasTexture('hair', size, (ctx, s) => {
    noise(ctx, s, '#3b2a22', s * 1.2);
    ctx.strokeStyle = 'rgba(255,220,180,.12)';
    ctx.lineWidth = 2;
    for (let i = 0; i < s; i += 7) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 5, s); ctx.stroke();
    }
  });

  const anisotropy = quality === 'low' ? 2 : quality === 'medium' ? 4 : 8;
  [grass, soil, sand, stone, bark, leaf, wood, cotton, denim, leather, skin, hairTexture].forEach(texture => {
    texture.repeat.set(2, 2);
    texture.anisotropy = anisotropy;
  });

  return { grass, soil, sand, stone, bark, leaf, wood, cotton, denim, leather, skin, hair: hairTexture };
}
