import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildHouse, floorAt, H } from './house.js';
import { buildCharacter, animateCharacter, CHARACTERS } from './characters.js';
import { FirstPersonControls } from './controls.js';
import { makeAvatar, animateAvatar } from './avatars.js';

const WALK = 2.6, RUN = 5.0, EYE = 1.62, RADIUS = 0.28, SEND_HZ = 12;

export const QUALITY = {
  baixa: { pixelRatio: 0.75, shadows: false, shadowSize: 512, lights: false, ao: false },
  media: { pixelRatio: 1, shadows: true, shadowSize: 1024, lights: true, ao: false },
  alta: { pixelRatio: 1.5, shadows: true, shadowSize: 2048, lights: true, ao: true },
};

export class World {
  constructor(canvas, { onMove, joystick, quality = 'media', avatars = null } = {}) {
    this.onMove = onMove;
    this.avatars = avatars; // pessoas realistas (ou null = bonecos simples)
    this.players = new Map(); // id -> { mesh, target, ry, char, anim, speed, last }
    this.me = null;
    this.lastSend = 0;
    this.lastSent = '';
    this.vy = 0;

    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = (this.scene = new THREE.Scene());
    scene.fog = new THREE.Fog('#c9dbe6', 60, 160);
    // céu de verdade com o sol na mesma direção da luz
    const sky = new Sky();
    sky.scale.setScalar(1000);
    const su = sky.material.uniforms;
    su.turbidity.value = 4;
    su.rayleigh.value = 1.4;
    su.mieCoefficient.value = 0.004;
    su.mieDirectionalG.value = 0.82;
    su.sunPosition.value.set(18, 24, 14).normalize();
    scene.add(sky);
    const pmrem = new THREE.PMREMGenerator(r);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(72, 1, 0.05, 300);
    this.camera.rotation.order = 'YXZ';

    scene.add(new THREE.HemisphereLight('#dfeefa', '#6b5a44', 0.55));
    const sun = (this.sun = new THREE.DirectionalLight('#fff1dc', 2.6));
    sun.position.set(18, 24, 14);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 12, bottom: -12, near: 1, far: 70 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    this.house = buildHouse(scene);
    this.colliders = this.house.colliders;

    // Os 12 personagens ficam no próprio quarto quando o dono não está online.
    this.residents = this.house.rooms.map((room, i) => {
      const m = this.makeBody(i);
      m.position.copy(room.spot);
      m.rotation.y = room.face;
      scene.add(m);
      return m;
    });

    this.controls = new FirstPersonControls(canvas, joystick);
    this.dancing = false;
    this.onDanceKey = (e) => {
      if (e.code === 'KeyG' && !(e.target instanceof HTMLInputElement)) this.dancing = !this.dancing;
    };
    addEventListener('keydown', this.onDanceKey);

    // sombra de contato (oclusão de ambiente) só na qualidade alta
    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(scene, this.camera));
    this.gtao = new GTAOPass(scene, this.camera, 1, 1);
    this.gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1, scale: 1.2 });
    this.gtao.blendIntensity = 0.85;
    this.composer.addPass(this.gtao);
    this.composer.addPass(new OutputPass());
    this.setQuality(quality);

    this.resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      r.setSize(w, h, false);
      this.composer?.setPixelRatio(r.getPixelRatio());
      this.composer?.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    };
    this.ro = new ResizeObserver(this.resize);
    this.ro.observe(canvas);
    this.resize();

    this.clock = new THREE.Clock();
    r.setAnimationLoop(() => this.frame());
  }

  makeBody(i) {
    if (this.avatars) {
      try { return makeAvatar(this.avatars, i); } catch (e) { console.warn('avatar', e); }
    }
    return buildCharacter(i);
  }

  animate(m, dt, speed, anim) {
    if (m.userData.realistic) animateAvatar(m, dt, speed, { dance: anim === 'dance' });
    else animateCharacter(m, dt, speed, { sit: anim === 'sit', wave: anim === 'wave' });
  }

  setQuality(name) {
    const q = QUALITY[name] || QUALITY.media;
    this.quality = name;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, q.pixelRatio));
    this.renderer.shadowMap.enabled = q.shadows;
    this.sun.castShadow = q.shadows;
    this.sun.shadow.mapSize.set(q.shadowSize, q.shadowSize);
    this.sun.shadow.map?.dispose();
    this.sun.shadow.map = null;
    for (const l of this.house.lights) l.visible = q.lights;
    this.scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
    this.resize?.();
  }

  // ---------- jogadores ----------
  setMe(p) {
    this.me = { id: p.id, char: p.char, pos: new THREE.Vector3(p.x, p.y, p.z) };
    this.controls.yaw = p.ry - Math.PI;
    this.controls.pitch = 0;
    this.refreshResidents();
  }

  addPlayer(p) {
    if (p.id === this.me?.id) return;
    if (this.players.has(p.id)) this.removePlayer(p.id);
    const mesh = this.makeBody(p.char ?? 0);
    mesh.position.set(p.x, p.y, p.z);
    mesh.rotation.y = p.ry;
    mesh.add(nameTag(p.name));
    const ring = speakRing();
    mesh.add(ring);
    mesh.userData.ring = ring;
    this.scene.add(mesh);
    this.players.set(p.id, { mesh, target: new THREE.Vector3(p.x, p.y, p.z), ry: p.ry, char: p.char ?? 0, anim: p.anim, speed: 0 });
    this.refreshResidents();
  }

  removePlayer(id) {
    const p = this.players.get(id);
    if (!p) return;
    this.scene.remove(p.mesh);
    p.mesh.traverse((o) => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } });
    this.players.delete(id);
    this.refreshResidents();
  }

  clearPlayers() {
    for (const id of [...this.players.keys()]) this.removePlayer(id);
  }

  // Quem está online aparece andando; o boneco parado no quarto some.
  refreshResidents() {
    const used = new Set([...this.players.values()].map((p) => p.char));
    if (this.me) used.add(this.me.char);
    this.residents.forEach((m, i) => (m.visible = !used.has(i)));
  }

  applyState(rows) {
    for (const [id, x, y, z, ry, anim] of rows) {
      const p = this.players.get(id);
      if (!p) continue;
      p.target.set(x, y, z);
      p.ry = ry;
      p.anim = anim;
    }
  }

  // ---------- colisão ----------
  collide(pos, y) {
    const head = y + 1.75;
    for (let pass = 0; pass < 2; pass++) {
      for (const b of this.colliders) {
        // degraus da escada só barram quem está bem mais baixo (quem sobe usa a rampa invisível)
        const feet = y + (b.step ? 0.65 : 0.3);
        if (b.maxY <= feet || b.minY >= head) continue;
        const cx = Math.max(b.minX, Math.min(pos.x, b.maxX));
        const cz = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
        const dx = pos.x - cx, dz = pos.z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= RADIUS * RADIUS) continue;
        if (d2 > 1e-8) {
          const d = Math.sqrt(d2);
          pos.x = cx + (dx / d) * RADIUS;
          pos.z = cz + (dz / d) * RADIUS;
        } else {
          // centro dentro da caixa: empurra pelo lado mais perto
          const out = [b.maxX - pos.x, pos.x - b.minX, b.maxZ - pos.z, pos.z - b.minZ];
          const i = out.indexOf(Math.min(...out));
          if (i === 0) pos.x = b.maxX + RADIUS; else if (i === 1) pos.x = b.minX - RADIUS;
          else if (i === 2) pos.z = b.maxZ + RADIUS; else pos.z = b.minZ - RADIUS;
        }
      }
    }
  }

  // ---------- loop ----------
  frame() {
    const raw = this.clock.getDelta();
    this.update(Math.min(raw, 0.05));
    this.onFrame?.(raw);
    if (QUALITY[this.quality].ao) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    this.watchFps(raw);
  }

  // Se o aparelho não aguentar, baixa a qualidade sozinho (só nos primeiros segundos).
  watchFps(dt) {
    if (this.autoDone || !this.me) return;
    this.fpsT = (this.fpsT || 0) + dt;
    this.fpsN = (this.fpsN || 0) + 1;
    if (this.fpsT < 4) return;
    const fps = this.fpsN / this.fpsT;
    this.fpsT = this.fpsN = 0;
    const order = ['alta', 'media', 'baixa'];
    const i = order.indexOf(this.quality);
    if (fps < 28 && i < 2) { this.setQuality(order[i + 1]); this.onAutoQuality?.(order[i + 1]); }
    else this.autoDone = true;
  }

  // Lógica de um quadro (movimento, colisão, portas, animações), sem desenhar.
  update(dt) {
    const c = this.controls;
    let moving = false;

    if (this.me) {
      const pos = this.me.pos;
      const inp = c.input();
      const speed = inp.run ? RUN : WALK;
      if (inp.x || inp.z) {
        moving = true;
        const sin = Math.sin(c.yaw), cos = Math.cos(c.yaw);
        // frente da câmera = (-sin, -cos); direita = (cos, -sin)
        const step = speed * dt;
        const want = new THREE.Vector3(pos.x + (-sin * inp.z + cos * inp.x) * step, pos.y, pos.z + (-cos * inp.z - sin * inp.x) * step);
        // anda em passos pequenos pra não atravessar parede fina
        const n = Math.ceil(step / 0.1);
        for (let i = 1; i <= n; i++) {
          pos.x += (want.x - pos.x) / (n - i + 1);
          pos.z += (want.z - pos.z) / (n - i + 1);
          this.collide(pos, pos.y);
        }
      }
      // chão, escada e gravidade
      const ground = floorAt(pos.x, pos.z, pos.y);
      if (pos.y > ground + 0.01) {
        this.vy -= 18 * dt;
        pos.y = Math.max(ground, pos.y + this.vy * dt);
      } else {
        this.vy = 0;
        pos.y += (ground - pos.y) * Math.min(1, dt * 18);
      }
      pos.x = THREE.MathUtils.clamp(pos.x, -40, 40);
      pos.z = THREE.MathUtils.clamp(pos.z, -40, 40);

      // câmera nos olhos, com um balanço leve ao andar
      this.bob = (this.bob || 0) + (moving ? dt * speed * 2.2 : 0);
      const bob = moving ? Math.sin(this.bob * 2) * 0.035 : 0;
      this.camera.position.set(pos.x, pos.y + EYE + bob, pos.z);
      this.camera.rotation.set(c.pitch, c.yaw, 0);

      const now = performance.now();
      if (now - this.lastSend > 1000 / SEND_HZ) {
        if (moving) this.dancing = false;
        const msg = { t: 'move', x: +pos.x.toFixed(2), y: +pos.y.toFixed(2), z: +pos.z.toFixed(2), ry: +((c.yaw + Math.PI) % (Math.PI * 2)).toFixed(2), anim: moving ? (inp.run ? 'run' : 'walk') : this.dancing ? 'dance' : 'idle' };
        const key = JSON.stringify(msg);
        if (key !== this.lastSent) { this.onMove?.(msg); this.lastSent = key; }
        this.lastSend = now;
      }
    }

    // portas: abrem quando alguém chega perto
    const people = [];
    if (this.me) people.push(this.me.pos);
    for (const p of this.players.values()) people.push(p.mesh.position);
    for (const d of this.house.doors) {
      const near = people.some((q) => Math.abs(q.y - d.center.y) < 1.5 && Math.hypot(q.x - d.center.x, q.z - d.center.z) < 1.9);
      d.open += ((near ? 1 : 0) - d.open) * Math.min(1, dt * 5);
      d.pivot.rotation.y = d.dir * d.open * 1.45;
    }

    // outros jogadores deslizam até a posição recebida e animam
    for (const p of this.players.values()) {
      const before = p.mesh.position.clone();
      p.mesh.position.lerp(p.target, 1 - Math.exp(-12 * dt));
      const v = before.distanceTo(p.mesh.position) / Math.max(dt, 1e-3);
      p.speed += (v - p.speed) * Math.min(1, dt * 10);
      let d = p.ry - p.mesh.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      p.mesh.rotation.y += d * (1 - Math.exp(-12 * dt));
      this.animate(p.mesh, dt, p.speed > 0.3 ? p.speed : 0, p.anim);
    }
    this.residents.forEach((m, i) => { if (m.visible) this.animate(m, dt, 0, i === 2 || i === 7 ? 'dance' : 'idle'); });
  }

  // Pra voz: onde está a cabeça de cada um e pra onde eu estou olhando.
  listener() {
    if (!this.me) return null;
    const p = this.me.pos;
    return { x: p.x, y: p.y + EYE, z: p.z, yaw: this.controls.yaw };
  }
  heads() {
    const m = new Map();
    for (const [id, p] of this.players) m.set(id, { x: p.mesh.position.x, y: p.mesh.position.y + 1.6, z: p.mesh.position.z });
    return m;
  }
  setSpeaking(id, on) {
    const ring = this.players.get(id)?.mesh.userData.ring;
    if (ring) ring.visible = on;
  }

  // Leva o jogador direto até o próprio quarto (atalho do menu).
  goToRoom(i) {
    const room = this.house.rooms[i];
    if (!room || !this.me) return;
    this.me.pos.set(room.x0 + 1.0, H.floor2, room.back ? -2.0 : 2.0);
    this.controls.yaw = room.back ? 0 : Math.PI;
  }

  where() {
    if (!this.me) return '';
    const { x, y, z } = this.me.pos;
    if (y > 2.5) {
      const r = this.house.rooms.find((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
      return r ? `Quarto ${r.i + 1} · ${CHARACTERS[r.i].name}` : 'Andar de cima';
    }
    if (y > 0.3) return 'Escada';
    if (x < H.minX || x > H.maxX || z < H.minZ || z > H.maxZ) return 'Lado de fora';
    if (x < -3) return 'Sala';
    if (x < 10) return z < 0.5 ? 'Cozinha' : 'Sala de jantar';
    return 'Hall da escada';
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    this.controls.dispose();
    removeEventListener('keydown', this.onDanceKey);
    this.composer.dispose();
    this.ro.disconnect();
    this.clearPlayers();
    this.renderer.dispose();
  }
}

// Bolinha verde em cima da cabeça de quem está falando.
function speakRing() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2fbf71';
  ctx.beginPath(); ctx.arc(32, 32, 22, 0, 7); ctx.fill();
  ctx.fillStyle = '#06140c';
  ctx.fillRect(28, 18, 8, 18); ctx.fillRect(22, 38, 20, 4); ctx.fillRect(30, 40, 4, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false }));
  s.scale.set(0.22, 0.22, 1);
  s.position.y = 2.38;
  s.renderOrder = 11;
  s.visible = false;
  return s;
}

function nameTag(text) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const font = '600 40px system-ui, sans-serif';
  ctx.font = font;
  c.width = Math.ceil(ctx.measureText(text).width) + 36;
  c.height = 58;
  ctx.font = font;
  ctx.fillStyle = 'rgba(8,14,11,.72)';
  ctx.beginPath();
  ctx.roundRect(0, 0, c.width, c.height, 16);
  ctx.fill();
  ctx.fillStyle = '#e9f5ee';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 18, 31);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false }));
  s.scale.set(c.width / 260, c.height / 260, 1);
  s.position.y = 2.1;
  s.renderOrder = 10;
  return s;
}
