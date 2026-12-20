import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { CHARACTERS } from './characters.js';

// ============================================================
//  Pessoas 3D realistas (corpo com esqueleto e texturas).
//  Os modelos ficam em /models e são comprimidos (≈1,3 MB no total).
//  As animações de andar, correr e ficar parado vêm de um arquivo só
//  e são adaptadas pra cada corpo ("retarget").
// ============================================================

const BASE = import.meta.env.BASE_URL;
const BODIES = { man: BASE + 'models/man.glb', woman: BASE + 'models/woman.glb' };
const ANIMS = BASE + 'models/anims.glb';

const strip = (n) => n.replace(/^mixamorig:?/, '');
// No arquivo só de animação não há malha, então os ossos viram nós comuns: aceita qualquer nó com nome.
function bonesOf(root, anyNode = false) {
  const m = {};
  root.traverse((o) => { if ((o.isBone || (anyNode && o.name)) && !m[strip(o.name)]) m[strip(o.name)] = o; });
  return m;
}
const wq = (o) => o.getWorldQuaternion(new THREE.Quaternion());
const wp = (o) => o.getWorldPosition(new THREE.Vector3());

// Orientação do quadril a partir de pontos do corpo (funciona mesmo com eixos diferentes).
function basis(B) {
  const h = wp(B.Hips);
  const up = wp(B.Spine1 || B.Spine).sub(h).normalize();
  const side = wp(B.LeftUpLeg).sub(wp(B.RightUpLeg)).normalize();
  const fw = new THREE.Vector3().crossVectors(side, up).normalize();
  side.crossVectors(up, fw);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, fw));
}

const PREF = { Spine2: 'Neck', LeftHand: 'LeftHandMiddle1', RightHand: 'RightHandMiddle1', LeftShoulder: 'LeftArm', RightShoulder: 'RightArm', Neck: 'Head', Head: 'HeadTop_End' };

