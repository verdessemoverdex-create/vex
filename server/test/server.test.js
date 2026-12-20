import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';

process.env.DEV_LOGIN = '1';
process.env.NODE_ENV = 'test';
const { createServer } = await import('../src/index.js');

let srv, base;
before(async () => {
  srv = createServer({ dbPath: ':memory:' });
  await new Promise((r) => srv.server.listen(0, r));
  base = `http://127.0.0.1:${srv.server.address().port}`;
});
after(() => new Promise((r) => srv.server.close(r)));

async function login(name, char = 0) {
  const res = await fetch(`${base}/api/auth/dev`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, char }),
  });
  assert.equal(res.status, 200);
  return res.headers.get('set-cookie').split(';')[0];
}

function connect(cookie) {
  const ws = new WebSocket(base.replace('http', 'ws') + '/ws', { headers: { cookie } });
  const inbox = [];
  const waiters = [];
  ws.on('message', (d) => {
    const m = JSON.parse(d);
    const i = waiters.findIndex((w) => w.t === m.t);
    if (i >= 0) waiters.splice(i, 1)[0].resolve(m);
    else inbox.push(m);
  });
  ws.next = (t) => {
    const i = inbox.findIndex((m) => m.t === t);
    if (i >= 0) return Promise.resolve(inbox.splice(i, 1)[0]);
    return new Promise((resolve, reject) => {
      waiters.push({ t, resolve });
      setTimeout(() => reject(new Error('timeout esperando ' + t)), 2000);
    });
  };
  return new Promise((res, rej) => { ws.on('open', () => res(ws)); ws.on('unexpected-response', (_q, r) => rej(new Error('HTTP ' + r.statusCode))); });
}

test('health responde', async () => {
  const r = await fetch(`${base}/api/health`).then((r) => r.json());
  assert.equal(r.ok, true);
});

test('sem login, /api/me e o WebSocket recusam', async () => {
  assert.equal((await fetch(`${base}/api/me`)).status, 401);
  await assert.rejects(connect(''), /401/);
});

test('login cria usuário, quarto e sessão', async () => {
  const cookie = await login('Verdex');
  const me = await fetch(`${base}/api/me`, { headers: { cookie } }).then((r) => r.json());
  assert.equal(me.user.name, 'Verdex');
  assert.equal(me.room.name, 'Quarto de Verdex');
  assert.equal(me.room.is_private, 1);
});

test('personagem escolhido vai pro servidor e aparece pros outros', async () => {
  const a = await connect(await login('Carla', 2));
  const w = await a.next('welcome');
  assert.equal(w.you.char, 2);
  const bad = await fetch(`${base}/api/auth/dev`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'X1', char: 12 }) });
  assert.equal(bad.status, 400);
  a.close();
});

test('dois jogadores se veem, se mexem e conversam', async () => {
  const a = await connect(await login('Ana'));
  const wa = await a.next('welcome');
  const b = await connect(await login('Beto'));
  const wb = await b.next('welcome');
  assert.ok(wb.players.some((p) => p.name === 'Ana'));
  assert.equal((await a.next('join')).player.name, 'Beto');

  b.send(JSON.stringify({ t: 'move', x: 3, y: 0, z: -2, ry: 1, anim: 'walk' }));
  const st = await a.next('state');
  const row = st.players.find((r) => r[0] === wb.you.id);
  assert.deepEqual(row.slice(1), [3, 0, -2, 1, 'walk']);

  // posição fora da casa é cortada no limite
  b.send(JSON.stringify({ t: 'move', x: 999, y: 0, z: 0, ry: 0, anim: 'hack' }));
  const st2 = await a.next('state');
  const row2 = st2.players.find((r) => r[0] === wb.you.id);
  assert.equal(row2[1], 40);
  assert.equal(row2[5], 'idle');

  a.send(JSON.stringify({ t: 'chat', text: '  salve   SDB  ' }));
  const chat = await b.next('chat');
  assert.equal(chat.text, 'salve SDB');
  assert.equal(chat.id, wa.you.id);

  a.close();
  assert.equal((await b.next('leave')).id, wa.you.id);
  b.close();
});

test('voz: avisa quem ligou e repassa a sinalização só pro destino', async () => {
  const a = await connect(await login('Voz A'));
  const wa = await a.next('welcome');
  const b = await connect(await login('Voz B'));
  const wb = await b.next('welcome');
  const c = await connect(await login('Voz C'));
  await c.next('welcome');
  b.send(JSON.stringify({ t: 'voice', on: true }));
  const v = await a.next('voice');
  assert.deepEqual([v.id, v.on], [wb.you.id, true]);
  a.send(JSON.stringify({ t: 'rtc', to: wb.you.id, data: { description: { type: 'offer', sdp: 'v=0 teste' } } }));
  const r = await b.next('rtc');
  assert.equal(r.from, wa.you.id);
  assert.equal(r.data.description.sdp, 'v=0 teste');
  // C não recebe nada da conversa de A com B
  await assert.rejects(c.next('rtc'));
  // lixo é ignorado
  a.send(JSON.stringify({ t: 'rtc', to: wb.you.id, data: { description: { type: 'hack', sdp: 1 } } }));
  await assert.rejects(b.next('rtc'));
  a.close(); b.close(); c.close();
});

test('código de convite: errado barra, certo entra', async () => {
  const { createServer: cs } = await import('../src/index.js');
  const { config } = await import('../src/config.js');
  const old = { dev: config.devLogin, code: config.accessCode };
  config.devLogin = false; config.accessCode = 'sdb-segredo';
  const s2 = cs({ dbPath: ':memory:' });
  await new Promise((r) => s2.server.listen(0, r));
  const url = `http://127.0.0.1:${s2.server.address().port}/api/auth/dev`;
  const post = (code) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Ze', char: 1, code }) });
  assert.equal((await post('errado')).status, 403);
  assert.equal((await post('sdb-segredo')).status, 200);
  Object.assign(config, { devLogin: old.dev, accessCode: old.code });
  await new Promise((r) => s2.server.close(r));
});
