import React, { useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api.js';
import { createSocket } from './net/socket.js';
import { VoiceChat } from './net/voice.js';
import { World, QUALITY } from './world/World.js';
import { CHARACTERS } from './world/characters.js';
import { characterThumbs } from './world/preview.js';
import { loadAvatars } from './world/avatars.js';

export default function App() {
  const [me, setMe] = useState(undefined); // undefined = carregando, null = deslogado
  const [solo, setSolo] = useState(false);  // sem servidor: anda sozinho pela casa pra testar
  useEffect(() => {
    api.me()
      .then((d) => setMe({ ...d.user, char: d.look?.char ?? 0 }))
      .catch((e) => { if (!e.status || e.status >= 404) setSolo(true); setMe(null); });
  }, []);
  if (me === undefined) return <div className="center muted">Carregando…</div>;
  if (!me) return <Login onLogin={setMe} solo={solo} />;
  return <House me={me} solo={solo} onLogout={() => (solo ? Promise.resolve() : api.logout()).finally(() => setMe(null))} />;
}

function Login({ onLogin, solo }) {
  const [opts, setOpts] = useState(null);
  const [name, setName] = useState('');
  const [char, setChar] = useState(0);
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [thumbs, setThumbs] = useState([]);
  useEffect(() => {
    if (solo) setOpts({ solo: true });
    else api.authOptions().then(setOpts).catch(() => setOpts({ solo: true }));
    const thumbsOf = (lib) => { try { setThumbs(characterThumbs(lib)); } catch { setThumbs([]); } };
    loadAvatars().then(thumbsOf, () => thumbsOf(null));
  }, []);
  const dev = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const { user } = await api.devLogin(name, char, code);
      onLogin({ ...user, char });
    } catch (e) {
      setErr(e.status === 403 ? 'Código de convite errado.' : 'Nick inválido: use de 2 a 24 letras ou números.');
    }
  };
  return (
    <div className="login">
      <div className="login-head">
        <h1>SDB WORLD</h1>
        <p className="muted">Escolha seu personagem. Cada um tem o próprio quarto no andar de cima.</p>
      </div>
      <div className="chars" role="radiogroup" aria-label="Personagem">
        {CHARACTERS.map((c, i) => (
          <button key={i} type="button" role="radio" aria-checked={char === i} className={`char ${char === i ? 'on' : ''}`} onClick={() => setChar(i)}>
            {thumbs[i] ? <img src={thumbs[i]} alt="" /> : <span className="swatch" style={{ background: c.top }} />}
            <b>{c.name}</b>
            <small>{c.body === 'f' ? 'Mulher' : 'Homem'} · Quarto {i + 1}</small>
          </button>
        ))}
      </div>
      <div className="login-foot">
        {opts?.discord && <a className="btn primary" href="/api/auth/login">Entrar com Discord</a>}
        {opts?.dev && (
          <form onSubmit={dev} className="row">
            <input id="nick" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="Seu nick" aria-label="Nick" autoFocus />
            {opts.code && <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={64} placeholder="Código de convite" aria-label="Código de convite" />}
            <button className="btn primary">Entrar na casa</button>
          </form>
        )}
        {opts?.solo && (
          <form onSubmit={(e) => { e.preventDefault(); onLogin({ id: 'solo', name: name.trim() || 'Você', char }); }} className="row">
            <input id="nick" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="Seu nick" aria-label="Nick" autoFocus />
            <button className="btn primary">Entrar na casa</button>
          </form>
        )}
        {opts?.solo && <p className="muted small">Modo de teste: sem servidor, você anda sozinho pela casa.</p>}
        {opts && !opts.solo && !opts.discord && !opts.dev && <p className="muted">O login pelo Discord ainda não foi configurado no servidor.</p>}
        {err && <p className="err">{err}</p>}
      </div>
    </div>
  );
}

function House(props) {
  // Carrega as pessoas 3D antes de abrir a casa (se falhar, usa os bonecos simples).
  const [lib, setLib] = useState(undefined);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    loadAvatars((p) => setPct(Math.round(p * 100))).then(setLib, (e) => { console.warn(e); setLib(null); });
  }, []);
  if (lib === undefined) return <div className="center muted">Carregando as pessoas… {pct}%</div>;
  return <HouseView {...props} avatars={lib} />;
}