// Copia a animação de um esqueleto pro outro pela direção de cada osso.
function retarget(srcScene, clip, tgtScene) {
  const src = SkeletonUtils.clone(srcScene), tgt = SkeletonUtils.clone(tgtScene);
  src.updateMatrixWorld(true);
  tgt.updateMatrixWorld(true);
  const SB = bonesOf(src, true), TB = bonesOf(tgt);
  const sRest = basis(SB), tRest = basis(TB), tRestH = wq(TB.Hips);
  const A = tRest.clone().multiply(sRest.clone().invert());
  const Ainv = A.clone().invert(), sRestInv = sRest.clone().invert();
  const restLocal = {};
  const order = [];
  tgt.traverse((o) => { if (o.isBone && SB[strip(o.name)]) { order.push(o); restLocal[o.name] = o.quaternion.clone(); } });
  const child = (b) => {
    const want = PREF[strip(b.name)];
    return b.children.find((c) => c.isBone && want && strip(c.name) === want) || b.children.find((c) => c.isBone && SB[strip(c.name)]);
  };
  const mix = new THREE.AnimationMixer(src);
  mix.clipAction(clip).play();
  const fps = 30, n = Math.max(2, Math.round(clip.duration * fps) + 1);
  const times = [], vals = {};
  order.forEach((b) => (vals[b.name] = []));
  const pw = new THREE.Quaternion(), q = new THREE.Quaternion(), d0 = new THREE.Vector3(), d = new THREE.Vector3(), sw = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const t = Math.min(clip.duration, i / fps);
    times.push(t);
    mix.setTime(t);
    src.updateMatrixWorld(true);
    for (const b of order) {
      const k = strip(b.name);
      b.parent.getWorldQuaternion(pw);
      if (k === 'Hips') {
        const D = basis(SB).multiply(sRestInv);
        q.copy(A).multiply(D).multiply(Ainv).multiply(tRestH);
      } else {
        const c = child(b);
        q.copy(pw).multiply(restLocal[b.name]);
        if (c && SB[strip(c.name)]) {
          d0.copy(c.position).normalize().applyQuaternion(q);
          d.copy(wp(SB[strip(c.name)])).sub(wp(SB[k])).normalize().applyQuaternion(A);
          sw.setFromUnitVectors(d0, d);
          q.premultiply(sw);
        }
      }
      b.quaternion.copy(pw.invert().multiply(q));
      b.updateMatrixWorld(true);
      vals[b.name].push(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
    }
  }
  return new THREE.AnimationClip(clip.name, clip.duration, order.map((b) => new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', times, vals[b.name])));
}

let loading = null;

// Carrega tudo uma vez. onProgress(0..1)
export function loadAvatars(onProgress) {
  if (loading) return loading;
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const files = [BODIES.man, BODIES.woman, ANIMS];
  const got = files.map(() => 0), total = files.map(() => 1);
  const report = () => onProgress?.(got.reduce((a, b) => a + b, 0) / total.reduce((a, b) => a + b, 0));
  const load = (url, i) =>
    new Promise((ok, fail) =>
      loader.load(url, ok, (e) => { if (e.total) { got[i] = e.loaded; total[i] = e.total; report(); } }, fail)
    );
  loading = Promise.all(files.map(load)).then(([man, woman, anims]) => {
    const lib = {};
    for (const [key, g] of Object.entries({ man, woman })) {
      g.scene.traverse((o) => {
        if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; }
      });
      const size = new THREE.Box3().setFromObject(g.scene).getSize(new THREE.Vector3());
      const clips = {};
      for (const name of ['Idle', 'Walk', 'Run']) {
        const src = anims.animations.find((a) => a.name === name);
        if (src) clips[name] = retarget(anims.scene, src, g.scene);
      }
      const samba = g.animations.find((a) => a.name === 'SambaDance');
      if (samba) clips.Dance = samba;
      else if (woman.animations.find((a) => a.name === 'SambaDance')) clips.Dance = retarget(woman.scene, woman.animations.find((a) => a.name === 'SambaDance'), g.scene);
      lib[key] = { scene: g.scene, clips, height: size.y };
    }
    return lib;
  });
  return loading;
}

const tint = (hex, amount = 1) => new THREE.Color('#ffffff').lerp(new THREE.Color(hex), amount);

// Cria uma pessoa pronta pra cena, olhando pra +Z, com os pés em y = 0.
export function makeAvatar(lib, index) {
  const c = CHARACTERS[index % CHARACTERS.length];
  const body = lib[c.body === 'f' ? 'woman' : 'man'];
  const model = SkeletonUtils.clone(body.scene);
  model.scale.setScalar(c.h / body.height);
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.material = o.material.clone();
    const n = o.material.name;
    if (c.body === 'f') {
      // corpo da mulher é uma textura só: um leve tom pra diferenciar as duas
      if (c.tone) o.material.color = tint(c.tone, 0.35);
      return;
    }
    if (n.includes('Outfit_Top')) o.material.color = tint(c.top, 0.9);
    else if (n.includes('Outfit_Bottom')) o.material.color = tint(c.bottom, 0.9);
    else if (n.includes('Footwear')) o.material.color = tint(c.shoes, 0.8);
    else if (n.includes('Skin') || n.includes('Body')) o.material.color = tint(c.skin, 0.75);
    else if (n.includes('Headwear')) {
      o.visible = Boolean(c.hair === 'cap' || c.hat);
      if (c.cap) o.material.color = tint(c.cap, 0.9);
    } else if (n.includes('Beard')) o.visible = !!c.beard;
  });
  if (c.body !== 'f' && c.hair !== 'cap' && !c.hat) addHair(model, c);
  const root = new THREE.Group();
  root.add(model);
  const mixer = new THREE.AnimationMixer(model);
  const act = {};
  for (const [k, clip] of Object.entries(body.clips)) {
    act[k] = mixer.clipAction(clip);
    act[k].play();
    act[k].setEffectiveWeight(k === 'Idle' ? 1 : 0);
    act[k].time = Math.random() * clip.duration;
  }
  root.userData = { realistic: true, mixer, act, w: { Idle: 1, Walk: 0, Run: 0, Dance: 0 } };
  return root;
}

