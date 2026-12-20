import express from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { config } from './config.js';
import { openDb, upsertUser, createSession, userFromSession, deleteSession, getRoomOf, getLook, setLook } from './db.js';
import { parse, validMove, validChat, validRtc, r2 } from './protocol.js';

import crypto from 'node:crypto';

const here = path.dirname(fileURLToPath(import.meta.url));
const safeEqual = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const COOKIE = 'sdb_session';

export function createServer({ dbPath = config.dbPath } = {}) {
  const db = openDb(dbPath);
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  const cookieOf = (req) => {
    const m = (req.headers.cookie || '').match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`));
    return m ? decodeURIComponent(m[1]) : null;
  };
  const setCookie = (res, token) =>
    res.setHeader(
      'Set-Cookie',
      `${COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${30 * 86400}${config.production ? '; Secure' : ''}`
    );

  // ---------- REST ----------
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, online: players.size, time: Date.now() });
  });

  app.get('/api/me', (req, res) => {
    const user = userFromSession(db, cookieOf(req));
    if (!user) return res.status(401).json({ error: 'not_logged_in' });
    res.json({ user, look: getLook(db, user.id), room: getRoomOf(db, user.id) });
  });

  app.get('/api/auth/options', (_req, res) => {
    res.json({ discord: Boolean(config.discord.clientId), dev: config.devLogin || Boolean(config.accessCode), code: !config.devLogin && Boolean(config.accessCode) });
  });

  // Login de desenvolvimento (só no seu PC). Some sozinho em produção.
  app.post('/api/auth/dev', (req, res) => {
    const codeOk = config.accessCode && typeof req.body?.code === 'string' && safeEqual(req.body.code.trim(), config.accessCode);
    if (!config.devLogin && !codeOk) return res.status(config.accessCode ? 403 : 404).json({ error: 'codigo_invalido' });
    const name = String(req.body?.name || '').trim().slice(0, 24);
    if (!/^[\p{L}\p{N} ._-]{2,24}$/u.test(name)) return res.status(400).json({ error: 'nome_invalido' });
    const char = Number(req.body?.char);
    if (!Number.isInteger(char) || char < 0 || char > 11) return res.status(400).json({ error: 'personagem_invalido' });
    const id = 'dev-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const user = upsertUser(db, { id, name });
    setLook(db, user.id, { ...getLook(db, user.id), char });
    setCookie(res, createSession(db, user.id));
    res.json({ user });
  });

  app.post('/api/auth/logout', (req, res) => {
    deleteSession(db, cookieOf(req));
    res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; Path=/; Max-Age=0`);
    res.json({ ok: true });
  });

  // Cliente já compilado (client/dist), se existir.
  const dist = path.resolve(here, '../../client/dist');
  if (fs.existsSync(dist)) {
    app.use(express.static(dist, { index: false, maxAge: '1h' }));
    app.get(/^\/(?!api|ws).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  // ---------- WebSocket ----------
  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true, maxPayload: 32 * 1024 });
  const players = new Map(); // id -> { user, ws, x, y, z, ry, anim, moves, windowStart }

  server.on('upgrade', (req, socket, head) => {
    if (!req.url.startsWith('/ws')) return socket.destroy();
    const user = userFromSession(db, cookieOf(req));
    if (!user) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      return socket.destroy();
    }
    wss.handleUpgrade(req, socket, head, (ws) => onConnect(ws, user));
  });

  const send = (ws, msg) => ws.readyState === 1 && ws.send(JSON.stringify(msg));
  const broadcast = (msg, exceptId) => {
    const data = JSON.stringify(msg);
    for (const p of players.values()) if (p.user.id !== exceptId && p.ws.readyState === 1) p.ws.send(data);
  };
  const publicOf = (p) => ({ id: p.user.id, name: p.user.name, avatarUrl: p.user.avatarUrl, char: p.char, voice: p.voice, x: r2(p.x), y: r2(p.y), z: r2(p.z), ry: r2(p.ry), anim: p.anim });

  function onConnect(ws, user) {
    // Mesma conta em duas abas: a mais antiga sai.
    const old = players.get(user.id);
    if (old) old.ws.close(4000, 'entrou em outro lugar');

    const look = getLook(db, user.id);
    const p = { user, ws, voice: false, rtcCount: 0, rtcWindow: Date.now(), char: Number.isInteger(look.char) ? look.char : 0, x: Math.round((-1 + Math.random() * 1.6 - 0.8) * 100) / 100, y: 0, z: 4.6, ry: Math.PI, anim: 'idle', moves: 0, windowStart: Date.now(), dirty: true };
    players.set(user.id, p);
    send(ws, { t: 'welcome', you: publicOf(p), players: [...players.values()].filter((o) => o !== p).map(publicOf) });
    broadcast({ t: 'join', player: publicOf(p) }, user.id);

    ws.on('message', (raw) => {
      const msg = parse(raw);
      if (!msg) return;
      if (msg.t === 'move') {
        const now = Date.now();
        if (now - p.windowStart > 1000) { p.windowStart = now; p.moves = 0; }
        if (++p.moves > config.maxMovesPerSecond) return;
        const m = validMove(msg, config.world);
        if (m) { Object.assign(p, m); p.dirty = true; }
      } else if (msg.t === 'chat') {
        const text = validChat(msg);
        if (text) broadcast({ t: 'chat', id: user.id, text, at: Date.now() });
      } else if (msg.t === 'voice') {
        p.voice = msg.on === true;
        broadcast({ t: 'voice', id: user.id, on: p.voice }, user.id);
      } else if (msg.t === 'rtc') {
        // repassa a sinalização de voz só pra pessoa certa, com limite por segundo
        const now = Date.now();
        if (now - p.rtcWindow > 1000) { p.rtcWindow = now; p.rtcCount = 0; }
        if (++p.rtcCount > 60) return;
        const m = validRtc(msg);
        const target = m && players.get(m.to);
        if (target && target !== p) send(target.ws, { t: 'rtc', from: user.id, data: m.data });
      } else if (msg.t === 'ping') {
        send(ws, { t: 'pong', at: msg.at });
      }
    });

    ws.on('close', () => {
      if (players.get(user.id) === p) {
        players.delete(user.id);
        broadcast({ t: 'leave', id: user.id });
      }
    });
  }

  // Manda só quem se mexeu, em lote, 10 vezes por segundo.
  const tick = setInterval(() => {
    const moved = [];
    for (const p of players.values()) if (p.dirty) { moved.push([p.user.id, r2(p.x), r2(p.y), r2(p.z), r2(p.ry), p.anim]); p.dirty = false; }
    if (moved.length) broadcast({ t: 'state', players: moved });
  }, 1000 / config.tickHz);

  server.on('close', () => { clearInterval(tick); db.close(); });
  return { server, db, players };
}

// Rodando direto com `node src/index.js`
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { server } = createServer();
  server.listen(config.port, () => {
    console.log(`SDB WORLD servidor em ${config.publicUrl} (porta ${config.port})`);
    if (config.devLogin) console.log('Login de desenvolvimento LIGADO (DEV_LOGIN=1).');
  });
}
