import * as THREE from 'three';
import { buildCharacter, animateCharacter, CHARACTERS } from './characters.js';
import { makeAvatar, animateAvatar } from './avatars.js';

// Tira uma "foto" de cada personagem pra tela de escolha.
export function characterThumbs(lib, size = 220) {
  const canvas = document.createElement('canvas');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(size, size * 1.25, false);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#3a4a40', 2.4));
  const key = new THREE.DirectionalLight('#fff1dc', 3.2);
  key.position.set(1.5, 2.5, 3);
  scene.add(key);
  const cam = new THREE.PerspectiveCamera(30, 0.8, 0.1, 20);
  cam.position.set(0.35, 1.2, 3.55);
  cam.lookAt(0, 0.93, 0);
  const out = CHARACTERS.map((_, i) => {
    let m;
    if (lib) { m = makeAvatar(lib, i); animateAvatar(m, 0.5, 0); }
    else { m = buildCharacter(i); animateCharacter(m, 0.016, 0); }
    m.rotation.y = 0.35;
    scene.add(m);
    r.render(scene, cam);
    scene.remove(m);
    return canvas.toDataURL('image/png');
  });
  r.dispose();
  r.forceContextLoss();
  return out;
}
