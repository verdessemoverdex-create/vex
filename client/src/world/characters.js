import * as THREE from 'three';

// Os 12 personagens da casa. O número (0 a 11) também é o número do quarto.
// Nomes e visual são provisórios: troque aqui quando tiver o design de cada um.
export const CHARACTERS = [
  { name: 'Personagem 1',  body: 'm', skin: '#8d5a3b', hair: 'short',   hairColor: '#1b1410', top: '#1f3b2c', bottom: '#2b2f36', shoes: '#f2f2f2', h: 1.80 },
  { name: 'Personagem 2',  body: 'm', skin: '#f1c9a5', hair: 'side',    hairColor: '#5a3a1e', top: '#e9e4da', bottom: '#3b4a63', shoes: '#222222', h: 1.76 },
  { name: 'Personagem 3',  body: 'f', skin: '#c68b5e', hair: 'long',    hairColor: '#24160f', top: '#7a2e3a', bottom: '#1d1d22', shoes: '#f2f2f2', h: 1.66 },
  { name: 'Personagem 4',  body: 'm', skin: '#5c3a24', hair: 'buzz',    hairColor: '#0e0b09', top: '#111315', bottom: '#4b5563', shoes: '#c9a227', h: 1.84 },
  { name: 'Personagem 5',  body: 'm', skin: '#e8b48a', hair: 'curly',   hairColor: '#2a1c12', top: '#2f6fb3', bottom: '#2b2f36', shoes: '#ffffff', h: 1.74 },
  { name: 'Personagem 6',  body: 'm', skin: '#a8714a', hair: 'afro',    hairColor: '#120d0a', top: '#d9832b', bottom: '#2d3a2e', shoes: '#1a1a1a', h: 1.79 },
  { name: 'Personagem 7',  body: 'f', skin: '#f3d2b3', hair: 'ponytail',hairColor: '#b07a3c', top: '#d9d4f2', bottom: '#5b6b8a', shoes: '#ffffff', h: 1.63 },
  { name: 'Personagem 8',  body: 'm', skin: '#c68b5e', hair: 'mohawk',  hairColor: '#111111', top: '#a32626', bottom: '#111111', shoes: '#ffffff', h: 1.78 },
  { name: 'Personagem 9',  body: 'm', skin: '#f1c9a5', hair: 'bald',    hairColor: '#3a2a1e', top: '#3d3f45', bottom: '#6b5a44', shoes: '#4a2f1e', h: 1.82, beard: true },
  { name: 'Personagem 10', body: 'm', skin: '#8d5a3b', hair: 'cap',     hairColor: '#1b1410', top: '#e2e2e2', bottom: '#1f2937', shoes: '#2fbf71', cap: '#2fbf71', h: 1.75 },
  { name: 'Personagem 11', body: 'm', skin: '#e8b48a', hair: 'long',    hairColor: '#3b2617', top: '#384d3a', bottom: '#30343b', shoes: '#222222', h: 1.81, beard: true },
  { name: 'Personagem 12', body: 'm', skin: '#5c3a24', hair: 'twists',  hairColor: '#1a120c', top: '#6d28d9', bottom: '#111827', shoes: '#f2f2f2', h: 1.77 },
];

const mats = new Map();
function mat(color, rough = 0.8) {
  const k = color + rough;
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: rough }));
  return mats.get(k);
}
const geo = {
  limb: new THREE.CapsuleGeometry(1, 1, 4, 10),
  sphere: new THREE.SphereGeometry(1, 24, 18),
  box: new THREE.BoxGeometry(1, 1, 1),
};

function part(g, color, parent, { s = [1, 1, 1], p = [0, 0, 0], r, rough } = {}) {
  const m = new THREE.Mesh(g, mat(color, rough));
  m.scale.set(...s);
  m.position.set(...p);
  if (r) m.rotation.set(...r);
  m.castShadow = true;
  parent.add(m);
  return m;
}

// Membro com articulação: um "pivô" no ombro/quadril e outro no cotovelo/joelho.
function limb(parent, at, len, rad, colorTop, colorBottom, end) {
  const upper = new THREE.Group();
  upper.position.set(...at);
  parent.add(upper);
  part(geo.limb, colorTop, upper, { s: [rad, len / 4, rad], p: [0, -len / 4, 0] });
  const lower = new THREE.Group();
  lower.position.y = -len / 2;
  upper.add(lower);
  part(geo.limb, colorBottom, lower, { s: [rad * 0.88, len / 4, rad * 0.88], p: [0, -len / 4, 0] });
  if (end) end(lower, -len / 2);
  return { upper, lower };
}

