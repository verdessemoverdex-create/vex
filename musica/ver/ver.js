import {app,db,$,mk,textoRuim,notaFoto,avatar,LIM,sexual} from '../../react/comum.js?v=3';
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,onAuthStateChanged,signInWithEmailAndPassword,signOut} from '../../casa/conta/firebase-auth.js';
import {doc,getDoc,setDoc,updateDoc,writeBatch,serverTimestamp,collection,query,orderBy,limit,onSnapshot} from '../../casa/conta/firebase-firestore.js';
import {roda,corDaCapa} from '../roda.js?v=2';
import {ficha,som,tempo,CAPA} from '../catalogo.js?v=2';
const DONO='9SSKWJx82egU5vacYeAvRF36OJm1', auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]});
const I=new Map(), S={na:null,ligado:false,modo:'',chave:'',cand:[],ic:0,aberto:false,vez:0,hist:[],quer:false}, R=roda($('pet')), A=som(), fichas=new Map(), fotos=new Map();
const PAUSA='<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>', PLAY='<svg viewBox="0 0 24 24"><path d="M8 4l12 8-12 8z"/></svg>', LINK=new URL('../',location.href).href.split('?')[0];
let tAv; const avisa=t=>{ $('aviso').textContent=t; $('aviso').hidden=false; clearTimeout(tAv); tAv=setTimeout(()=>$('aviso').hidden=true,4000); };
const ms=t=>t?.toMillis?.()||Date.now(), D=id=>doc(db,'musica',id), falhou=e=>{ console.warn(e); avisa('Não salvou. Confere a internet.'); };
/* ---- entrada ---- */
onAuthStateChanged(auth,u=>{ $('espera').hidden=true; const d=u?.uid===DONO; $('fl').hidden=!!u; $('nao').hidden=!u||d; $('login').hidden=d; $('app').hidden=!d; if(d&&!S.ligado){ S.ligado=true; liga(); } else if(!d&&S.ligado) location.reload(); });
$('fl').onsubmit=async e=>{ e.preventDefault(); $('el').textContent='Entrando…'; try{ await signInWithEmailAndPassword(auth,$('mail').value.trim(),$('senha').value); $('el').textContent=''; }catch(x){ $('el').textContent=/network/.test(x.code)?'Sem internet agora.':'E-mail ou senha errados.'; } $('senha').value=''; };
$('sai').onclick=()=>signOut(auth);
/* ---- dados ao vivo ---- */
function liga(){ const er=e=>{ console.warn(e); $('vT').textContent='O banco não abriu'; $('vP').textContent='As regras desse site ainda não estão no Firebase.'; };
  onSnapshot(doc(db,'musicacfg','geral'),d=>{ S.aberto=d.exists()&&d.data().aberto===true; $('abre').ariaChecked=String(S.aberto); $('abre').firstChild.textContent=S.aberto?'Recebendo':'Fechado'; vazio(); },er);
  onSnapshot(doc(db,'musicacfg','chave'),d=>{ S.chave=d.exists()?d.data().k:''; if(S.na&&S.modo==='previa'&&!tocando()) prepara(); },()=>{});
  onSnapshot(query(collection(db,'musica'),orderBy('t','desc'),limit(300)),s=>{ for(const c of s.docChanges()){ if(c.type==='removed') I.delete(c.doc.id); else I.set(c.doc.id,{...c.doc.data({serverTimestamps:'estimate'}),id:c.doc.id}); } $('nF').textContent=fila().length||''; if(S.na&&!I.has(S.na)) mostra(null); if(!S.na) mostra(fila()[0]?.id||null); if(!$('gaveta').hidden&&!$('gaveta').contains(document.activeElement?.closest?.('form'))) gaveta(); },er); }
