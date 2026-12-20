// ============================================================
//  Voz por proximidade
//  Cada pessoa com a voz ligada se conecta direto às outras (WebRTC, em malha).
//  O som de cada um sai de um "alto-falante 3D" na cabeça do boneco:
//  perto = alto, longe = baixo, a partir de 14 m some. Outro andar abafa bastante.
//  O servidor só repassa as mensagens de conexão (sinalização), nunca o áudio.
// ============================================================

const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
const MAX_DIST = 14;
const SPEAK_LEVEL = 0.025;

export class VoiceChat {
  constructor({ myId, send, onChange }) {
    this.myId = myId;
    this.send = send;           // manda mensagem pelo WebSocket
    this.onChange = onChange;   // avisa a interface (quem está falando, conectado...)
    this.peers = new Map();     // id -> { pc, polite, makingOffer, nodes, el, volume, speaking }
    this.voiceOn = new Set();   // quem está com a voz ligada
    this.on = false;
    this.muted = false;
    this.speaking = false;
    this.volumes = new Map();   // volume escolhido por pessoa (0..1.5)
  }

  // Liga o microfone (precisa ser num clique, por causa do navegador).
  async start() {
    if (this.on) return;
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    await this.ctx.resume();
    // medidor do meu próprio microfone
    const src = this.ctx.createMediaStreamSource(this.stream);
    this.myAnalyser = this.ctx.createAnalyser();
    this.myAnalyser.fftSize = 512;
    src.connect(this.myAnalyser);
    this.on = true;
    this.send({ t: 'voice', on: true });
    for (const id of this.voiceOn) this.connect(id);
    this.emit();
  }

  stop() {
    if (!this.on) return;
    for (const id of [...this.peers.keys()]) this.drop(id);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ctx?.close();
    this.ctx = null;
    this.on = false;
    this.speaking = false;
    this.send({ t: 'voice', on: false });
    this.emit();
  }

  setMuted(m) {
    this.muted = m;
    this.stream?.getAudioTracks().forEach((t) => (t.enabled = !m));
    this.emit();
  }

  setVolume(id, v) {
    this.volumes.set(id, v);
    const p = this.peers.get(id);
    if (p?.nodes) p.nodes.gain.gain.value = v;
    this.emit();
  }

  // ---------- mensagens do servidor ----------
  handle(msg) {
    if (msg.t === 'welcome') {
      this.voiceOn = new Set(msg.players.filter((p) => p.voice).map((p) => p.id));
    } else if (msg.t === 'join') {
      if (msg.player.voice) this.voiceOn.add(msg.player.id);
    } else if (msg.t === 'voice') {
      if (msg.on) {
        this.voiceOn.add(msg.id);
        if (this.on) this.connect(msg.id);
      } else {
        this.voiceOn.delete(msg.id);
        this.drop(msg.id);
      }
      this.emit();
    } else if (msg.t === 'leave') {
      this.voiceOn.delete(msg.id);
      this.drop(msg.id);
      this.emit();
    } else if (msg.t === 'rtc') {
      this.signal(msg.from, msg.data);
    }
  }