// Monta o boneco. Ele olha para +Z e tem os pés em y = 0.
export function buildCharacter(index) {
  const c = CHARACTERS[index % CHARACTERS.length];
  const f = c.body === 'f';
  const root = new THREE.Group();
  const body = new THREE.Group();
  const scale = c.h / 1.78;
  body.scale.setScalar(scale);
  root.add(body);

  const hipY = 0.92;
  const shoulderW = f ? 0.2 : 0.235;
  const hips = new THREE.Group();
  hips.position.y = hipY;
  body.add(hips);
  part(geo.sphere, c.bottom, hips, { s: [f ? 0.185 : 0.17, 0.13, 0.12], p: [0, 0.02, 0] });

  const torso = new THREE.Group();
  torso.position.y = 0.06;
  hips.add(torso);
  // tronco: cintura + peito
  part(geo.limb, c.top, torso, { s: [f ? 0.13 : 0.155, 0.12, 0.11], p: [0, 0.16, 0] });
  part(geo.limb, c.top, torso, { s: [f ? 0.15 : 0.17, 0.11, 0.13], p: [0, 0.38, 0], r: [0, 0, Math.PI / 2] });
  part(geo.sphere, c.top, torso, { s: [shoulderW, 0.14, 0.13], p: [0, 0.4, 0] });
  part(geo.limb, c.skin, torso, { s: [0.052, 0.035, 0.052], p: [0, 0.58, 0] }); // pescoço

  const head = new THREE.Group();
  head.position.y = 0.75;
  torso.add(head);
  part(geo.sphere, c.skin, head, { s: [0.108, 0.135, 0.122], rough: 0.6 });
  part(geo.sphere, c.skin, head, { s: [0.018, 0.03, 0.02], p: [0, -0.01, 0.121] }); // nariz
  for (const x of [-0.037, 0.037]) {
    part(geo.sphere, '#f4f1ec', head, { s: [0.016, 0.012, 0.008], p: [x, 0.02, 0.108], rough: 0.3 });
    part(geo.sphere, '#2a1a10', head, { s: [0.008, 0.008, 0.006], p: [x, 0.02, 0.114], rough: 0.2 });
    part(geo.box, c.hairColor, head, { s: [0.035, 0.008, 0.01], p: [x, 0.05, 0.111] }); // sobrancelha
    part(geo.sphere, c.skin, head, { s: [0.015, 0.03, 0.02], p: [x * 2.95, 0, 0] }); // orelha
  }
  part(geo.box, '#7a3e34', head, { s: [0.04, 0.008, 0.01], p: [0, -0.065, 0.108] }); // boca
  if (c.beard) part(geo.sphere, c.hairColor, head, { s: [0.095, 0.07, 0.09], p: [0, -0.07, 0.03] });
  hair(head, c);

  const hand = (lower, y) => part(geo.sphere, c.skin, lower, { s: [0.045, 0.065, 0.032], p: [0, y - 0.045, 0] });
  const armL = limb(torso, [-(shoulderW + 0.03), 0.43, 0], 0.58, 0.056, c.top, c.skin, hand);
  const armR = limb(torso, [shoulderW + 0.03, 0.43, 0], 0.58, 0.056, c.top, c.skin, hand);
  const shoe = (lower, y) => part(geo.box, c.shoes, lower, { s: [0.11, 0.08, 0.26], p: [0, y - 0.035, 0.045], rough: 0.5 });
  const legL = limb(hips, [-0.095, -0.02, 0], 0.86, 0.082, c.bottom, c.bottom, shoe);
  const legR = limb(hips, [0.095, -0.02, 0], 0.86, 0.082, c.bottom, c.bottom, shoe);
  armL.upper.rotation.z = 0.08;
  armR.upper.rotation.z = -0.08;

  root.userData = { c, hips, torso, head, armL, armR, legL, legR, phase: Math.random() * 6, walk: 0, hipY };
  return root;
}

