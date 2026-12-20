import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { woodFloor, tiles, marble, fabric, plaster, grass } from './textures.js';
import { CHARACTERS } from './characters.js';

// ============================================================
//  A casa da SDB — dois andares
//  Térreo: sala com TV, cozinha integrada com ilha, jantar e escada.
//  Andar de cima: corredor com 12 quartos (um por personagem).
//  Medidas em metros. X = comprimento (-14 a 14), Z = largura (-6,25 a 6,25).
// ============================================================

export const H = {
  minX: -14, maxX: 14, minZ: -6.25, maxZ: 6.25,
  floor2: 3.2,       // altura do piso de cima
  ceil1: 3.0,        // teto do térreo (embaixo da laje)
  ceil2: 6.2,        // teto de cima
  wall: 0.2,
  stairs: { x0: 11, x1: 13, zBottom: 5.6, zTop: 1.12, steps: 16 },
  hole: { x0: 11, x1: 13, z0: 1.12, z1: 5.75 },
  roomW: 4,
};

// Quarto i: fileira de trás (0–5) ou da frente (6–11).
export function roomRect(i) {
  const back = i < 6;
  const k = i % 6;
  const x0 = H.minX + k * H.roomW;
  return back
    ? { i, back, x0, x1: x0 + H.roomW, z0: H.minZ, z1: -1.25 }
    : { i, back, x0, x1: x0 + H.roomW, z0: 1.25, z1: H.maxZ };
}

