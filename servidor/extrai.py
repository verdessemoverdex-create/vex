L=open('/home/claude/site/app.js').read().split('\n')
g=lambda a,b:'\n'.join(L[a-1:b])
def acha(t,de=0):
    for i in range(de,len(L)):
        if L[i].startswith(t): return i+1
    raise Exception(t)
cab='''/* SDB World: o servidor da galera. Bate-papo, calls, tela, câmera, cargos e conversa privada. */
const MAX = 12;                 // pessoas online ao mesmo tempo
const PEER_OPTIONS = {};   // vazio = servidor público do PeerJS
const VER='__VOZ__';

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const store = { get(k){ try { return localStorage.getItem(k); } catch { return null; } }, set(k, v){ try { localStorage.setItem(k, v); } catch {} } };
const touch = matchMedia('(pointer:coarse)').matches, LEVE = store.get('sdb-leve')==='2';
const mk=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; e.textContent=x; return e; };
const me={level:0}; let inCall=false, naCall=false, myCall=0;
let toastT; function toast(t){ $('toast').textContent=t; $('toast').hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>$('toast').hidden=true,4500); }

/* ================= TELAS =================
   Até 8 pessoas mostram a tela ao mesmo tempo: a primeira usa a vaga 'tv' e as outras, as vagas numeradas. */
const PCS=[1,3,5,9,13,14,15], pcs={}; let tv={mode:'off',rev:0};
const goodTv=d=>d&&['off','screen'].includes(d.mode)&&Number.isFinite(d.rev)&&(d.mode!=='screen'||validId(d.by));
function applyTv(next){ tv=next; if(share&&shareTo==='tv'&&(tv.mode!=='screen'||tv.by!==peer.id)) stopShare(false); somDasTelas(); pintaCall(); }
function setTv(mode){ applyTv({mode,rev:tv.rev+1,by:peer.id}); send({t:'tv',tv}); }
function gotTv(d){ if(!goodTv(d)||d.rev<tv.rev||(d.rev===tv.rev&&!(String(d.by)<String(tv.by)))) return; applyTv({mode:d.mode,rev:d.rev,by:d.by}); }
function atualizaPc(){ somDasTelas(); pintaCall(); }
function poePc(id,d){ if(!PCS.includes(id)) return; const p=pcs[id]; if(p&&(d.rev<p.rev||(d.rev===p.rev&&String(d.by)>=String(p.by)))) return; pcs[id]={on:!!d.on,by:d.by,rev:d.rev}; if(share&&shareTo===id&&d.by!==peer.id) stopShare(false); atualizaPc(); }
/* cada tela com som ganha o próprio volume, e só toca a que você está assistindo */
const sonsT=new Map(), volTela=()=>clamp(+(store.get('sdb-a-tvVol')??80)||0,0,100)/100;
function somDasTelas(){ if(!ctx) return; const V=telasVivas(); for(const k of ['tv',...PCS]){ const s=V.includes(k)&&donoTela(k)!==peer.id?telaSrc(k):null, x=sonsT.get(k); if(x&&x.s!==s){ x.src.disconnect(); x.g.disconnect(); sonsT.delete(k); } if(s&&!sonsT.has(k)&&s.getAudioTracks().length){ const g=ctx.createGain(), src=ctx.createMediaStreamSource(new MediaStream(s.getAudioTracks())); g.gain.value=0; src.connect(g); g.connect(saidaGeral()); g.connect(refEco()); seguraSom(k,s); sonsT.set(k,{s,g,src}); } sonsT.get(k)?.g.gain.setTargetAtTime(vendo===k?volTela():0,ctx.currentTime,.05); } }
/* manda a minha tela pra quem está na mesma call */
function telaPorPerto(){ for(const id of PCS){ const p=pcs[id]; if(!p?.on||p.by!==peer.id||!share) continue; for(const q of live()){ const ok=ponteDe(q)||mesma(q); q.pcOut??={}; if(ok&&!q.pcOut[id]){ const c=mandaTela(q,id); if(c) q.pcOut[id]=c; } else if(!ok&&q.pcOut[id]){ q.pcOut[id].close(); delete q.pcOut[id]; } } } }
'''
casaI=acha('/* ---------- casa salva: cada navegador'); 
cham=g(acha('/* ================= CHAMADA'),casaI-1)
call=g(acha('/* ================= CALL ='),acha('/* ================= UMA PESSOA')-1)
dup=g(acha('/* ================= UMA PESSOA'),acha('/* ================= CONTA E PERFIL')-1)
conta=g(acha('/* ================= CONTA E PERFIL'),acha('/* ================= DEITAR')-1)
serv=g(acha('/* ================= SERVIDOR: CARGOS'),acha('/* ================= ABRIR MAIS')-1)
rede=g(acha('/* 12 vagas com nome fixo'),acha('/* ================= BOTÕES')-1)
bot=g(acha('/* ================= BOTÕES'),acha('/* escolha do boneco')-1)
open('/home/claude/srv/partes.py','w').write(repr(dict(cab=cab,cham=cham,call=call,dup=dup,conta=conta,serv=serv,rede=rede,bot=bot)))
print({k:len(v) for k,v in dict(cab=cab,cham=cham,call=call,dup=dup,conta=conta,serv=serv,rede=rede,bot=bot).items()})