// speed em m/s; dance = dançando
export function animateAvatar(root, dt, speed, { dance = false } = {}) {
  const u = root.userData;
  const want = { Idle: 0, Walk: 0, Run: 0, Dance: 0 };
  if (speed > 3.6) want.Run = 1;
  else if (speed > 0.25) want.Walk = 1;
  else if (dance && u.act.Dance) want.Dance = 1;
  else want.Idle = 1;
  const k = Math.min(1, dt * 7);
  for (const name of Object.keys(want)) {
    if (!u.act[name]) continue;
    u.w[name] += (want[name] - u.w[name]) * k;
    u.act[name].setEffectiveWeight(u.w[name]);
  }
  // o passo acompanha a velocidade
  if (u.act.Walk) u.act.Walk.timeScale = THREE.MathUtils.clamp(speed / 1.6, 0.6, 1.6);
  if (u.act.Run) u.act.Run.timeScale = THREE.MathUtils.clamp(speed / 4.5, 0.8, 1.4);
  u.mixer.update(dt);
}

// Cabelo montado em cima do osso da cabeça (o corpo masculino vem careca).
function addHair(model, c) {
  let head, top;
  model.traverse((o) => {
    if (strip(o.name) === 'Head') head = o;
    if (strip(o.name) === 'HeadTop_End') top = o;
  });
  if (!head || !top || c.hair === 'bald') return;
  const h = top.position.length();          // altura da cabeça no espaço do osso
  const up = top.position.clone().normalize();
  const mat = new THREE.MeshStandardMaterial({ color: c.hairColor, roughness: 0.95 });
  const g = new THREE.Group();
  // alinha o "pra cima" do grupo com a direção do topo da cabeça
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
  head.add(g);
  const R = h * 0.56;                        // raio aproximado do crânio
  const cy = h * 0.52;                       // centro do crânio
  const add = (geo, sx, sy, sz, x, y, z, rx = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    m.rotation.x = rx;
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const capGeo = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const ball = new THREE.SphereGeometry(1, 16, 12);
  const cap = (k = 1.07, back = -0.04) => add(capGeo, R * k * 0.98, R * k, R * k * 1.06, 0, cy + R * 0.05, R * back, -0.18);
  switch (c.hair) {
    case 'buzz': cap(1.03, -0.03); break;
    case 'short': cap(1.08); break;
    case 'side': cap(1.08); add(ball, R * 0.75, R * 0.3, R * 0.6, R * 0.2, cy + R * 0.95, R * 0.3); break;
    case 'mohawk': cap(1.02); add(new THREE.BoxGeometry(1, 1, 1), R * 0.28, R * 0.55, R * 1.9, 0, cy + R * 1.05, -R * 0.1); break;
    case 'curly':
      cap(1.06);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        add(ball, R * 0.32, R * 0.32, R * 0.32, Math.cos(a) * R * 0.78, cy + R * (0.65 + (i % 2) * 0.15), Math.sin(a) * R * 0.78 - R * 0.08);
      }
      break;
    case 'afro': add(ball, R * 1.42, R * 1.3, R * 1.42, 0, cy + R * 0.55, -R * 0.15); break;
    case 'twists':
      cap(1.05);
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const m = add(new THREE.CapsuleGeometry(1, 2, 4, 8), R * 0.11, R * 0.2, R * 0.11, Math.cos(a) * R * 0.85, cy + R * 0.55, Math.sin(a) * R * 0.85 - R * 0.1);
        m.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6);
      }
      break;
    case 'long':
      cap(1.09);
      add(new THREE.CapsuleGeometry(1, 1, 6, 12), R * 0.85, R * 0.75, R * 0.35, 0, cy - R * 0.55, -R * 0.75);
      break;
    case 'ponytail':
      cap(1.07);
      add(new THREE.CapsuleGeometry(1, 2, 4, 10), R * 0.22, R * 0.5, R * 0.22, 0, cy - R * 0.1, -R * 1.15, 0.5);
      break;
    default: cap(); break;
  }
}