export function buildHouse(scene) {
  const colliders = []; // caixas que o jogador não atravessa
  const doors = [];     // portas que abrem sozinhas
  const lights = [];
  const group = new THREE.Group();
  group.name = 'house';
  scene.add(group);

  // ---------- materiais ----------
  const M = {
    wallIn: new THREE.MeshStandardMaterial({ map: plaster('#e7e3dc'), roughness: 0.92 }),
    wallOut: new THREE.MeshStandardMaterial({ map: plaster('#2f3431'), roughness: 0.85 }),
    ceiling: new THREE.MeshStandardMaterial({ color: '#f2f0ec', roughness: 1 }),
    floorGround: new THREE.MeshStandardMaterial({ map: tiles([14, 6.25], '#bdb6ac'), roughness: 0.3, metalness: 0.02 }),
    floorWood: new THREE.MeshStandardMaterial({ map: woodFloor([24, 11]), roughness: 0.55 }),
    stairWood: new THREE.MeshStandardMaterial({ color: '#6e4d33', roughness: 0.5 }),
    darkWood: new THREE.MeshStandardMaterial({ color: '#4a3424', roughness: 0.55 }),
    lightWood: new THREE.MeshStandardMaterial({ color: '#a77c52', roughness: 0.6 }),
    marble: new THREE.MeshStandardMaterial({ map: marble([1, 1]), roughness: 0.15, metalness: 0.0 }),
    cabinet: new THREE.MeshStandardMaterial({ color: '#1f2a24', roughness: 0.45 }),
    cabinetLight: new THREE.MeshStandardMaterial({ color: '#e9e6df', roughness: 0.4 }),
    steel: new THREE.MeshStandardMaterial({ color: '#b9bec3', roughness: 0.25, metalness: 0.9 }),
    black: new THREE.MeshStandardMaterial({ color: '#0d0f10', roughness: 0.3, metalness: 0.2 }),
    blackGlass: new THREE.MeshStandardMaterial({ color: '#08090a', roughness: 0.05, metalness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({ color: '#a9cfe0', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false }),
    frame: new THREE.MeshStandardMaterial({ color: '#1b1e1d', roughness: 0.5, metalness: 0.4 }),
    sofa: new THREE.MeshStandardMaterial({ map: fabric('#5f6a64'), roughness: 1 }),
    sofaDark: new THREE.MeshStandardMaterial({ map: fabric('#3a423d'), roughness: 1 }),
    rug: new THREE.MeshStandardMaterial({ map: fabric('#b9b1a3', [6, 6]), roughness: 1 }),
    rugDark: new THREE.MeshStandardMaterial({ map: fabric('#2c3530', [6, 6]), roughness: 1 }),
    white: new THREE.MeshStandardMaterial({ color: '#f4f4f2', roughness: 0.6 }),
    leaf: new THREE.MeshStandardMaterial({ color: '#2f6b3a', roughness: 0.8 }),
    pot: new THREE.MeshStandardMaterial({ color: '#c9b9a3', roughness: 0.9 }),
    lampOn: new THREE.MeshStandardMaterial({ color: '#fff4dd', emissive: '#ffe2b0', emissiveIntensity: 2.2 }),
    green: new THREE.MeshStandardMaterial({ color: '#2fbf71', roughness: 0.4 }),
    grass: new THREE.MeshStandardMaterial({ map: grass([40, 40]), roughness: 1 }),
    deck: new THREE.MeshStandardMaterial({ map: woodFloor([16, 2.2], '#7a5a3c'), roughness: 0.7 }),
    concrete: new THREE.MeshStandardMaterial({ color: '#9a9b97', roughness: 0.95 }),
    baseboard: new THREE.MeshStandardMaterial({ color: '#2a2f2c', roughness: 0.5 }),
    curtain: new THREE.MeshStandardMaterial({ map: fabric('#d8d0c2', [3, 1]), roughness: 1, side: THREE.DoubleSide }),
    trunk: new THREE.MeshStandardMaterial({ color: '#4a3726', roughness: 1 }),
    tree: new THREE.MeshStandardMaterial({ color: '#2e5a2a', roughness: 0.9 }),
    bush: new THREE.MeshStandardMaterial({ color: '#3b6b2f', roughness: 0.9 }),
  };

  // ---------- ajudantes ----------
  const unit = new THREE.BoxGeometry(1, 1, 1);
  function box(w, h, d, mat, x, y, z, { collide = false, cast = true, receive = true, parent = group, ry = 0 } = {}) {
    const m = new THREE.Mesh(unit, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y + h / 2, z);
    m.rotation.y = ry;
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    if (collide) {
      const rotated = Math.abs(Math.sin(ry)) > 0.5;
      const hw = (rotated ? d : w) / 2, hd = (rotated ? w : d) / 2;
      colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd, minY: y, maxY: y + h });
    }
    return m;
  }
  // Caixa com cantos arredondados (estofados, colchão, almofadas)
  function rbox(w, h, d, mat, x, y, z, { parent = group, r = 0.05, ry = 0 } = {}) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), mat);
    m.position.set(x, y + h / 2, z);
    m.rotation.y = ry;
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const cyl = (rt, rb, h, mat, x, y, z, seg = 24) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y + h / 2, z);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    return m;
  };

  // Parede reta com aberturas (portas e janelas). axis 'x' = parede corre ao longo de X.
  function wall(axis, from, to, at, y0, h, openings = [], mat = M.wallIn) {
    const T = H.wall;
    const ops = [...openings].sort((a, b) => a.a - b.a);
    const seg = (a, b, yb, yt, glass = false) => {
      if (b - a < 0.01 || yt - yb < 0.01) return;
      const len = b - a, mid = (a + b) / 2;
      const mtl = glass ? M.glass : mat;
      const t = glass ? 0.03 : T;
      const [w, d, x, z] = axis === 'x' ? [len, t, mid, at] : [t, len, at, mid];
      const m = box(w, yt - yb, d, mtl, x, yb, z, { collide: true, cast: !glass });
      if (!glass && yb === y0 && mat === M.wallIn) {
        box(axis === 'x' ? len : t + 0.03, 0.09, axis === 'x' ? t + 0.03 : len, M.baseboard, x, yb, z, { cast: false });
      }
      if (glass) {
        m.renderOrder = 2;
        // caixilho fino em volta do vidro
        const fw = 0.05;
        const add = (ww, hh, dd, xx, yy, zz) => box(ww, hh, dd, M.frame, xx, yy, zz, { cast: false });
        if (axis === 'x') {
          add(len, fw, 0.08, mid, yb, at); add(len, fw, 0.08, mid, yt - fw, at);
          add(fw, yt - yb, 0.08, a + fw / 2, yb, at); add(fw, yt - yb, 0.08, b - fw / 2, yb, at);
          if (len > 1.6) add(fw, yt - yb, 0.08, mid, yb, at);
        } else {
          add(0.08, fw, len, at, yb, mid); add(0.08, fw, len, at, yt - fw, mid);
          add(0.08, yt - yb, fw, at, yb, a + fw / 2); add(0.08, yt - yb, fw, at, yb, b - fw / 2);
          if (len > 1.6) add(0.08, yt - yb, fw, at, yb, mid);
        }
      }
    };
    let cur = from;
    for (const o of ops) {
      seg(cur, o.a, y0, y0 + h);
      seg(o.a, o.b, y0, y0 + o.bottom);            // parede embaixo (peitoril)
      seg(o.a, o.b, y0 + o.top, y0 + h);           // parede em cima (verga)
      if (o.glass) seg(o.a, o.b, y0 + o.bottom, y0 + o.top, true);
      cur = o.b;
    }
    seg(cur, to, y0, y0 + h);
  }
  const win = (a, b, bottom = 0.9, top = 2.4) => ({ a, b, bottom, top, glass: true });
  const gap = (a, b, top = 2.2) => ({ a, b, bottom: 0, top });

  // Porta que abre sozinha quando alguém chega perto.
  function door(axis, a, b, at, y0, mat = M.lightWood, opensTo = 1) {
    const w = b - a;
    const pivot = new THREE.Group();
    if (axis === 'x') pivot.position.set(a, y0, at);
    else pivot.position.set(at, y0, a);
    group.add(pivot);
    const leaf = new THREE.Mesh(unit, mat);
    leaf.scale.set(axis === 'x' ? w : 0.05, 2.15, axis === 'x' ? 0.05 : w);
    leaf.position.set(axis === 'x' ? w / 2 : 0, 1.075, axis === 'x' ? 0 : w / 2);
    leaf.castShadow = leaf.receiveShadow = true;
    pivot.add(leaf);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), M.steel);
    knob.position.set(axis === 'x' ? w - 0.1 : 0.05, 1.0, axis === 'x' ? 0.05 : w - 0.1);
    pivot.add(knob);
    const center = axis === 'x' ? new THREE.Vector3(a + w / 2, y0, at) : new THREE.Vector3(at, y0, a + w / 2);
    doors.push({ pivot, center, open: 0, dir: opensTo });
  }

  // Placa com o nome na porta.
  function plate(text, sub, x, y, z, ry) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 160;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#111613'; ctx.fillRect(0, 0, 512, 160);
    ctx.fillStyle = '#2fbf71'; ctx.fillRect(0, 0, 10, 160);
    ctx.fillStyle = '#e9f5ee'; ctx.font = '600 54px system-ui, sans-serif'; ctx.fillText(text, 36, 76);
    ctx.fillStyle = '#8aa39a'; ctx.font = '36px system-ui, sans-serif'; ctx.fillText(sub, 36, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }));
    m.position.set(x, y, z);
    m.rotation.y = ry;
    group.add(m);
  }

  function pointLight(x, y, z, intensity = 6, dist = 9, color = '#ffe8c4') {
    const l = new THREE.PointLight(color, intensity, dist, 2);
    l.position.set(x, y, z);
    group.add(l);
    lights.push(l);
  }
  function ceilingLight(x, y, z, r = 0.22) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03, 24), M.lampOn);
    m.position.set(x, y - 0.015, z);
    group.add(m);
  }
  function plant(x, z, s = 1, y = 0) {
    cyl(0.18 * s, 0.14 * s, 0.4 * s, M.pot, x, y, z);
    for (let i = 0; i < 7; i++) {
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.2 * s, 10, 8), M.leaf);
      const a = i * 0.9;
      l.position.set(x + Math.cos(a) * 0.12 * s, y + (0.55 + (i % 3) * 0.22) * s, z + Math.sin(a) * 0.12 * s);
      l.scale.set(1, 1.4, 1);
      l.castShadow = true;
      group.add(l);
    }
    colliders.push({ minX: x - 0.22 * s, maxX: x + 0.22 * s, minZ: z - 0.22 * s, maxZ: z + 0.22 * s, minY: y, maxY: y + 1.2 * s });
  }

  // Sofá: comprimento ao longo do eixo local X, encosto em -Z local. ry gira.
  function sofa(x, z, len, ry, mat = M.sofa, y = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    group.add(g);
    const p = { parent: g };
    box(len, 0.22, 0.95, M.black, 0, 0.06, 0, p);                 // base
    const n = Math.max(2, Math.round(len / 0.9));
    const cw = (len - 0.3) / n;
    for (let i = 0; i < n; i++) {
      rbox(cw - 0.02, 0.2, 0.74, mat, -len / 2 + 0.15 + cw * (i + 0.5), 0.27, 0.08, { ...p, r: 0.07 }); // assento
      rbox(cw - 0.06, 0.46, 0.2, mat, -len / 2 + 0.15 + cw * (i + 0.5), 0.4, -0.3, { ...p, r: 0.08 }); // almofada encosto
    }
    rbox(len, 0.52, 0.2, mat, 0, 0.26, -0.39, { ...p, r: 0.06 });   // encosto
    rbox(0.16, 0.38, 0.95, mat, -len / 2 + 0.08, 0.26, 0, { ...p, r: 0.06 }); // braços
    rbox(0.16, 0.38, 0.95, mat, len / 2 - 0.08, 0.26, 0, { ...p, r: 0.06 });
    rbox(0.42, 0.34, 0.12, M.sofaDark, -len / 2 + 0.5, 0.5, -0.2, { ...p, r: 0.05 }); // almofadas soltas
    rbox(0.42, 0.34, 0.12, M.sofaDark, len / 2 - 0.5, 0.5, -0.2, { ...p, r: 0.05 });
    // colisão aproximada
    const cos = Math.abs(Math.cos(ry)), sin = Math.abs(Math.sin(ry));
    const hw = (len * cos + 0.95 * sin) / 2, hd = (len * sin + 0.95 * cos) / 2;
    colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd, minY: y, maxY: y + 0.8 });
    return g;
  }
  function table(x, z, w, d, h, top = M.lightWood, legs = M.black, y = 0) {
    box(w, 0.04, d, top, x, y + h - 0.04, z, { collide: true });
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      box(0.05, h - 0.04, 0.05, legs, x + sx * (w / 2 - 0.08), y, z + sz * (d / 2 - 0.08));
  }
  function chair(x, z, ry, y = 0, mat = M.darkWood) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    group.add(g);
    const p = { parent: g };
    box(0.44, 0.05, 0.44, mat, 0, 0.45, 0, p);
    box(0.44, 0.45, 0.04, mat, 0, 0.5, -0.2, p);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.035, 0.45, 0.035, M.black, sx * 0.19, 0, sz * 0.19, p);
    colliders.push({ minX: x - 0.25, maxX: x + 0.25, minZ: z - 0.25, maxZ: z + 0.25, minY: y, maxY: y + 0.9 });
  }

  // ============================================================
  //  TERRENO
  // ============================================================
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), M.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  group.add(ground);
  box(32, 0.12, 4.5, M.deck, 0, -0.1, 8.6);                         // deck na frente
  box(3, 0.12, 12, M.concrete, -1, -0.11, 16.5, { cast: false });   // caminho
  box(30.4, 0.3, 14.4, M.concrete, 0, -0.3, 0, { cast: false });    // fundação

  // ============================================================
  //  PISOS E LAJES
  // ============================================================
  box(28, 0.02, 12.5, M.floorGround, 0, 0, 0, { cast: false });     // piso térreo

  // laje do andar de cima (com o buraco da escada)
  const { hole } = H;
  const slab = (x0, x1, z0, z1, floorMat) => {
    box(x1 - x0, 0.2, z1 - z0, M.ceiling, (x0 + x1) / 2, H.floor2 - 0.2, (z0 + z1) / 2, { cast: true });
    box(x1 - x0, 0.02, z1 - z0, floorMat, (x0 + x1) / 2, H.floor2 - 0.01, (z0 + z1) / 2, { cast: false });
  };
  slab(-14, 10, -6.25, 6.25, M.floorWood);
  slab(10, 14, -6.25, hole.z0, M.floorWood);
  slab(10, hole.x0, hole.z0, hole.z1, M.floorWood);
  slab(hole.x1, 14, hole.z0, hole.z1, M.floorWood);
  slab(10, 14, hole.z1, 6.25, M.floorWood);
  // telhado (teto de cima) com beiral
  box(28.8, 0.25, 13.3, M.wallOut, 0, H.ceil2, 0);
  box(28, 0.02, 12.5, M.ceiling, 0, H.ceil2 - 0.02, 0, { cast: false });

  // ============================================================
  //  PAREDES DO TÉRREO
  // ============================================================
  const h1 = H.floor2 - 0.2; // até a laje
  const extG = (axis, from, to, at, ops) => {
    wall(axis, from, to, at, 0, h1, ops, M.wallIn);
    // pele externa escura, um pouco pra fora
    const T = 0.06, out = at + (at > 0 ? 1 : -1) * (H.wall / 2 + T / 2);
    wall(axis, from - (axis === 'x' ? 0.13 : 0), to + (axis === 'x' ? 0.13 : 0), out, 0, h1, ops, M.wallOut);
  };
  // fundos (cozinha e sala)
  extG('x', -14, 14, -6.25, [win(-12, -9.6), win(-7.4, -5), win(1.6, 4.4, 1.15, 2.4), win(5.6, 8.6, 1.15, 2.4), win(11.2, 13.2)]);
  // frente (porta de entrada em x -1.6..-0.4)
  extG('x', -14, 14, 6.25, [win(-12.5, -9.5, 0.3, 2.5), win(-8, -5, 0.3, 2.5), gap(-1.6, -0.4, 2.3), win(3, 6), win(7, 9.5)]);
  // laterais
  extG('z', -6.25, 6.25, -14, [win(-4, -2.2, 0.9, 2.4), win(2.2, 4, 0.9, 2.4)]);
  extG('z', -6.25, 6.25, 14, [win(-5, -2.5)]);
  door('x', -1.6, -0.4, 6.25, 0, M.darkWood, -1);

  // ============================================================
  //  SALA (x -14 a -3)
  // ============================================================
  box(6.5, 0.015, 5, M.rug, -10.4, 0.01, 0, { cast: false });
  // rack e TV na parede oeste
  box(0.5, 0.45, 3.4, M.darkWood, -13.6, 0.12, 0, { collide: true });
  box(0.04, 0.12, 0.04, M.black, -13.6, 0, -1.5); box(0.04, 0.12, 0.04, M.black, -13.6, 0, 1.5);
  box(0.06, 1.1, 1.95, M.black, -13.86, 1.05, 0);                   // moldura da TV (85")
  const tvCanvas = document.createElement('canvas');
  tvCanvas.width = 1024; tvCanvas.height = 576;
  drawTvIdle(tvCanvas);
  const tvTex = new THREE.CanvasTexture(tvCanvas);
  tvTex.colorSpace = THREE.SRGBColorSpace;
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 1.04), new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false }));
  tv.position.set(-13.82, 1.6, 0);
  tv.rotation.y = Math.PI / 2;
  tv.name = 'tv';
  group.add(tv);
  // soundbar e plantas
  box(0.12, 0.08, 1.1, M.black, -13.6, 0.57, 0);
  plant(-13.5, -2.3, 1.2);
  plant(-13.5, 2.3, 1.0);
  // sofá grande de frente pra TV + chaise
  sofa(-8.2, 0, 3.4, -Math.PI / 2, M.sofa);
  sofa(-10.2, -2.35, 2.2, 0, M.sofa);
  sofa(-10.3, 2.4, 1.0, Math.PI, M.sofaDark);                       // poltrona
  // mesa de centro
  box(1.4, 0.06, 0.8, M.marble, -10.6, 0.36, 0, { collide: true });
  box(1.2, 0.34, 0.6, M.black, -10.6, 0.02, 0);
  // estante na parede dos fundos
  for (let s = 0; s < 5; s++) box(2.4, 0.04, 0.35, M.darkWood, -4.6, 0.3 + s * 0.48, -6.0);
  box(0.04, 2.3, 0.35, M.darkWood, -5.8, 0, -6.0, { collide: true }); box(0.04, 2.3, 0.35, M.darkWood, -3.4, 0, -6.0);
  colliders.push({ minX: -5.8, maxX: -3.4, minZ: -6.2, maxZ: -5.8, minY: 0, maxY: 2.3 });
  const bookCols = ['#7a2e3a', '#2f6fb3', '#c9a227', '#2fbf71', '#e9e6df', '#3d3f45'];
  for (let s = 1; s < 5; s++) for (let b = 0; b < 9; b++)
    if ((b * 7 + s * 3) % 5) box(0.06, 0.24 + ((b + s) % 3) * 0.04, 0.22, new THREE.MeshStandardMaterial({ color: bookCols[(b + s) % 6], roughness: 0.8 }), -5.6 + b * 0.24 + (s % 2) * 0.05, 0.34 + s * 0.48 - 0.48, -6.0);
  // luminária de chão
  cyl(0.15, 0.18, 0.03, M.black, -6.6, 0, -2.5);
  cyl(0.015, 0.015, 1.55, M.black, -6.6, 0, -2.5);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.3, 24, 1, true), M.lampOn);
  shade.position.set(-6.6, 1.65, -2.5);
  group.add(shade);
  pointLight(-6.6, 1.7, -2.5, 3, 6, '#ffd9a8');
  // luzes do teto da sala
  for (const [x, z] of [[-10.5, -2.5], [-10.5, 2.5], [-6, 0]]) ceilingLight(x, H.ceil1, z);
  pointLight(-10.5, 2.7, 0, 9, 11);

  // ============================================================
  //  COZINHA E JANTAR (x -3 a 10)
  // ============================================================
  // bancada nos fundos
  box(8.6, 0.88, 0.62, M.cabinet, 5.1, 0, -5.84, { collide: true });
  box(8.66, 0.04, 0.66, M.marble, 5.1, 0.88, -5.82);
  box(8.6, 0.06, 0.02, M.green, 5.1, 0.92, -5.5, { cast: false });     // filete de LED
  // cuba e torneira
  box(0.7, 0.02, 0.42, M.black, 3.0, 0.905, -5.84);
  cyl(0.015, 0.015, 0.32, M.steel, 3.0, 0.92, -6.02);
  box(0.03, 0.03, 0.18, M.steel, 3.0, 1.22, -5.95);
  // cooktop e coifa
  box(0.75, 0.01, 0.5, M.blackGlass, 7.1, 0.92, -5.84);
  box(0.9, 0.12, 0.5, M.steel, 7.1, 2.05, -5.9);
  box(0.25, 0.9, 0.25, M.steel, 7.1, 2.17, -6.0);
  // geladeira dupla e torre
  box(0.95, 2.05, 0.72, M.steel, 0.25, 0, -5.8, { collide: true });
  box(0.01, 1.9, 0.01, M.black, 0.25, 0.08, -5.43);
  box(0.7, 2.4, 0.66, M.cabinet, -0.6, 0, -5.84, { collide: true });
  // armários de cima entre as janelas
  box(1.1, 0.75, 0.38, M.cabinet, 5.0, 1.55, -6.0);
  box(1.0, 0.75, 0.38, M.cabinet, 9.45, 1.55, -6.0);
  // ilha
  box(3.2, 0.9, 1.05, M.cabinet, 4.6, 0, -2.7, { collide: true });
  box(3.4, 0.05, 1.3, M.marble, 4.6, 0.9, -2.6);
  for (const x of [3.6, 4.6, 5.6]) {
    cyl(0.2, 0.2, 0.05, M.darkWood, x, 0.72, -1.55);
    cyl(0.02, 0.02, 0.72, M.steel, x, 0, -1.55);
    cyl(0.2, 0.22, 0.02, M.steel, x, 0, -1.55);
    colliders.push({ minX: x - 0.22, maxX: x + 0.22, minZ: -1.77, maxZ: -1.33, minY: 0, maxY: 0.8 });
    // pendentes
    cyl(0.005, 0.005, 1.0, M.black, x, 2.0, -2.6);
    const pend = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), M.lampOn);
    pend.position.set(x, 1.95, -2.6);
    group.add(pend);
  }
  pointLight(4.6, 1.8, -2.6, 7, 8);
  // fruteira
  cyl(0.18, 0.12, 0.08, M.white, 4.2, 0.95, -2.6);
  for (let i = 0; i < 5; i++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: ['#d9452b', '#f2b134', '#6aa84f'][i % 3], roughness: 0.5 }));
    f.position.set(4.2 + Math.cos(i) * 0.08, 1.06, -2.6 + Math.sin(i) * 0.08);
    group.add(f);
  }
  // mesa de jantar com 6 cadeiras
  box(3.2, 0.015, 2.2, M.rugDark, 5.2, 0.01, 3.4, { cast: false });
  table(5.2, 3.4, 2.3, 1.0, 0.76, M.lightWood);
  for (const x of [4.4, 5.2, 6.0]) { chair(x, 2.65, 0); chair(x, 4.15, Math.PI); }
  cyl(0.005, 0.005, 0.9, M.black, 5.2, 2.1, 3.4);
  const tableLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 32), M.lampOn);
  tableLamp.position.set(5.2, 2.05, 3.4);
  group.add(tableLamp);
  pointLight(5.2, 1.9, 3.4, 6, 7);
  plant(9.4, 5.6, 1.3);
  plant(-2.5, 5.6, 1.1);
  for (const [x, z] of [[0, 0], [8, 0], [1, 3.5]]) ceilingLight(x, H.ceil1, z);
  pointLight(1, 2.7, 1.5, 7, 10);

  // ============================================================
  //  ESCADA (x 11 a 13, sobe de z 5,6 até z 1,12)
  // ============================================================
  const S = H.stairs;
  const run = (S.zBottom - S.zTop) / S.steps;
  const rise = H.floor2 / S.steps;
  for (let i = 0; i < S.steps; i++) {
    const top = (i + 1) * rise;
    const z1 = S.zBottom - i * run, z0 = z1 - run;
    box(S.x1 - S.x0, rise, run, M.stairWood, (S.x0 + S.x1) / 2, top - rise, (z0 + z1) / 2);
    box(S.x1 - S.x0, top - rise, run, M.cabinetLight, (S.x0 + S.x1) / 2, 0, (z0 + z1) / 2, { cast: false });
    // degrau como obstáculo só pra quem está mais baixo (quem está no degrau anterior passa)
    colliders.push({ minX: S.x0, maxX: S.x1, minZ: z0, maxZ: z1, minY: 0, maxY: top, step: true });
  }
  // corrimão de vidro no lado aberto da escada
  const railLen = Math.hypot(S.zBottom - S.zTop, H.floor2);
  const rail = new THREE.Mesh(unit, M.glass);
  rail.scale.set(0.02, 0.9, railLen);
  rail.position.set(S.x0 - 0.02, H.floor2 / 2 + 0.6, (S.zBottom + S.zTop) / 2);
  rail.rotation.x = Math.atan2(H.floor2, S.zBottom - S.zTop);
  group.add(rail);
  const handrail = new THREE.Mesh(unit, M.black);
  handrail.scale.set(0.05, 0.05, railLen);
  handrail.position.set(S.x0 - 0.02, H.floor2 / 2 + 1.05, (S.zBottom + S.zTop) / 2);
  handrail.rotation.x = rail.rotation.x;
  group.add(handrail);
  // parede de apoio do outro lado da escada
  wall('z', S.zTop - 0.2, 6.25, S.x1 + 0.1, 0, h1, []);
  ceilingLight(12, H.ceil2, -2);
  pointLight(12, 5.6, 0, 6, 10);

  // ============================================================
  //  ANDAR DE CIMA
  // ============================================================
  const y2 = H.floor2;
  const h2 = H.ceil2 - H.floor2;
  // guarda-corpo em volta do buraco da escada
  const guard = (axis, a, b, at) => {
    const len = b - a, mid = (a + b) / 2;
    const [w, d, x, z] = axis === 'x' ? [len, 0.03, mid, at] : [0.03, len, at, mid];
    const g = box(w, 1.0, d, M.glass, x, y2, z, { collide: true, cast: false });
    g.renderOrder = 2;
    box(axis === 'x' ? len : 0.06, 0.05, axis === 'x' ? 0.06 : len, M.black, x, y2 + 1.0, z, { cast: false });
  };
  guard('z', hole.z0, hole.z1, hole.x0);
  guard('z', hole.z0 + 0.0, hole.z1, hole.x1);
  guard('x', hole.x0, hole.x1, hole.z1);

  // paredes externas de cima (com uma janela por quarto)
  const backWins = [], frontWins = [];
  for (let k = 0; k < 6; k++) {
    const x0 = H.minX + k * H.roomW;
    backWins.push(win(x0 + 2.45, x0 + 3.8, 0.75, 2.5));
    frontWins.push(win(x0 + 2.45, x0 + 3.8, 0.75, 2.5));
  }
  backWins.push(win(11, 13, 0.9, 2.3));
  frontWins.push(win(10.6, 13.4, 0.5, 2.5));
  const extU = (axis, from, to, at, ops) => {
    wall(axis, from, to, at, y2, h2, ops, M.wallIn);
    const T = 0.06, out = at + (at > 0 ? 1 : -1) * (H.wall / 2 + T / 2);
    wall(axis, from - (axis === 'x' ? 0.13 : 0), to + (axis === 'x' ? 0.13 : 0), out, y2, h2, ops, M.wallOut);
  };
  extU('x', -14, 14, -6.25, backWins);
  extU('x', -14, 14, 6.25, frontWins);
  extU('z', -6.25, 6.25, -14, [win(-1, 1, 0.9, 2.3)]);
  extU('z', -6.25, 6.25, 14, [win(-4.5, -1.5, 0.9, 2.3)]);
  // ripas de madeira na fachada (por fora), entre as janelas
  const slats = new THREE.MeshStandardMaterial({ map: woodFloor([1, 1], '#8a6646'), roughness: 0.6 });
  slats.map = slats.map.clone(); slats.map.rotation = Math.PI / 2; slats.map.repeat.set(2, 3); slats.map.needsUpdate = true;
  const clad = (x0, x1, y0, y1, z) => box(x1 - x0, y1 - y0, 0.04, slats, (x0 + x1) / 2, y0, z, { cast: false });
  clad(9.65, 14.1, 0.05, 3.0, 6.45); clad(-14.1, -12.6, 0.05, 3.0, 6.45); clad(-4.9, -1.7, 0.05, 3.0, 6.45);
  clad(9.65, 14.1, 0.05, 3.0, -6.45); clad(-0.95, 1.5, 0.05, 3.0, -6.45);
  // faixa entre os andares por fora
  box(28.3, 0.2, 0.08, M.green, 0, H.floor2 - 0.1, 6.42, { cast: false });
  box(28.3, 0.2, 0.08, M.green, 0, H.floor2 - 0.1, -6.42, { cast: false });

  // corredor: paredes com uma porta por quarto
  const doorA = (x0) => x0 + 0.35, doorB = (x0) => x0 + 1.3;
  const corrOps = [];
  for (let k = 0; k < 6; k++) corrOps.push(gap(doorA(H.minX + k * 4), doorB(H.minX + k * 4)));
  wall('x', -14, 10, -1.25, y2, h2, corrOps);
  wall('x', -14, 10, 1.25, y2, h2, corrOps);
  // divisórias entre os quartos
  for (let k = 1; k <= 6; k++) {
    const x = H.minX + k * 4;
    wall('z', -6.25, -1.25, x, y2, h2, []);
    wall('z', 1.25, 6.25, x, y2, h2, []);
  }
  // luzes do corredor
  for (const x of [-11, -5, 1, 7]) ceilingLight(x, H.ceil2, 0, 0.15);
  pointLight(-8, 5.7, 0, 5, 10);
  pointLight(4, 5.7, 0, 5, 10);
  plant(-13.4, 0, 1.0, y2);

  // ============================================================
  //  OS 12 QUARTOS
  // ============================================================
  const rooms = [];
  for (let i = 0; i < 12; i++) {
    const r = roomRect(i);
    const c = CHARACTERS[i];
    const s = r.back ? 1 : -1;              // -1 espelha os quartos da frente
    const zWall = r.back ? r.z0 : r.z1;     // parede externa
    const zDoor = r.back ? r.z1 : r.z0;     // parede do corredor
    const zc = (r.z0 + r.z1) / 2;
    const Z = (d) => zWall + s * d;         // distância a partir da parede externa

    door('x', doorA(r.x0), doorB(r.x0), zDoor, y2, M.lightWood, r.back ? 1 : -1);
    plate(`Quarto ${i + 1}`, c.name, (doorA(r.x0) + doorB(r.x0)) / 2 + 1.0, y2 + 1.55, zDoor + (r.back ? 0.111 : -0.111), r.back ? 0 : Math.PI);

    const blanket = new THREE.MeshStandardMaterial({ map: fabric(c.top), roughness: 1 });
    // tapete
    box(2.2, 0.012, 2.8, M.rug, r.x0 + 1.5, y2, Z(2.4), { cast: false });
    // cama de casal com cabeceira na parede externa
    const bx = r.x0 + 1.5;
    box(1.7, 0.3, 2.1, M.darkWood, bx, y2, Z(1.15));
    colliders.push({ minX: bx - 0.85, maxX: bx + 0.85, minZ: Math.min(Z(0.1), Z(2.2)), maxZ: Math.max(Z(0.1), Z(2.2)), minY: y2, maxY: y2 + 0.7 });
    rbox(1.62, 0.24, 2.0, M.white, bx, y2 + 0.28, Z(1.15), { r: 0.06 });
    rbox(1.7, 0.07, 1.45, blanket, bx, y2 + 0.48, Z(1.45), { r: 0.03 });
    rbox(1.8, 1.05, 0.1, M.sofaDark, bx, y2 + 0.15, Z(0.14), { r: 0.04 });
    for (const dx of [-0.42, 0.42]) rbox(0.62, 0.16, 0.36, M.white, bx + dx, y2 + 0.5, Z(0.4), { r: 0.07 });
    // criados-mudos com abajur
    for (const dx of [-1.15, 1.15]) {
      if (bx + dx < r.x0 + 0.25) continue;
      box(0.45, 0.5, 0.4, M.lightWood, bx + dx, y2, Z(0.3), { collide: true });
      cyl(0.05, 0.07, 0.22, M.black, bx + dx, y2 + 0.5, Z(0.3));
      const ls = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.18, 18, 1, true), M.lampOn);
      ls.position.set(bx + dx, y2 + 0.82, Z(0.3));
      group.add(ls);
    }
    // guarda-roupa na divisória do lado da porta
    box(0.62, 2.3, 1.8, M.cabinetLight, r.x1 - 0.42, y2, Z(3.6) , { collide: true });
    box(0.02, 2.2, 0.01, M.black, r.x1 - 0.73, y2 + 0.05, Z(3.6));
    // escrivaninha embaixo da janela
    box(1.1, 0.04, 0.55, M.lightWood, r.x0 + 3.15, y2 + 0.72, Z(0.4), { collide: true });
    box(0.04, 0.72, 0.5, M.black, r.x0 + 2.62, y2, Z(0.4)); box(0.04, 0.72, 0.5, M.black, r.x0 + 3.68, y2, Z(0.4));
    box(0.5, 0.3, 0.02, M.black, r.x0 + 3.15, y2 + 0.78, Z(0.2));          // monitor
    box(0.48, 0.27, 0.005, M.green, r.x0 + 3.15, y2 + 0.795, Z(0.21 + 0.012 * s));
    chair(r.x0 + 3.15, Z(1.0), r.back ? Math.PI : 0, y2);
    ceilingLight(r.x0 + 2, H.ceil2, zc, 0.2);
    rooms.push({ ...r, spot: new THREE.Vector3(r.x0 + 2.3, y2, Z(3.0)), face: r.back ? 0 : Math.PI });
  }

  // ============================================================
  //  ACABAMENTO: quadros, cortinas, árvores
  // ============================================================
  const art = (x, y, z, ry, w, h, seed) => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = Math.round(512 * (h / w));
    const ctx = c.getContext('2d');
    const pal = [['#1f3b2c', '#2fbf71', '#e9e4da', '#c9a227'], ['#283044', '#d9832b', '#efe6d8', '#7a2e3a'], ['#2b2f36', '#8aa39a', '#e7e3dc', '#2f6fb3']][seed % 3];
    ctx.fillStyle = pal[2]; ctx.fillRect(0, 0, c.width, c.height);
    let r = seed * 9301 + 49297;
    const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = pal[i % 4]; ctx.globalAlpha = 0.85;
      if (i % 2) { ctx.beginPath(); ctx.arc(rnd() * c.width, rnd() * c.height, 40 + rnd() * 140, 0, 7); ctx.fill(); }
      else ctx.fillRect(rnd() * c.width * 0.7, rnd() * c.height * 0.7, 80 + rnd() * 220, 40 + rnd() * 200);
    }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; group.add(g);
    const frame = new THREE.Mesh(unit, M.black); frame.scale.set(w + 0.06, h + 0.06, 0.03); g.add(frame);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
    pic.position.z = 0.017; g.add(pic);
  };
  art(-8.5, 1.55, -6.13, 0, 1.5, 1.0, 1);
  art(6.5, 1.6, 6.13, Math.PI, 0.7, 0.95, 2);
  art(-2.8, 1.6, 6.13, Math.PI, 0.8, 1.1, 3);
  art(-13.88, 4.9, 0, Math.PI / 2, 1.0, 0.7, 4);
  art(9.88, 4.8, 0, -Math.PI / 2, 0.9, 0.6, 5);
  for (let i = 0; i < 12; i++) {
    const r = roomRect(i);
    const zw = r.back ? r.x0 : r.x0; // parede lateral do quarto (lado da cama)
    art(r.x0 + 0.13, y2 + 1.6, (r.z0 + r.z1) / 2 + (r.back ? -0.9 : 0.9), Math.PI / 2, 0.9, 0.6, i + 6);
  }
  // cortinas nas janelas grandes da sala
  const curtain = (x, z, w, h, y = 0.1) => {
    const g = new THREE.PlaneGeometry(w, h, 24, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 18) * 0.04);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.curtain);
    m.position.set(x, y + h / 2, z);
    m.castShadow = true;
    group.add(m);
  };
  for (const x of [-12.8, -9.2, -8.3, -4.7]) curtain(x, 6.0, 0.6, 2.75);
  // árvores e arbustos no terreno
  const tree = (x, z, s = 1) => {
    cyl(0.16 * s, 0.24 * s, 2.6 * s, M.trunk, x, 0, z, 10);
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2 * s * (0.75 + (i % 3) * 0.15), 1), M.tree);
      const a = i * 1.7;
      b.position.set(x + Math.cos(a) * 0.7 * s, (3 + (i % 3) * 0.8) * s, z + Math.sin(a) * 0.7 * s);
      b.castShadow = true;
      group.add(b);
    }
    colliders.push({ minX: x - 0.3 * s, maxX: x + 0.3 * s, minZ: z - 0.3 * s, maxZ: z + 0.3 * s, minY: 0, maxY: 5 });
  };
  for (const [x, z, s] of [[-20, 12, 1.2], [19, 13, 1], [-24, -4, 1.3], [24, -6, 1.1], [-12, -15, 1], [8, -16, 1.25], [27, 6, 0.9], [-27, 8, 1]]) tree(x, z, s);
  for (let i = 0; i < 16; i++) {
    const x = -13 + i * 1.75;
    if (Math.abs(x + 1) < 2.2) continue; // deixa a entrada livre
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), M.bush);
    b.position.set(x, 0.3, 11.3);
    b.scale.set(1.3, 0.8, 1);
    b.castShadow = true;
    group.add(b);
  }

  return { group, colliders, doors, lights, rooms, tv, tvCanvas, tvTex };
}