function HouseView({ me, onLogout, avatars, solo }) {
  const canvasRef = useRef(null);
  const joyRef = useRef(null);
  const worldRef = useRef(null);
  const sockRef = useRef(null);
  const chatRef = useRef(null);
  const voiceRef = useRef(null);
  const [voice, setVoice] = useState({ on: false, muted: false, speaking: false, voiceOn: [], people: {} });
  const [voiceErr, setVoiceErr] = useState('');
  const [status, setStatus] = useState('connecting');
  const [online, setOnline] = useState([]);
  const [chat, setChat] = useState([]);
  const [text, setText] = useState('');
  const [locked, setLocked] = useState(false);
  const [where, setWhere] = useState('');
  const [panel, setPanel] = useState(() => innerWidth > 700);
  const [quality, setQuality] = useState(() => localStorageGet('sdb-quality') || (matchMedia('(pointer: coarse)').matches ? 'baixa' : 'media'));
  const touch = useMemo(() => matchMedia('(pointer: coarse)').matches, []);

  useEffect(() => {
    const names = new Map();
    const world = new World(canvasRef.current, { onMove: (m) => sockRef.current?.send(m), joystick: joyRef.current, quality, avatars });
    world.onAutoQuality = setQuality;
    worldRef.current = world;
    if (location.search.includes('debug')) window.sdb = world; // só pra testes
    world.controls.onLockChange = setLocked;
    const refresh = () => setOnline([...names.values()]);
    if (solo) {
      const you = { id: me.id, name: me.name, char: me.char, x: -1, y: 0, z: 4.6, ry: Math.PI, anim: 'idle' };
      world.setMe(you);
      names.set(you.id, you);
      refresh();
      setStatus('solo');
    }
    const sock = solo ? { send() {}, close() {} } : createSocket({
      onStatus: setStatus,
      onMessage: (m) => {
        if (m.t === 'welcome') {
          voiceRef.current?.stop();
          voiceRef.current = new VoiceChat({
            myId: m.you.id,
            send: (msg) => sockRef.current?.send(msg),
            onChange: (st) => {
              setVoice(st);
              for (const id of names.keys()) world.setSpeaking(id, !!st.people[id]?.speaking);
            },
          });
          world.clearPlayers();
          names.clear();
          world.setMe(m.you);
          names.set(m.you.id, m.you);
          m.players.forEach((p) => { world.addPlayer(p); names.set(p.id, p); });
          refresh();
        } else if (m.t === 'join') {
          world.addPlayer(m.player);
          names.set(m.player.id, m.player);
          refresh();
        } else if (m.t === 'leave') {
          world.removePlayer(m.id);
          names.delete(m.id);
          refresh();
        } else if (m.t === 'state') {
          world.applyState(m.players);
        } else if (m.t === 'chat') {
          setChat((c) => [...c.slice(-49), { ...m, name: names.get(m.id)?.name || '?' }]);
        }
        voiceRef.current?.handle(m);
      },
    });
    world.onFrame = () => voiceRef.current?.update(world.listener(), world.heads());
    sockRef.current = sock;
    const t = setInterval(() => setWhere(world.where()), 400);
    // Enter abre o chat
    const onKey = (e) => {
      if (e.key === 'Enter' && document.activeElement !== chatRef.current) {
        e.preventDefault();
        world.controls.unlock();
        setPanel(true);
        setTimeout(() => chatRef.current?.focus(), 0);
      }
    };
    addEventListener('keydown', onKey);
    return () => { clearInterval(t); removeEventListener('keydown', onKey); voiceRef.current?.stop(); sock.close(); world.dispose(); };
  }, []);

  useEffect(() => {
    worldRef.current?.setQuality(quality);
    try { localStorage.setItem('sdb-quality', quality); } catch {}
  }, [quality]);

  const send = (e) => {
    e.preventDefault();
    if (text.trim()) {
      if (solo) setChat((c) => [...c.slice(-49), { name: me.name, text: text.trim() }]);
      else sockRef.current?.send({ t: 'chat', text });
    }
    setText('');
    chatRef.current?.blur();
  };

  const toggleVoice = async () => {
    setVoiceErr('');
    const v = voiceRef.current;
    if (!v) return;
    if (v.on) return v.stop();
    try {
      await v.start();
    } catch (e) {
      setVoiceErr(e?.name === 'NotAllowedError' ? 'O navegador bloqueou o microfone. Libere no cadeado da barra de endereço.' : 'Não deu pra ligar o microfone.');
    }
  };

  const label = { online: 'Conectado', connecting: 'Conectando…', offline: 'Sem conexão, tentando de novo…', replaced: 'Você entrou em outra aba', solo: 'Modo teste (sozinho)' }[status];
  const myChar = CHARACTERS[me.char] || CHARACTERS[0];

  return (
    <div className="house">
      <canvas ref={canvasRef} className="stage" />
      <div ref={joyRef} className="joy" aria-hidden><div /></div>
      {locked && <div className="crosshair" aria-hidden />}

      <header className="bar">
        <strong>SDB WORLD</strong>
        <span className={`dot ${status}`} aria-hidden /> <span className="muted hide-s">{label}</span>
        <span className="where">{where}</span>
        <span className="grow" />
        {!solo && (
          <button className={`btn ${voice.on ? 'primary' : 'ghost'}`} onClick={toggleVoice} aria-pressed={voice.on}>
            {voice.on ? 'Sair da voz' : 'Entrar na voz'}
          </button>
        )}
        {voice.on && (
          <button className={`btn ghost mic ${voice.speaking ? 'talking' : ''}`} onClick={() => voiceRef.current?.setMuted(!voice.muted)} aria-pressed={voice.muted}>
            {voice.muted ? 'Mic mudo' : 'Mic ligado'}
          </button>
        )}
        <button className="btn ghost" onClick={() => { worldRef.current?.goToRoom(me.char); }}>Meu quarto</button>
        <button className="btn ghost" onClick={() => setPanel((v) => !v)} aria-expanded={panel}>{panel ? 'Fechar' : 'Menu'}</button>
      </header>

      {!locked && !touch && (
        <button className="enter" onClick={() => canvasRef.current?.requestPointerLock?.()}>
          <b>Clique pra andar</b>
          <span>W A S D anda · Shift corre · mouse olha · G dança · Enter abre o chat · Esc solta o mouse</span>
        </button>
      )}

      {panel && (
        <aside className="panel">
          <div className="me">
            <span className="swatch" style={{ background: myChar.top }} />
            <div><b>{me.name}</b><small className="muted">{myChar.name} · Quarto {me.char + 1}</small></div>
          </div>
          <h2>Na casa ({online.length})</h2>
          {voiceErr && <p className="err small">{voiceErr}</p>}
          <ul className="people">
            {online.map((p) => {
              const v = voice.people[p.id];
              const inVoice = p.id === me.id ? voice.on : voice.voiceOn.includes(p.id);
              const talking = p.id === me.id ? voice.speaking : v?.speaking;
              return (
                <li key={p.id} className={talking ? 'talking' : ''}>
                  <span className={`vdot ${inVoice ? 'in' : ''}`} aria-label={inVoice ? 'na voz' : 'fora da voz'} />
                  <span className="grow">{p.name}{p.id === me.id ? ' (você)' : ''} <small className="muted">· {CHARACTERS[p.char]?.name}</small></span>
                  {p.id !== me.id && v && (
                    <input type="range" min="0" max="150" value={Math.round((v.volume ?? 1) * 100)} aria-label={`Volume de ${p.name}`}
                      onChange={(e) => voiceRef.current?.setVolume(p.id, e.target.value / 100)} />
                  )}
                </li>
              );
            })}
          </ul>
          <p className="muted small">Voz por proximidade: quanto mais perto, mais alto. A partir de 14 metros some.</p>
          <h2>Chat</h2>
          <ol className="chat">{chat.map((c, i) => <li key={i}><b>{c.name}</b> {c.text}</li>)}</ol>
          <form onSubmit={send} className="row">
            <input ref={chatRef} value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder="Mensagem" aria-label="Mensagem" />
            <button className="btn primary">Enviar</button>
          </form>
          <h2>Qualidade gráfica</h2>
          <div className="seg" role="radiogroup" aria-label="Qualidade gráfica">
            {Object.keys(QUALITY).map((q) => (
              <button key={q} role="radio" aria-checked={quality === q} className={quality === q ? 'on' : ''} onClick={() => setQuality(q)}>{q[0].toUpperCase() + q.slice(1)}</button>
            ))}
          </div>
          <button className="btn ghost wide" onClick={onLogout}>Sair</button>
        </aside>
      )}
    </div>
  );
}

function localStorageGet(k) {
  try { return localStorage.getItem(k); } catch { return null; }
}
