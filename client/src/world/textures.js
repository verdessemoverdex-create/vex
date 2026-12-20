import * as THREE from 'three';

// Texturas geradas no próprio navegador (nada pra baixar): madeira, piso, mármore, tecido, reboco.
// Cada uma é criada uma vez e reaproveitada.

const cache = new Map();

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function make(key, size, draw, repeat = [1, 1]) {
  const k = key + repeat.join('x');
  if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 4;
  cache.set(k, t);
  return t;
}

function noise(ctx, s, amount, seed, alpha = 0.06) {
  const r = rng(seed);
  for (let i = 0; i < amount; i++) {
    const v = r() < 0.5 ? 0 : 255;
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha * r()})`;
    ctx.fillRect(r() * s, r() * s, 1 + r() * 2, 1 + r() * 2);
  }
}

// Piso de tábuas de madeira
export const woodFloor = (repeat, base = '#8a6646') =>
  make('wood' + base, 512, (ctx, s) => {
    const r = rng(7);
    const rows = 8, h = s / rows;
    for (let y = 0; y < rows; y++) {
      let x = -r() * s * 0.5;
      while (x < s) {
        const w = s * (0.35 + r() * 0.4);
        const l = (r() - 0.5) * 22;
        ctx.fillStyle = shade(base, l);
        ctx.fillRect(x, y * h, w, h);
        // veios
        ctx.strokeStyle = 'rgba(40,25,10,.18)';
        for (let g = 0; g < 6; g++) {
          ctx.beginPath();
          const gy = y * h + r() * h;
          ctx.moveTo(x, gy);
          ctx.bezierCurveTo(x + w * 0.3, gy + (r() - 0.5) * 6, x + w * 0.6, gy + (r() - 0.5) * 6, x + w, gy);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(20,12,5,.55)';
        ctx.fillRect(x, y * h, 2, h);
        x += w;
      }
      ctx.fillStyle = 'rgba(20,12,5,.5)';
      ctx.fillRect(0, y * h, s, 2);
    }
    noise(ctx, s, 9000, 3);
  }, repeat);

// Porcelanato grande (térreo e cozinha)
export const tiles = (repeat, base = '#cfc9c0') =>
  make('tile' + base, 512, (ctx, s) => {
    const r = rng(11);
    const n = 2, w = s / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        ctx.fillStyle = shade(base, (r() - 0.5) * 8);
        ctx.fillRect(i * w, j * w, w, w);
        for (let k = 0; k < 4; k++) {
          ctx.strokeStyle = `rgba(120,110,100,${0.05 + r() * 0.06})`;
          ctx.lineWidth = 1 + r() * 2;
          ctx.beginPath();
          ctx.moveTo(i * w + r() * w, j * w);
          ctx.quadraticCurveTo(i * w + r() * w, j * w + r() * w, i * w + r() * w, j * w + w);
          ctx.stroke();
        }
      }
    ctx.fillStyle = 'rgba(90,85,80,.6)';
    for (let i = 0; i <= n; i++) {
      ctx.fillRect(i * w - 1.5, 0, 3, s);
      ctx.fillRect(0, i * w - 1.5, s, 3);
    }
    noise(ctx, s, 6000, 5, 0.04);
  }, repeat);

// Mármore branco (bancada e ilha)
export const marble = (repeat) =>
  make('marble', 512, (ctx, s) => {
    const r = rng(21);
    ctx.fillStyle = '#ecebe7';
    ctx.fillRect(0, 0, s, s);
    for (let k = 0; k < 18; k++) {
      ctx.strokeStyle = `rgba(110,110,115,${0.08 + r() * 0.18})`;
      ctx.lineWidth = 0.5 + r() * 2.5;
      ctx.beginPath();
      let x = r() * s, y = 0;
      ctx.moveTo(x, y);
      while (y < s) {
        x += (r() - 0.5) * 60;
        y += 20 + r() * 40;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    noise(ctx, s, 5000, 9, 0.03);
  }, repeat);

// Tecido (sofá, cama)
export const fabric = (base, repeat = [2, 2]) =>
  make('fabric' + base, 256, (ctx, s) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 2) {
      ctx.fillStyle = `rgba(0,0,0,${y % 4 ? 0.05 : 0.02})`;
      ctx.fillRect(0, y, s, 1);
    }
    for (let x = 0; x < s; x += 2) {
      ctx.fillStyle = 'rgba(255,255,255,.025)';
      ctx.fillRect(x, 0, 1, s);
    }
    noise(ctx, s, 4000, 13, 0.05);
  }, repeat);

// Reboco pintado (paredes)
export const plaster = (base, repeat = [2, 2]) =>
  make('plaster' + base, 256, (ctx, s) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 7000, 17, 0.035);
  }, repeat);

// Grama do quintal
export const grass = (repeat) =>
  make('grass', 256, (ctx, s) => {
    const r = rng(31);
    ctx.fillStyle = '#3c5a2c';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = `hsl(${85 + r() * 30},${30 + r() * 25}%,${18 + r() * 22}%)`;
      ctx.fillRect(r() * s, r() * s, 1, 2 + r() * 3);
    }
  }, repeat);

export function shade(hex, pct) {
  const c = new THREE.Color(hex);
  const hsl = {};
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, THREE.MathUtils.clamp(hsl.l + pct / 100, 0, 1));
  return '#' + c.getHexString();
}