const fila=()=>[...I.values()].filter(x=>!x.visto).sort((a,b)=>ms(a.t)-ms(b.t));
$('abre').onclick=()=>setDoc(doc(db,'musicacfg','geral'),{aberto:!S.aberto}).catch(falhou);
const copia=()=>navigator.clipboard.writeText(LINK).then(()=>avisa('Link copiado.'),()=>avisa(LINK)); $('copia').onclick=copia;
function vazio(){ $('vP').textContent=S.aberto?'Manda o link pra galera. Quem mandar aparece aqui.':'Abre os envios ali em cima e manda o link pra galera.'; }
/* ---- quem está na tela ---- */
const nomeBom=x=>textoRuim(x.nome)?'Alguém':x.nome;
/* a foto é conferida de novo aqui, porque o aparelho de quem manda pode ser enganado */
const foto=x=>{ if(!x.foto) return Promise.resolve(''); if(!fotos.has(x.id)) fotos.set(x.id,fetch(x.foto).then(r=>r.blob()).then(notaFoto).then(n=>sexual(n,LIM.feed)?'':x.foto).catch(()=>'')); return fotos.get(x.id); };
const cara=(el,x)=>{ el.replaceChildren(avatar(nomeBom(x),'')); foto(x).then(f=>{ if(f&&el.isConnected) el.replaceChildren(avatar(nomeBom(x),f)); }); };
function pinta(m){ $('titulo').textContent=m.titulo; $('artista').textContent=m.artista; $('mais').textContent=[m.album!==m.titulo&&m.album,m.ano,m.genero].filter(Boolean).join(' · '); const d=$('disco'); d.replaceChildren(); const c=CAPA.test(m.capa||'')?m.capa:''; R.capa(c).then(ok=>{ if(ok||S.capa!==c) return; const i=mk('img','gira'); i.alt=''; i.src=c; d.replaceChildren(i); }); corDaCapa(c).then(h=>{ if(d===$('disco')&&S.capa===c) R.cor(h); }); S.capa=c; }
async function mostra(id,toca){ const v=++S.vez; cala(); S.na=id; S.modo=''; S.cand=[]; S.ic=0; S.quer=!!toca; $('vazio').hidden=!!id; $('cheio').hidden=!id; if(!$('gaveta').hidden) gaveta();
  if(!id){ $('disco').replaceChildren(); S.capa=''; R.capa(''); R.cor(155); return vazio(); }
  const x=I.get(id); $('nome').textContent=nomeBom(x); $('estilo').textContent=textoRuim(x.estilo)?'':x.estilo; cara($('cara'),x);
  $('titulo').textContent='…'; $('artista').textContent=$('mais').textContent=''; $('fonte').hidden=true;
  const k=x.mus.f+x.mus.id; let m; try{ m=await ficha(x.mus); fichas.set(k,m); }catch{ m=fichas.get(k)||{...x.mus,previa:''}; if(textoRuim(m.titulo,m.artista,m.album)) m={...m,titulo:'Música',artista:'',album:'',capa:''}; }
  if(v!==S.vez) return; S.m=m; pinta(m); prepara(); }