function hair(head, c) {
  const col = c.hairColor;
  const cap = (s = [0.115, 0.12, 0.128], p = [0, 0.025, -0.008]) =>
    part(new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), col, head, { s, p, rough: 0.9 });
  switch (c.hair) {
    case 'short': cap(); break;
    case 'buzz': cap([0.111, 0.11, 0.126], [0, 0.03, -0.004]); break;
    case 'side': cap(); part(geo.sphere, col, head, { s: [0.09, 0.04, 0.07], p: [0.02, 0.11, 0.04], rough: 0.9 }); break;
    case 'curly':
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        part(geo.sphere, col, head, { s: [0.04, 0.04, 0.04], p: [Math.cos(a) * 0.08, 0.09 + (i % 2) * 0.02, Math.sin(a) * 0.08 - 0.01], rough: 1 });
      }
      cap();
      break;
    case 'afro': part(geo.sphere, col, head, { s: [0.15, 0.14, 0.15], p: [0, 0.07, -0.02], rough: 1 }); break;
    case 'twists':
      cap();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        part(geo.limb, col, head, { s: [0.015, 0.03, 0.015], p: [Math.cos(a) * 0.09, 0.08, Math.sin(a) * 0.09 - 0.01], r: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], rough: 1 });
      }
      break;
    case 'mohawk':
      cap([0.111, 0.11, 0.126], [0, 0.03, -0.004]);
      part(geo.box, col, head, { s: [0.03, 0.07, 0.2], p: [0, 0.13, -0.01], rough: 1 });
      break;
    case 'long':
      cap();
      part(geo.limb, col, head, { s: [0.1, 0.1, 0.05], p: [0, -0.1, -0.07], rough: 0.9 });
      break;
    case 'ponytail':
      cap();
      part(geo.limb, col, head, { s: [0.035, 0.08, 0.035], p: [0, -0.04, -0.15], r: [0.5, 0, 0], rough: 0.9 });
      break;
    case 'cap':
      cap([0.104, 0.1, 0.118]);
      part(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), c.cap, head, { s: [0.11, 0.09, 0.122], p: [0, 0.04, -0.005] });
      part(geo.box, c.cap, head, { s: [0.16, 0.01, 0.1], p: [0, 0.05, 0.13] });
      break;
    case 'bald':
    default:
      break;
  }
}

// Anima o boneco: speed em m/s (0 = parado), sit = sentado.
export function animateCharacter(root, dt, speed, { sit = false, wave = false } = {}) {
  const u = root.userData;
  const target = Math.min(1, speed / 3);
  u.walk += (target - u.walk) * Math.min(1, dt * 8);
  u.phase += dt * (4 + speed * 2.4);
  const w = u.walk;
  const s = Math.sin(u.phase);
  const breathe = Math.sin(u.phase * 0.25) * 0.008;

  if (sit) {
    u.hips.position.y = u.hipY * 0.52;
    for (const L of [u.legL, u.legR]) { L.upper.rotation.x = -1.5; L.lower.rotation.x = 1.5; }
    u.armL.upper.rotation.x = u.armR.upper.rotation.x = -0.3;
    u.armL.lower.rotation.x = u.armR.lower.rotation.x = -0.6;
    return;
  }
  u.hips.position.y = u.hipY + Math.abs(Math.cos(u.phase)) * 0.03 * w + breathe;
  u.legL.upper.rotation.x = s * 0.6 * w;
  u.legR.upper.rotation.x = -s * 0.6 * w;
  u.legL.lower.rotation.x = Math.max(0, -s) * 0.9 * w + 0.02;
  u.legR.lower.rotation.x = Math.max(0, s) * 0.9 * w + 0.02;
  u.armL.upper.rotation.x = -s * 0.5 * w;
  u.armR.upper.rotation.x = s * 0.5 * w;
  u.armL.lower.rotation.x = u.armR.lower.rotation.x = -0.15 - 0.35 * w;
  u.torso.rotation.y = s * 0.08 * w;
  u.head.rotation.y = -s * 0.05 * w;
  if (wave) {
    u.armR.upper.rotation.x = -2.7;
    u.armR.upper.rotation.z = -0.3 + Math.sin(u.phase * 3) * 0.25;
    u.armR.lower.rotation.x = -0.4;
  } else {
    u.armR.upper.rotation.z = -0.08;
  }
}