function drawTvIdle(c) {
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, c.width, c.height);
  g.addColorStop(0, '#0b1a12');
  g.addColorStop(1, '#123524');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#2fbf71';
  ctx.font = '700 150px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SDB', c.width / 2, c.height / 2 + 20);
  ctx.fillStyle = '#cfe9da';
  ctx.font = '40px system-ui, sans-serif';
  ctx.fillText('WORLD', c.width / 2, c.height / 2 + 90);
}

// Altura do chão onde o jogador está: térreo, escada ou andar de cima.
export function floorAt(x, z, y) {
  let best = 0;
  const S = H.stairs;
  if (x >= S.x0 && x <= S.x1 && z >= S.zTop - 0.02 && z <= S.zBottom) {
    const h = THREE.MathUtils.clamp(((S.zBottom - z) / (S.zBottom - S.zTop)) * H.floor2, 0, H.floor2);
    if (h <= y + 0.5) best = Math.max(best, h);
  }
  const inside = x > H.minX && x < H.maxX && z > H.minZ && z < H.maxZ;
  const inHole = x > H.hole.x0 && x < H.hole.x1 && z > H.hole.z0 && z < H.hole.z1;
  if (inside && !inHole && H.floor2 <= y + 0.5) best = Math.max(best, H.floor2);
  return best;
}