function proxima(){ if(S.na){ const x=I.get(S.na); if(x&&!x.visto){ x.visto=true; updateDoc(D(x.id),{visto:true}).catch(falhou); } S.hist.push(S.na); } const n=fila().find(x=>x.id!==S.na); $('nF').textContent=fila().length||''; mostra(n?.id||null,true); }
$('prox').onclick=proxima; $('volta').onclick=()=>{ let i; while((i=S.hist.pop())&&!I.has(i)); if(i) mostra(i,true); else avisa('Não tem ninguém antes.'); };
/* ---- música inteira pelo YouTube; sem ele, a prévia de 30 segundos ---- */
const limpa=s=>new DOMParser().parseFromString(s||'','text/html').body.textContent.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
async function acha(m){ const u=new URL('https://www.googleapis.com/youtube/v3/search'); for(const [k,v] of Object.entries({part:'snippet',type:'video',videoEmbeddable:'true',videoCategoryId:'10',maxResults:'10',regionCode:'BR',q:`${m.artista} ${m.titulo} audio`,key:S.chave})) u.searchParams.set(k,v);
  const r=await fetch(u,{signal:AbortSignal.timeout(9000)}), j=await r.json(); if(!r.ok) throw new Error(j.error?.errors?.[0]?.reason||r.status);
  const t=limpa(m.titulo.replace(/[([].*$/,'')), a=limpa(m.artista.split(/,|&| feat/i)[0]), tudo=limpa(m.titulo), OUTRA=/\b(ao vivo|live|cover|karaoke|remix|sped up|speed up|slowed|reverb|nightcore|8d|instrumental|reaction|react|hour|hora)\b/g;
  /* canal "Topic" é a faixa oficial com a capa parada: música inteira sem clipe */
  return j.items.map((y,i)=>{ const n=limpa(y.snippet.title), c=limpa(y.snippet.channelTitle); let p=-i*.3; if(n.includes(t)) p+=5; if(c.includes(a)||n.includes(a)) p+=4; if(/ topic$/.test(c)) p+=4; else if(/\b(audio|visualizer|lyric|lyrics|letra)\b/.test(n)) p+=2; for(const e of n.match(OUTRA)||[]) if(!tudo.includes(e)) p-=5; return {id:y.id.videoId,p}; }).filter(y=>/^[\w-]{11}$/.test(y.id||'')&&y.p>2).sort((a,b)=>b.p-a.p).map(y=>y.id); }
const RUIM={quotaExceeded:'As buscas de hoje no YouTube acabaram. Tocando a prévia.',dailyLimitExceeded:'As buscas de hoje no YouTube acabaram. Tocando a prévia.'};
async function prepara(){ const v=S.vez, x=I.get(S.na), m=S.m; if(!x||!m) return; let id=/^[\w-]{11}$/.test(x.yt||'')?x.yt:'';
  if(!id) id=[...I.values()].find(y=>y.yt&&y.mus.f===m.f&&y.mus.id===m.id)?.yt||'';
  if(!id&&S.chave){ try{ S.cand=await acha(m); if(v!==S.vez) return; id=S.cand[0]||''; if(id) guarda(id); }catch(e){ console.warn(e); if(v!==S.vez) return; avisa(RUIM[e.message]||'A busca do YouTube não respondeu. Tocando a prévia.'); } }
  id?porYT(id):porPrevia(); }
const guarda=id=>{ const x=I.get(S.na); if(!x||x.yt===id) return; x.yt=id; updateDoc(D(x.id),{yt:id}).catch(falhou); };
function porPrevia(){ S.modo='previa'; $('yt').hidden=true; try{ Y?.stopVideo?.(); }catch{} $('fonte').hidden=false; $('fonte').textContent=S.m.previa?(S.chave?'Não achei a música inteira. Essa é a prévia de 30 segundos.':'Prévia de 30 segundos. Pra tocar inteira, coloca a chave do YouTube na Fila.'):'Essa música não tem som pra tocar aqui.'; if(S.quer&&S.m.previa) A.toca(S.m.previa).catch(()=>{}); estado(); }
let Y=null,pronto=null; const api=()=>pronto??=new Promise((ok,no)=>{ const s=document.createElement('script'); s.src='https://www.youtube.com/iframe_api'; s.onerror=()=>{ pronto=null; no(new Error('youtube')); }; window.onYouTubeIframeAPIReady=()=>{ Y=new YT.Player('ytp',{width:356,height:200,playerVars:{controls:0,disablekb:1,playsinline:1,rel:0,iv_load_policy:3,origin:location.origin},events:{onReady:()=>ok(Y),onStateChange:estado,onError:erroYT}}); }; document.head.append(s); });
async function porYT(id){ const v=S.vez; A.para(); S.modo='yt'; S.id=id; $('fonte').hidden=true; $('yt').hidden=false; try{ await api(); }catch{ if(v===S.vez) porPrevia(); return; } if(v!==S.vez||S.id!==id||S.modo!=='yt') return; Y.unMute(); Y.setVolume(+$('vol').value); S.quer?Y.loadVideoById(id):Y.cueVideoById(id); estado(); }
/* a gravadora não deixou tocar fora do YouTube: tenta a próxima versão e, se acabar, vai pra prévia */
function erroYT(){ if(S.modo!=='yt') return; const n=S.cand[++S.ic]; if(n){ guarda(n); porYT(n); } else porPrevia(); }
async function outraVersao(){ if(!S.na) return; if(!S.chave) return avisa('Precisa da chave do YouTube.'); const v=S.vez; try{ if(!S.cand.length){ S.cand=await acha(S.m); if(v!==S.vez) return; S.ic=S.cand.indexOf(S.id); } }catch(e){ return avisa(RUIM[e.message]||'A busca do YouTube não respondeu.'); } if(!S.cand.length) return avisa('Não achei outra versão.'); S.ic=(S.ic+1)%S.cand.length; S.quer=true; guarda(S.cand[S.ic]); porYT(S.cand[S.ic]); }
/* ---- tocar, pausar, andar ---- */
const tocando=()=>S.modo==='yt'?[1,3].includes(Y?.getPlayerState?.()):S.modo==='previa'&&!A.el().paused;
function cala(){ A.para(); try{ Y?.stopVideo?.(); }catch{} $('yt').hidden=true; estado(); }
function estado(){ const v=tocando(); if($('roda').classList.contains('tocando')!==v||!$('play').innerHTML){ $('play').innerHTML=v?PAUSA:PLAY; $('play').ariaLabel=v?'Pausar':'Tocar'; } $('roda').classList.toggle('tocando',v); R.som(S.modo==='previa'?A.analisador:S.escuta||null); R.toca(v); $('liga').hidden=!(S.modo==='yt'&&!S.escuta&&navigator.mediaDevices?.getDisplayMedia); }
A.onmuda=estado;
function play(){ if(!S.na) return; if(S.modo==='yt'){ if(!Y?.getPlayerState) return; S.quer=!tocando(); S.quer?Y.playVideo():Y.pauseVideo(); } else if(S.modo==='previa'&&S.m.previa){ if(tocando()) A.para(); else (A.el().src&&S.tocou===S.vez?A.segue():A.toca(S.m.previa)).catch(()=>avisa('O som não abriu.')); S.tocou=S.vez; } else S.quer=!S.quer; }
$('play').onclick=play;
let mexe=false; const onde=()=>S.modo==='yt'?[Y?.getCurrentTime?.()||0,Y?.getDuration?.()||S.m?.dur||0]:[A.el().currentTime||0,A.el().duration||30];
setInterval(()=>{ if(!S.na||mexe||$('app').hidden) return; const [a,b]=S.modo?onde():[0,0]; $('t0').textContent=tempo(a); $('t1').textContent=tempo(b); const p=b?a/b:0; $('pos').value=p*1000; $('pos').style.setProperty('--p',p*100+'%'); },250);
$('pos').oninput=()=>{ mexe=true; $('pos').style.setProperty('--p',$('pos').value/10+'%'); $('t0').textContent=tempo(onde()[1]*$('pos').value/1000); }; $('pos').onchange=()=>{ const t=onde()[1]*$('pos').value/1000; if(S.modo==='yt') Y?.seekTo?.(t,true); else if(isFinite(t)) A.el().currentTime=t; mexe=false; };
const vol=()=>{ const v=+$('vol').value; $('vol').style.setProperty('--p',v+'%'); A.el().volume=v/100; try{ Y?.setVolume?.(v); localStorage.setItem('musica-vol',v); }catch{} }; try{ $('vol').value=localStorage.getItem('musica-vol')||80; }catch{} $('vol').oninput=vol; vol();
/* o YouTube não entrega o som pra página. Compartilhando esta aba, a roda escuta a música inteira de verdade */
$('liga').onclick=async()=>{ let s; try{ s=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:1,width:320},audio:{suppressLocalAudioPlayback:false,echoCancellation:false,noiseSuppression:false,autoGainControl:false},preferCurrentTab:true,selfBrowserSurface:'include',systemAudio:'exclude'}); }catch{ return; } const a=s.getAudioTracks()[0]; if(!a){ s.getTracks().forEach(t=>t.stop()); return avisa('Faltou marcar "compartilhar áudio da guia".'); }
  const cx=new AudioContext(), an=cx.createAnalyser(); an.fftSize=2048; an.smoothingTimeConstant=.72; cx.createMediaStreamSource(new MediaStream([a])).connect(an); cx.resume(); S.escuta=an; const fim=()=>{ if(S.escuta!==an) return; S.escuta=null; s.getTracks().forEach(t=>t.stop()); cx.close(); estado(); }; s.getTracks().forEach(t=>t.onended=fim); estado(); };