  // ---------- conexão com uma pessoa ----------
  connect(id) {
    if (!this.on || id === this.myId || this.peers.has(id)) return this.peers.get(id);
    const pc = new RTCPeerConnection({ iceServers: ICE });
    // "educado" = quem cede se os dois tentarem ligar ao mesmo tempo
    const peer = { pc, polite: this.myId > id, makingOffer: false, ignoreOffer: false, nodes: null, el: null, speaking: false };
    this.peers.set(id, peer);
    this.stream.getTracks().forEach((t) => pc.addTrack(t, this.stream));

    pc.onnegotiationneeded = async () => {
      try {
        peer.makingOffer = true;
        await pc.setLocalDescription();
        this.send({ t: 'rtc', to: id, data: { description: pc.localDescription } });
      } catch (e) {
        console.warn('voz: oferta', e);
      } finally {
        peer.makingOffer = false;
      }
    };
    pc.onicecandidate = ({ candidate }) => {
      if (candidate) this.send({ t: 'rtc', to: id, data: { candidate } });
    };
    pc.ontrack = ({ streams }) => this.attach(id, streams[0]);
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed') pc.restartIce();
      this.emit();
    };
    this.emit();
    return peer;
  }

  async signal(from, data) {
    if (!this.on || !data) return;
    const peer = this.peers.get(from) || this.connect(from);
    if (!peer) return;
    const { pc } = peer;
    try {
      if (data.description) {
        const offer = data.description.type === 'offer';
        const collision = offer && (peer.makingOffer || pc.signalingState !== 'stable');
        peer.ignoreOffer = !peer.polite && collision;
        if (peer.ignoreOffer) return;
        await pc.setRemoteDescription(data.description);
        if (offer) {
          await pc.setLocalDescription();
          this.send({ t: 'rtc', to: from, data: { description: pc.localDescription } });
        }
      } else if (data.candidate) {
        try {
          await pc.addIceCandidate(data.candidate);
        } catch (e) {
          if (!peer.ignoreOffer) throw e;
        }
      }
    } catch (e) {
      console.warn('voz: sinal', e);
    }
  }

  // Liga o áudio que chegou num alto-falante 3D.
  attach(id, stream) {
    const peer = this.peers.get(id);
    if (!peer || peer.nodes) return;
    // O Chrome só entrega o som pro Web Audio se o stream estiver num elemento de áudio (mudo).
    const el = new Audio();
    el.muted = true;
    el.srcObject = stream;
    el.play().catch(() => {});
    const src = this.ctx.createMediaStreamSource(stream);
    const panner = new PannerNode(this.ctx, {
      panningModel: 'HRTF',
      distanceModel: 'linear',
      refDistance: 1.2,
      maxDistance: MAX_DIST,
      rolloffFactor: 1,
    });
    const floor = this.ctx.createGain();  // abafa quando a pessoa está em outro andar
    const gain = this.ctx.createGain();
    gain.gain.value = this.volumes.get(id) ?? 1;
    const analyser = this.ctx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    src.connect(panner).connect(floor).connect(gain).connect(this.ctx.destination);
    peer.el = el;
    peer.nodes = { src, panner, floor, gain, analyser };
    this.emit();
  }

  drop(id) {
    const peer = this.peers.get(id);
    if (!peer) return;
    peer.pc.close();
    if (peer.nodes) Object.values(peer.nodes).forEach((n) => n.disconnect?.());
    if (peer.el) peer.el.srcObject = null;
    this.peers.delete(id);
  }

  // ---------- a cada quadro: posição das cabeças e quem está falando ----------
  // me = { x, y, z, yaw }, positions = Map(id -> {x, y, z})
  update(me, positions) {
    if (!this.on || !this.ctx || !me) return;
    const t = this.ctx.currentTime;
    const L = this.ctx.listener;
    const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
    if (L.positionX) {
      L.positionX.setTargetAtTime(me.x, t, 0.05);
      L.positionY.setTargetAtTime(me.y, t, 0.05);
      L.positionZ.setTargetAtTime(me.z, t, 0.05);
      L.forwardX.setTargetAtTime(fx, t, 0.05);
      L.forwardY.setTargetAtTime(0, t, 0.05);
      L.forwardZ.setTargetAtTime(fz, t, 0.05);
      L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0;
    } else {
      L.setPosition(me.x, me.y, me.z);
      L.setOrientation(fx, 0, fz, 0, 1, 0);
    }
    let changed = false;
    for (const [id, peer] of this.peers) {
      const n = peer.nodes;
      const p = positions.get(id);
      if (!n || !p) continue;
      n.panner.positionX.setTargetAtTime(p.x, t, 0.05);
      n.panner.positionY.setTargetAtTime(p.y, t, 0.05);
      n.panner.positionZ.setTargetAtTime(p.z, t, 0.05);
      n.floor.gain.setTargetAtTime(Math.abs(p.y - me.y) > 2 ? 0.25 : 1, t, 0.1);
      const s = level(n.analyser) > SPEAK_LEVEL;
      if (s !== peer.speaking) { peer.speaking = s; changed = true; }
    }
    const mine = !this.muted && level(this.myAnalyser) > SPEAK_LEVEL;
    if (mine !== this.speaking) { this.speaking = mine; changed = true; }
    if (changed) this.emit();
  }

  state() {
    const people = {};
    for (const [id, p] of this.peers) {
      people[id] = { connected: p.pc.connectionState === 'connected' || !!p.nodes, speaking: p.speaking, volume: this.volumes.get(id) ?? 1 };
    }
    return { on: this.on, muted: this.muted, speaking: this.speaking, voiceOn: [...this.voiceOn], people };
  }

  emit() {
    this.onChange?.(this.state());
  }
}

const buf = new Float32Array(512);
function level(analyser) {
  if (!analyser) return 0;
  analyser.getFloatTimeDomainData(buf);
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / buf.length);
}
