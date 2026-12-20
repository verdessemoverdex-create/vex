// Validação das mensagens que chegam pelo WebSocket.
// Nunca confie no cliente: tudo aqui é conferido antes de ser usado.

const ANIMS = new Set(['idle', 'walk', 'run', 'sit', 'wave', 'dance']);
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function parse(raw) {
  if (typeof raw !== 'string' && !Buffer.isBuffer(raw)) return null;
  if (raw.length > 32768) return null;
  try {
    const msg = JSON.parse(raw.toString());
    return msg && typeof msg.t === 'string' ? msg : null;
  } catch {
    return null;
  }
}

export function validMove(msg, world) {
  const { x, y, z, ry, anim } = msg;
  if (![x, y, z, ry].every(num)) return null;
  return {
    x: clamp(x, world.minX, world.maxX),
    y: clamp(y, 0, world.maxY ?? 20),
    z: clamp(z, world.minZ, world.maxZ),
    ry: ((ry % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2),
    anim: ANIMS.has(anim) ? anim : 'idle',
  };
}

export function validChat(msg) {
  if (typeof msg.text !== 'string') return null;
  const text = msg.text.replace(/\s+/g, ' ').trim().slice(0, 200);
  return text || null;
}

// Arredonda pra mandar menos bytes pela rede.
export const r2 = (v) => Math.round(v * 100) / 100;

// Mensagem de conexão de voz (WebRTC). Só repassa oferta/resposta/candidato, com tamanho limitado.
export function validRtc(msg) {
  if (typeof msg.to !== 'string' || msg.to.length > 64) return null;
  const d = msg.data;
  if (!d || typeof d !== 'object') return null;
  if (d.description) {
    const { type, sdp } = d.description;
    if (!['offer', 'answer'].includes(type) || typeof sdp !== 'string' || sdp.length > 20000) return null;
    return { to: msg.to, data: { description: { type, sdp } } };
  }
  if (d.candidate) {
    const c = d.candidate;
    if (typeof c.candidate !== 'string' || c.candidate.length > 1000) return null;
    return { to: msg.to, data: { candidate: { candidate: c.candidate, sdpMid: typeof c.sdpMid === 'string' ? c.sdpMid : null, sdpMLineIndex: Number.isInteger(c.sdpMLineIndex) ? c.sdpMLineIndex : null, usernameFragment: typeof c.usernameFragment === 'string' ? c.usernameFragment : undefined } } };
  }
  return null;
}
