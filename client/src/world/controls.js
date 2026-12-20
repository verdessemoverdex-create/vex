// Controles em primeira pessoa.
// PC: clique na tela pra travar o mouse, W A S D anda, Shift corre, mouse olha, Esc solta.
// Celular: lado esquerdo da tela é o joystick, lado direito arrasta pra olhar.

export class FirstPersonControls {
  constructor(canvas, joystickEl) {
    this.canvas = canvas;
    this.joy = joystickEl;
    this.yaw = Math.PI;   // olhando para -Z começa de frente pra casa
    this.pitch = 0;
    this.keys = new Set();
    this.touchMove = { x: 0, y: 0 };
    this.locked = false;
    this.onLockChange = null;
    this.sensitivity = 0.0022;
    this.touchIds = { move: null, look: null };
    this.last = {};

    this.handlers = {
      key: (e) => {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        const k = e.code;
        if (e.type === 'keydown') this.keys.add(k);
        else this.keys.delete(k);
      },
      blur: () => this.keys.clear(),
      click: () => {
        if (!this.isTouch && !this.locked) canvas.requestPointerLock?.()?.catch?.(() => {});
      },
      lock: () => {
        this.locked = document.pointerLockElement === canvas;
        if (!this.locked) this.keys.clear();
        this.onLockChange?.(this.locked);
      },
      mouse: (e) => {
        if (!this.locked) return;
        this.look(e.movementX, e.movementY);
      },
      tStart: (e) => this.touchStart(e),
      tMove: (e) => this.touchMoveEv(e),
      tEnd: (e) => this.touchEnd(e),
    };
    this.isTouch = matchMedia('(pointer: coarse)').matches;
    addEventListener('keydown', this.handlers.key);
    addEventListener('keyup', this.handlers.key);
    addEventListener('blur', this.handlers.blur);
    canvas.addEventListener('click', this.handlers.click);
    document.addEventListener('pointerlockchange', this.handlers.lock);
    document.addEventListener('mousemove', this.handlers.mouse);
    canvas.addEventListener('touchstart', this.handlers.tStart, { passive: false });
    canvas.addEventListener('touchmove', this.handlers.tMove, { passive: false });
    canvas.addEventListener('touchend', this.handlers.tEnd);
    canvas.addEventListener('touchcancel', this.handlers.tEnd);
  }

  look(dx, dy) {
    this.yaw -= dx * this.sensitivity;
    this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch - dy * this.sensitivity));
  }

  // ---------- toque ----------
  touchStart(e) {
    e.preventDefault();
    const w = this.canvas.clientWidth;
    for (const t of e.changedTouches) {
      const left = t.clientX < w * 0.45;
      if (left && this.touchIds.move === null) {
        this.touchIds.move = t.identifier;
        this.joyOrigin = { x: t.clientX, y: t.clientY };
        this.showJoy(t.clientX, t.clientY, 0, 0);
      } else if (!left && this.touchIds.look === null) {
        this.touchIds.look = t.identifier;
      }
      this.last[t.identifier] = { x: t.clientX, y: t.clientY };
    }
  }
  touchMoveEv(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const prev = this.last[t.identifier];
      if (!prev) continue;
      if (t.identifier === this.touchIds.move) {
        let dx = t.clientX - this.joyOrigin.x, dy = t.clientY - this.joyOrigin.y;
        const len = Math.hypot(dx, dy), max = 55;
        if (len > max) { dx *= max / len; dy *= max / len; }
        this.touchMove = { x: dx / max, y: dy / max };
        this.showJoy(this.joyOrigin.x, this.joyOrigin.y, dx, dy);
      } else if (t.identifier === this.touchIds.look) {
        this.yaw -= (t.clientX - prev.x) * 0.005;
        this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch - (t.clientY - prev.y) * 0.005));
      }
      this.last[t.identifier] = { x: t.clientX, y: t.clientY };
    }
  }
  touchEnd(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === this.touchIds.move) {
        this.touchIds.move = null;
        this.touchMove = { x: 0, y: 0 };
        if (this.joy) this.joy.style.display = 'none';
      }
      if (t.identifier === this.touchIds.look) this.touchIds.look = null;
      delete this.last[t.identifier];
    }
  }
  showJoy(x, y, dx, dy) {
    if (!this.joy) return;
    const r = this.canvas.getBoundingClientRect();
    this.joy.style.display = 'block';
    this.joy.style.transform = `translate(${x - r.left - 60}px, ${y - r.top - 60}px)`;
    this.joy.firstElementChild.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  // Direção pedida: x = lado, z = frente (1 = pra frente), run = correndo
  input() {
    const k = this.keys;
    let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    let z = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    x += this.touchMove.x;
    z -= this.touchMove.y;
    const len = Math.hypot(x, z);
    if (len > 1) { x /= len; z /= len; }
    const touchRun = Math.hypot(this.touchMove.x, this.touchMove.y) > 0.95;
    return { x, z, run: k.has('ShiftLeft') || k.has('ShiftRight') || touchRun };
  }

  unlock() {
    if (document.pointerLockElement) document.exitPointerLock();
  }

  dispose() {
    removeEventListener('keydown', this.handlers.key);
    removeEventListener('keyup', this.handlers.key);
    removeEventListener('blur', this.handlers.blur);
    this.canvas.removeEventListener('click', this.handlers.click);
    document.removeEventListener('pointerlockchange', this.handlers.lock);
    document.removeEventListener('mousemove', this.handlers.mouse);
    this.canvas.removeEventListener('touchstart', this.handlers.tStart);
    this.canvas.removeEventListener('touchmove', this.handlers.tMove);
    this.canvas.removeEventListener('touchend', this.handlers.tEnd);
    this.canvas.removeEventListener('touchcancel', this.handlers.tEnd);
    this.unlock();
  }
}