/* ---- gaveta: fila, quem já tocou e ajustes ---- */
/* o primeiro clique pergunta, o segundo faz. A pergunta continua valendo se a lista se atualizar no meio */
let conf='',tC; const acao=(x,t,f)=>{ const k=t+x.id, b=mk('button','p'), pinta=()=>{ const c=conf===k; b.textContent=c?t+'?':t; b.classList.toggle('c',c); }; pinta(); b.onclick=()=>{ clearTimeout(tC); if(conf===k){ conf=''; pinta(); return f(x); } conf=k; pinta(); tC=setTimeout(()=>{ conf=''; if(!$('gaveta').hidden) gaveta(); },6000); }; return b; };
async function apaga(x){ const b=writeBatch(db); b.delete(D(x.id)); b.delete(doc(db,'musicaquem',x.id)); await b.commit().catch(falhou); }
async function bane(x){ try{ const q=await getDoc(doc(db,'musicaquem',x.id)); if(!q.exists()) return avisa('Esse envio não tem o código de quem mandou.'); const c=q.data(), b=writeBatch(db); for(const k of [c.ip,c.ap]) b.set(doc(db,'reactban',k),{nome:x.nome,grupo:x.id,t:serverTimestamp()}); b.delete(D(x.id)); b.delete(doc(db,'musicaquem',x.id)); await b.commit(); avisa('Banido daqui e do Verdex React.'); }catch(e){ falhou(e); } }
function item(x){ const l=mk('div','it'+(x.id===S.na?' na':'')), b=mk('button','vai'), a=mk('span'), t=mk('span'); cara(a,x); const r=textoRuim(x.mus.titulo,x.mus.artista); t.append(mk('b','corta',nomeBom(x)),mk('small','corta',r?'Música':x.mus.titulo+' · '+x.mus.artista)); b.append(a,t); b.onclick=()=>{ if(S.na&&S.na!==x.id) S.hist.push(S.na); fecha(); mostra(x.id,true); }; l.append(b,acao(x,'Apagar',apaga),acao(x,'Banir',bane)); return l; }
function gaveta(){ const F=fila(), V=[...I.values()].filter(x=>x.visto).sort((a,b)=>ms(b.t)-ms(a.t)), G=$('gaveta'), rol=G.scrollTop;
  const ou=mk('button','b','Tentar outra versão'); ou.type='button'; ou.onclick=()=>{ fecha(); outraVersao(); };
  const fc=mk('form'), ic=mk('input','cx'), bc=mk('button','b v','Salvar chave'); ic.type='password'; ic.autocomplete='off'; ic.placeholder=S.chave?'Chave salva. Cola outra pra trocar':'Cola a chave aqui'; ic.ariaLabel='Chave do YouTube'; fc.append(ic,bc); fc.onsubmit=async e=>{ e.preventDefault(); const k=ic.value.trim(); if(!/^[\w-]{30,60}$/.test(k)) return avisa('Essa chave não parece certa.'); bc.disabled=true; try{ const r=await fetch('https://www.googleapis.com/youtube/v3/videos?part=id&id=dQw4w9WgXcQ&key='+k); if(!r.ok){ const j=await r.json().catch(()=>({})); console.warn(j); return avisa(r.status===400?'O Google não reconheceu essa chave.':'A chave existe, mas o YouTube não está liberado nela.'); } await setDoc(doc(db,'musicacfg','chave'),{k}); ic.value=''; ic.blur(); avisa('Chave salva. Agora toca inteira.'); fecha(); }catch(x){ falhou(x); }finally{ bc.disabled=false; } };
  const cp=mk('button','b','Copiar link da galera'); cp.onclick=copia;
  G.replaceChildren(cp,mk('h2','','Na fila'),...(F.length?F.map(item):[mk('p','','Ninguém ainda.')]),...(V.length?[mk('h2','','Já tocou'),...V.map(item)]:[]),...(S.na&&S.chave?[mk('h2','','Tocou a música errada?'),ou]:[]),mk('h2','','Chave do YouTube'),mk('p','','Com ela o site acha e toca a música inteira. São 100 músicas novas por dia, de graça. Só a sua conta lê a chave.'),fc); G.scrollTop=rol; }
const fecha=()=>{ $('gaveta').hidden=true; $('menu').ariaExpanded='false'; }; $('menu').onclick=()=>{ const a=$('gaveta').hidden; $('gaveta').hidden=!a; $('menu').ariaExpanded=String(a); if(a) gaveta(); };
document.addEventListener('pointerdown',e=>{ if(!$('gaveta').hidden&&!$('gaveta').contains(e.target)&&!$('menu').contains(e.target)) fecha(); });
addEventListener('keydown',e=>{ if($('app').hidden||e.target.matches?.('input:not([type=range])')) return; if(e.key==='Escape') fecha(); else if(e.key===' '&&!e.target.matches?.('button')){ e.preventDefault(); play(); } else if(e.key==='ArrowRight'&&!e.target.matches?.('input')) proxima(); else if(e.key==='ArrowLeft'&&!e.target.matches?.('input')) $('volta').click(); });
let tP; const acorda=()=>{ document.body.classList.remove('parado'); clearTimeout(tP); tP=setTimeout(()=>{ if($('gaveta').hidden&&!$('app').hidden) document.body.classList.add('parado'); },4000); }; for(const e of ['pointermove','pointerdown','keydown']) addEventListener(e,acorda); acorda();
