import re
P=eval(open('/home/claude/srv/partes.py').read())
def r(k,a,b,n=1):
    assert P[k].count(a)==n,(k,P[k].count(a),a[:110]); P[k]=P[k].replace(a,b)
def corta(k,a,b,novo=''):
    s=P[k]; assert s.count(a)>=1,(k,'ini',a[:80]); i=s.index(a); j=s.index(b,i+1); P[k]=s[:i]+novo+s[j:]
def linha(k,a,novo=None):
    s=P[k]; assert s.count(a)==1,(k,s.count(a),a[:90]); i=s.rfind('\n',0,s.index(a))+1; j=s.find('\n',i); j=len(s) if j<0 else j; P[k]=s[:i]+((novo+'\n') if novo else '')+s[j+1:]
# ---------------- chamada
r('cham',",shareTo='tv',tvSound=null;",",shareTo='tv';"); linha('cham','function status('); linha('cham','const clean=s=>')
linha('cham','const telaMax=',"const telaMax=()=>LEVE&&touch?720:1080;"); linha('cham','const altura=')
corta('cham','function pedeTela(){','setInterval(()=>{ pedeTela();','''function pedeTela(){ if(!inCall) return; const now=performance.now(), quer=(de,c,h)=>{ const p=people.get(de); if(!p?.open) return; if(p.ponte&&h>720) h=720; const a=(p.pedi??={})[c]; if(a&&(a.h===h||(h<a.h&&now-a.t<4000))) return; p.pedi[c]={h,t:now}; try{ p.conn.send({t:'quer',c,h}); }catch{} };
  if(tv.mode==='screen'&&tv.by!==peer.id) quer(tv.by,'tv',vendo==='tv'||repasso(tv.by)?telaMax():360); for(const id of PCS){ const p=pcs[id]; if(p?.on&&p.by!==peer.id) quer(p.by,id,vendo===id?telaMax():360); } }
''')
corta('cham','/* YouTube em tela cheia no computador','/* ---------- transmissão única')
r('cham',"p.tela=null; if(tv.mode==='screen'&&tv.by===p.id) showScreen(); }","p.tela=null; atualizaPc(); }"); r('cham',"p.tela=s; if(tv.mode==='screen'&&tv.by===p.id) showScreen(); }","p.tela=s; atualizaPc(); }")
r('cham',"/* só vozes e som de tela contam como retorno; vento e água da casa não */ ",""); r('cham',"vozBus.fim.connect(refG); tvSound?.connect(refG);","vozBus.fim.connect(refG);")
r('cham','(!LEVE3||!!store.get','(!LEVE||!!store.get'); r('cham','(!SL||!!store.get','(!LEVE||!!store.get')
r('cham',"if(!$('popMore').hidden) listaVol();","if(!$('popMore').hidden||document.body.classList.contains('voce')) listaVol();")
# ---------------- call
r('call','''   Mesma chamada da casa, vista em quadros: quem fala acende, câmera e tela aparecem grandes. O 3D para enquanto isso. */''','''   Quadros: quem fala acende, câmera e tela aparecem grandes. */''')
r('call',"callSel='', entraCall=false;","callSel='';"); linha('call',"const TOM=[","""/* cor de cada pessoa: vale pra letra do perfil sem foto e pro fundo do quadro */
const TOM=['#e0142f','#1c9c58','#2f7de1','#8b4fe0','#d98a12','#d8408b','#129c94','#e2662a','#6b7688','#6f9d1d','#5b5fe0','#a8562a'], tomDe=n=>TOM[((n|0)||1)-1]||TOM[0], letras=new Map(), letra=(nome,n)=>{ const c=(String(nome||'?').trim()[0]||'?').toUpperCase(), k=c+n; if(!letras.has(k)) letras.set(k,'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${tomDe(n)}"/><text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-family="Archivo,Segoe UI,Roboto,sans-serif" font-weight="800" font-size="50" fill="#fff">${c.replace(/[&<>"]/g,'')}</text></svg>`)); return letras.get(k); }, foto=l=>l.ft||letra(l.nome,l.n);""")
linha('call','function abreCall(){',"function abreCall(){ if(naCall) return; naCall=true; vendo=foco=null; document.body.classList.add('emcall'); $('call').hidden=false; announce(); entreiNaCall(); pintaCall(); }"); linha('call','function fechaCall(){')
r('call','/* mostrar a tela: se a TV da casa já estiver ocupada, usa outra vaga. Assim dá pra ter várias telas ao mesmo tempo */','/* mostrar a tela: se a primeira vaga já estiver ocupada, usa outra. Assim dá pra ter várias telas ao mesmo tempo */')
r('call',"if(k==='yt') return front(true); ",""); r('call',"foco=null; pedeTela(); pintaCall(); }","foco=null; pedeTela(); somDasTelas(); pintaCall(); }")
r('call',"if(!T.includes(vendo)) vendo=null;" if "if(!T.includes(vendo)) vendo=null;" in P['call'] else "if(vendo&&!T.includes(vendo)) vendo=null;","if(vendo&&!T.includes(vendo)){ vendo=null; somDasTelas(); }")
r('call'," if(tv.mode==='yt') L.push({k:'t-yt',tela:'yt'});","")
r('call',"nome:myName,n:look.p,","nome:myName,n:perfil?.p||1,"); r('call',"filter(p=>p.av&&mesma(p))","filter(p=>p.ok&&mesma(p))"); r('call',"n:p.av.n,","n:p.n,")
corta('call'," if(0) for(const [id,T] of naFila())","\n  const vivos2")
r('call',"yt2=l.tela==='yt', ",""); r('call',"videoNo(q,yt2?null:telaSrc(l.tela),","videoNo(q,telaSrc(l.tela),"); r('call',"yt2?'Vídeo na TV da casa':",""); r('call',"(ass||meu)&&!yt2&&telaSrc","(ass||meu)&&telaSrc")
r('call',"vol.value=$('tvVol').value;","vol.value=volTela()*100;"); r('call',"vol.oninput=()=>{ $('tvVol').value=vol.value; $('tvVol').dispatchEvent(new Event('input')); };","vol.oninput=()=>{ store.set('sdb-a-tvVol',vol.value); somDasTelas(); };")
r('call',"e.style.background=TOM[(l.n||1)-1];","e.style.background=`color-mix(in srgb,${tomDe(l.n)} 34%,#120a0c)`;"); r('call',"const f=fotoDe(l)||vq(`pessoas/p${l.n||1}.webp`);","const f=foto({ft:fotoDe(l),nome:l.nome,n:l.n});"); r('call',"||(l.na?'':'na casa')","")
r('call',"alvo=Math.min(naCall?h:270,SL||p.ponte?360:720)","alvo=Math.min(h,LEVE||p.ponte?360:720)")
r('call',"/* aba escondida: continua cuidando do volume de quem entra */\nsetInterval(()=>{ if(document.hidden&&inCall){ try{ micLevel(); mixAudio(); }catch{} } },1000);","/* volume de cada um e nível do microfone */\nsetInterval(()=>{ if(inCall) try{ micLevel(); mixAudio(); }catch(e){ console.warn(e); } },66);")
r('call',"grande pra quem vê grande, pequena pro rosto do boneco","grande pra quem vê grande, pequena pra quem vê pequeno")
linha('call',"$('callBtn').onclick=","$('sairCall').onclick=()=>saiCall(); $('peCfg').onclick=()=>$('moreBtn').click(); $('telaVai').onclick=()=>{ closePops(); telaCall(); }; $('callCopia').onclick=async()=>{ try{ await navigator.clipboard.writeText(location.href); toast('Link copiado. Manda pra galera.'); }catch{ toast(location.href); } }; if(!navigator.mediaDevices?.getDisplayMedia) $('telaBtn').style.display='none';")
r('call',"if(!$('popMore').hidden&&!provando)","if((!$('popMore').hidden||document.body.classList.contains('voce'))&&!provando)")
r('call',"if(q.e.requestFullscreen) (document.fullscreenElement?document.exitFullscreen():q.e.requestFullscreen()).catch(()=>{});","if(q.e.requestFullscreen) (document.fullscreenElement?document.exitFullscreen():q.e.requestFullscreen().then(()=>touch&&screen.orientation?.lock?.('landscape'))).catch(()=>{});")
# ---------------- pessoa repetida
r('dup',"UMA PESSOA, UM BONECO","UMA PESSOA, UMA VEZ SÓ"); r('dup'," if(q.av) q.av.g.visible=false;","")
# ---------------- conta
r('conta',"{nome:c.nome,usuario:c.usuario,foto:'',p:look.p}","{nome:c.nome,usuario:c.usuario,foto:'',p:corNova()}"); r('conta',"abrePerfil({...c,foto:'',p:look.p},aviso)","abrePerfil({...c,foto:'',p:corNova()},aviso)")
corta('conta'," if(!inCall&&Number.isInteger(p.p)&&look.p!==p.p)"," if(inCall) aplicaPerfil();")
r('conta',"perfil={nome:String(p.nome).slice(0,20),usuario:String(p.usuario),foto:fotoOk(p.foto),p:p.p};","perfil={nome:String(p.nome).slice(0,20),usuario:String(p.usuario),foto:fotoOk(p.foto),p:clamp(p.p|0,1,12)};")
r('conta',"ft:perfil.foto});","ft:perfil.foto,p:perfil.p});")
r('conta',"/* entra no servidor sem microfone e sem casa: só abre a ligação com a galera e o bate-papo */","/* entra no servidor sem microfone: só abre a ligação com a galera e o bate-papo */\nconst corNova=()=>1+crypto.getRandomValues(new Uint32Array(1))[0]%12;"); r('conta'," await Promise.race([abreCasa(),wait(2500)]);","")
r('conta',"let pfFoto='', pfAntes=null; function abrePerfil(p,aviso){ document.exitPointerLock?.(); const q=p||perfil; if(!q) return; pfFoto=q.foto||'';","let pfFoto='', pfCor=1; function abrePerfil(p,aviso){ const q=p||perfil; if(!q) return; pfFoto=q.foto||''; pfCor=q.p||1;")
r('conta',"$('pfFotoV').src=pfFoto||vq(`pessoas/p${look.p}.webp`); $('pfTira').hidden=!pfFoto; }","$('pfFotoV').src=foto({ft:pfFoto,nome:$('pfNome').value||perfil?.nome,n:pfCor}); $('pfTira').hidden=!pfFoto; [...$('pfCores').children].forEach((b,i)=>b.setAttribute('aria-pressed',i+1===pfCor)); }\nTOM.forEach((c,i)=>{ const b=document.createElement('button'); b.type='button'; b.style.background=c; b.setAttribute('aria-label','Cor '+(i+1)); b.onclick=()=>{ pfCor=i+1; pintaPf(); }; $('pfCores').append(b); }); $('pfNome').oninput=()=>pfFoto||pintaPf();")
r('conta',"foto:pfFoto,p:look.p}; store.set('sdb-pessoa',JSON.stringify(look));","foto:pfFoto,p:pfCor};")
r('conta',"p.foto=fotoOk(d.ft); callSel=''; }","p.foto=fotoOk(d.ft); p.n=clamp(d.p|0||1,1,12); callSel=''; }")
corta('conta','/* ---- casa salva no servidor',"setTimeout(()=>{ poeFase(",'''/* ---- métricas: cada um conta o próprio dia, só enquanto está em call ---- */
const hoje=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
let meuId=store.get('sdb-id'); if(!/^[a-z0-9]{10}$/.test(meuId||'')){ meuId=Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join(''); store.set('sdb-id',meuId); }
let diaM=null; try{ diaM=JSON.parse(store.get('sdb-dia')||'null'); }catch{}
function comecaMetricas(){ let ult=Date.now(), fala=0, mandou=Date.now(), sujo=false; const buf=new Uint8Array(256), vira=()=>{ if(diaM?.d===hoje()) return; if(diaM&&sujo) manda(); diaM={d:hoje(),s:0,f:0,t:0,e:0}; }, manda=()=>{ if(!diaM||!srv||!perfil) return; mandou=Date.now(); sujo=false; const {d,...x}=diaM; srv.casaPoe(`m.${meuId}.${d}`,{n:myName,s:Math.round(x.s),f:Math.round(x.f),t:Math.round(x.t),g:0,b:0,e:x.e,u:Date.now()},Date.now(),myName.slice(0,20)).catch(e=>console.warn('métricas',e)); }; vira(); diaM.e++; sujo=true;
  setInterval(()=>{ const n=Date.now(), dt=Math.min(n-ult,65000)/1000; ult=n; vira(); if(!myCall) return; sujo=true; diaM.s+=dt; if(share) diaM.t+=dt; if(micOn&&micAn){ const b=buf.subarray(0,micAn.fftSize); micAn.getByteTimeDomainData(b); let m=0; for(const v of b) m=Math.max(m,Math.abs(v-128)); if(m>7) fala=n+700; if(n<fala) diaM.f+=Math.min(dt,1.2); } },250);
  setInterval(()=>{ store.set('sdb-dia',JSON.stringify(diaM)); if(sujo&&Date.now()-mandou>6e5) manda(); },15000); addEventListener('pagehide',()=>{ store.set('sdb-dia',JSON.stringify(diaM)); if(sujo) manda(); }); document.addEventListener('visibilitychange',()=>document.visibilityState==='hidden'&&sujo&&Date.now()-mandou>6e4&&manda()); }
/* soma os dias de cada pessoa: s = tempo em call, f = falando, t = mostrando a tela */
async function somaMetricas(dias){ const lim=hoje(new Date(Date.now()-(dias-1)*864e5)), P=new Map(); for(const [k,v] of await srv.casaDesde(Date.now()-(dias+1)*864e5)){ if(k[0]!=='m'||!v||k.slice(-10)<lim) continue; const id=String(v.n||'').toLowerCase(), p=P.get(id)||{n:String(v.n||'Alguém').slice(0,20),s:0,f:0,t:0,u:0}; for(const c of ['s','f','t']) p[c]+=Math.max(0,+v[c]||0); p.u=Math.max(p.u,+v.u||0); P.set(id,p); } return [...P.values()].sort((a,b)=>b.s-a.s); }
const duraT=s=>s<60?`${Math.round(s)} s`:s<3600?`${Math.round(s/60)} min`:`${Math.floor(s/3600)} h ${String(Math.floor(s%3600/60)).padStart(2,'0')}`;
''')
r('conta',"if(f==='verifica') $('vfMail').textContent=contaU?.email||''; }","if(f==='verifica'){ const m=contaU?.email||'', w=correio(m); $('vfMail').textContent=m; $('vfAbre').hidden=!w; if(w){ $('vfAbre').href=w[1]; $('vfAbre').textContent='Abrir o '+w[0]; } } }\n/* abre o e-mail já na mensagem certa, mesmo se ela caiu no spam */\nconst correio=m=>{ const d=m.split('@')[1]||''; return /^(gmail|googlemail)\\.com$/.test(d)?['Gmail','https://mail.google.com/mail/u/0/#search/'+encodeURIComponent('in:anywhere from:(sdb-world.firebaseapp.com OR verdessemotiktok029@gmail.com) newer_than:2d')]:/^(outlook|hotmail|live|msn)\\./.test(d)?['Outlook','https://outlook.live.com/mail/0/junkemail']:/^yahoo\\./.test(d)?['Yahoo','https://mail.yahoo.com/']:null; };")
r('conta',"$('vfMsg').textContent='Mandei de novo. Olhe também o spam.'","$('vfMsg').textContent='Mandei de novo. Vale só o e-mail mais novo.'"); r('conta',"'Acabei de mandar. Espere uns segundos e olhe também o spam.'","'Acabei de mandar. Espere uns segundos e olhe na pasta de spam.'"); r('conta',"'Ainda não foi confirmado. Abra o e-mail e toque no link.'","'Ainda não foi confirmado. Abra o e-mail, veja também no spam, e toque no link.'")
# ---------------- rede
corta('rede','function start(){','/* Regra única','''function start(){ inCall=true; chegueiEm=Date.now(); avisaAbas(); history.replaceState(null,'',location.pathname+location.search); $('home').hidden=true; $('game').hidden=false;
  peer.on('error',er=>{ if(er.type==='peer-unavailable'){ const id=(String(er.message).match(/sdbworld-[a-z0-9-]+/)||[])[0], p=people.get(id); if(p&&!p.open){ tentando.delete(id); drop(id); } } else if(er.type==='unavailable-id'&&++vagaTomada===12) toast('Sua vaga foi ocupada enquanto o site ficou parado. Atualize a página pra voltar.'); }); let vagaTomada=0; peer.on('open',()=>{ vagaTomada=0; setTimeout(()=>sweep(true),400); });
  peer.on('disconnected',async()=>{ await wait(2000); if(inCall&&!peer.destroyed&&peer.disconnected) peer.reconnect(); });
  comecaMetricas(); sweep(true); setInterval(tick,5000); setInterval(()=>sweep(false),20000); aoEntrar(); refresh(); }
/* tela do celular acesa só enquanto a pessoa está em call */
let acesa=null; async function telaAcesa(){ if(!navigator.wakeLock) return; if(myCall&&!acesa&&document.visibilityState==='visible'){ try{ acesa=await navigator.wakeLock.request('screen'); acesa.addEventListener('release',()=>acesa=null); }catch{} } else if(!myCall&&acesa){ acesa.release().catch(()=>{}); acesa=null; } } document.addEventListener('visibilitychange',telaAcesa);
''')
r('rede',"state:{},to:{x:0,y:0,z:0,yaw:0,pitch:0},emote:0,sit:false,speed:0,level:0,vol:1};","state:{},level:0};"); r('rede',"name:myName,look,mic:micOn,call:naCall?1:0,sl:myCall,v:share?1:0,wc:podeVer,...pacCasa(),liv:leitor.links});","name:myName,p:perfil?.p||1,mic:micOn,call:1,sl:myCall,v:share?1:0,wc:podeVer,...pacSala()});")
r('rede',"p.tela=s; if(tv.mode==='screen'&&tv.by===p.id) showScreen(); } else { p.camS=s; showCam(p); }","p.tela=s; atualizaPc(); } else { p.camS=s; pintaCall(); }")
corta('rede','/* voz: sai da posição do boneco','function receive(p,d){','''/* voz de cada pessoa: volume próprio, e só passa quem está na mesma call */
function voice(p,call){ p.call=call; prioriza(call); p.callAt=Date.now(); call.on('stream',s=>{ if(p.stream===s||people.get(p.id)!==p) return; p.stream=s; p.node?.disconnect(); p.el??=new Audio(); p.el.muted=true; p.el.srcObject=s; p.el.play().catch(()=>{}); // o Chrome só libera o som com um elemento ligado
    const src=ctx.createMediaStreamSource(s); p.src=src; p.an=ctx.createAnalyser(); p.an.fftSize=256; p.buf=new Uint8Array(256); src.connect(p.an); p.anB=ctx.createAnalyser(); p.anB.fftSize=1024; src.connect(p.anB); p.gain=ctx.createGain(); p.gain.gain.value=0; src.connect(p.gain).connect(saidaVoz()); p.node=p.gain; }); }
function mixAudio(){ if(!ctx) return; const t=ctx.currentTime; for(const p of people.values()){ if(!p.gain) continue; p.gain.gain.setTargetAtTime(forca(p)*(mesma(p)&&!fichaP(p)?.mudo?1:0),t,.08); p.an.getByteTimeDomainData(p.buf); let m=0; for(const v of p.buf) m=Math.max(m,Math.abs(v-128)); p.level+=(clamp(m/40,0,1)-p.level)*.45; } }
let micAn=null; const micBuf=new Uint8Array(256); function micLevel(){ if(!ctx||!micGain) return; if(!micAn){ micAn=ctx.createAnalyser(); micAn.fftSize=256; micGain.connect(micAn); } micAn.getByteTimeDomainData(micBuf); let m=0; for(const v of micBuf) m=Math.max(m,Math.abs(v-128)); me.level+=(clamp(m/40,0,1)-me.level)*.45; }
''')
corta('rede','function receive(p,d){','const live=()=>','''function receive(p,d){ if(!d||typeof d!=='object') return; p.seen=Date.now(); if(d.t==='via') return chegaVia(p,d); if(d.t==='ping'){ p.ids=Array.isArray(d.ids)?d.ids.slice(0,12):[]; p.sabe=d.v?1:0; p.hid=d.h?1:0; p.fraco=d.f?1:0; }
  if(DAQUI.has(d.t)&&!mesma(p)) return;
  if(d.t==='hi'&&!p.ok){ p.name=String(d.name||'Alguém').slice(0,20); chegouPerfil(p,d); p.eu=typeof d.eu==='string'?d.eu.slice(0,40):''; p.ds=+d.ds||0; setTimeout(()=>people.get(p.id)===p&&confereDuplo(p)); p.vt=d.nv?1:0; if(VT){ const v=+d.vt||0; if(v<VT) toast(p.name+' está com o site antigo. Pede pra atualizar a página.'); else if(v>VT) toast('Saiu uma versão nova do site. Atualize a página quando der.'); } p.wc=d.wc?1:0; p.ok=true; p.state={mic:!!d.mic,cam:p.state.cam}; p.vz=callOk(d.sl); p.vivo=!!d.v; if(share&&shareTo==='tv'&&!p.out?.tela) setTimeout(()=>{ if(share&&shareTo==='tv'&&people.get(p.id)===p&&mesma(p)&&!p.out?.tela) video(p,'tela'); },300); if(mesma(p)) chegaEst(p,d); refresh(); }
  else if(d.t==='est') chegaEst(p,d);
  else if(d.t==='state'){ mudouCall(p,d.sl); p.vivo=!!d.v; p.state={mic:!!d.mic,cam:!!d.cam,sd:!!d.sd}; refresh(); }
  else if(d.t==='tv') gotTv(d.tv);
  else if(d.t==='pc') poePc(+d.id,{on:d.on,by:p.id,rev:d.rev|0});
  else if(d.t==='toca'&&p.name) tocou2(p,String(d.s));
  else if(d.t==='mid'&&p.name) chegaMidia(p,d);
  else if(d.t==='mp') pedacoMidia(p,d);
  else if(d.t==='ping'&&Array.isArray(d.ids)) d.ids.slice(0,MAX).forEach(id=>validId(id)&&dial(id));
  else if(d.t==='quer'&&d.c==='cam') p.querCam=[180,270,360,540,720].includes(d.h)?d.h:270;
  else if(d.t==='quer'){ (p.quer??={})[d.c==='tv'?'tv':d.c|0]=[360,720,1080].includes(d.h)?d.h:1080; regula(); }
  else if(d.t==='perfil'&&p.name){ p.name=String(d.nome||'Alguém').replace(/[\\u0000-\\u001f\\u007f]/g,'').trim().slice(0,20)||'Alguém'; chegouPerfil(p,d); refresh(); } else if(d.t==='fora') mandouSair(d); else if(d.t==='bye') drop(p.id); }
function drop(id,quiet){ const p=people.get(id); if(!p) return; people.delete(id); if(p.ok&&!quiet&&mesma(p)) som('sai'); p.node?.disconnect(); if(!quiet) for(const k of PCS) if(pcs[k]?.on&&pcs[k].by===id) pcs[k]={...pcs[k],on:false}; for(const c of [p.call,p.out?.cam,p.out?.tela,...Object.values(p.pcOut||{}),p.conn]) try{ c?.close(); }catch{} if(tv.mode==='screen'&&tv.by===id&&!quiet) applyTv({mode:'off',rev:tv.rev+1,by:id}); else atualizaPc(); refresh(); }
''')
r('rede'," syncYt(false);",""); corta('rede','let lastPos=','function announce(){'); r('rede',"call:naCall?1:0,sl:myCall","call:1,sl:myCall")
P['rede']='''/* o filtro forte pesa 12 MB: espera a página assentar antes de baixar (até lá vale o leve) */
const calma=()=>wait(4000);
/* arquivos do microfone ficam guardados no aparelho */
if('serviceWorker' in navigator&&isSecureContext) setTimeout(()=>navigator.serviceWorker.register('sw.js').catch(e=>console.warn('guardar no aparelho',e)),2500);
setTimeout(()=>{ for(const u of ['voz/rnnoise_simd.wasm','voz/ruido.js','voz/nivel.js']) fetch(u+'?v='+VER).catch(()=>{}); },1500);
/* som pronto sem pedir microfone; ele só é pedido quando a pessoa entra numa call */
function preparaSom(){ if(out) return; try{ ctx=new AudioContext({sampleRate:48000,latencyHint:touch?'interactive':.025}); }catch{ ctx=new AudioContext(); } ctx.resume().catch(()=>{}); mixOut=ctx.createMediaStreamDestination(); mixOut.channelCount=1; micGain=ctx.createGain(); micGain.gain.value=0; micGain.connect(mixOut); out=mixOut.stream; }
async function openMic(){ try{ const s=await abreMic(); micTrack=s.getAudioTracks()[0]; micOn=true; micTrack.onended=()=>{ micTrack=null; micOn=false; announce(); }; }catch{ micTrack=null; micOn=false; } }
'''+P['rede'].replace('12 vagas com nome fixo: pego a primeira livre. A vaga também é o número do quarto.','12 vagas com nome fixo: pego a primeira livre.')
# ---------------- servidor
r('serv',"Tipo Discord. Cada call é separada: só ouve e vê quem está dentro. A call que tem casa abre a casa em 3D. */","Tipo Discord. Cada call é separada: só ouve e vê quem está dentro. */")
r('serv',"{k:1,casa:true,fala:['companheiro']}","{k:1,fala:['companheiro']}"); r('serv',"e:'',c:'por'}","e:''}"); r('serv',"e:'🔒',c:'noite',dm:true}","e:'🔒',dm:true}")
r('serv',"/* a TV da casa vai pra quem está nela: um de cada vez, e para quando a pessoa muda de casa */","/* a minha tela vai pra quem está na call: um de cada vez, e para quando a pessoa sai */"); r('serv',"const quer=p.av&&(mesma(p)","const quer=p.ok&&(mesma(p)")
r('serv',"if(share){ if(naCall) telaPorPerto(); cuidaTv(); }","if(share){ telaPorPerto(); cuidaTv(); }")
corta('serv','/* ---- o que é de cada casa','/* entrar numa call: só aqui','''/* ---- as telas são de cada call: quem entra recebe o que está passando ---- */
const DAQUI=new Set(['tv','pc','est']), salas={}, pacSala=()=>({tv,pcs});
function chegaEst(p,d){ gotTv(d.tv); if(d.pcs) for(const id of PCS) if(d.pcs[id]&&validId(d.pcs[id].by)) poePc(id,d.pcs[id]); }
function mudaCall(n){ if(n===myCall) return; if(share) stopShare(); if(myCall) salas[myCall]=JSON.parse(JSON.stringify(pacSala())); myCall=n; const e=salas[n]; tv={mode:'off',rev:e?.tv.rev||0}; for(const id of PCS){ if(e?.pcs[id]) pcs[id]={...e.pcs[id],on:false}; else delete pcs[id]; } callT0=Date.now(); document.body.classList.toggle('emvoz',!!n); vendo=foco=null; callSel=''; somDasTelas(); announce(); ajustaEnvio(); telaPorPerto(); telaAcesa(); refresh(); }
function mudouCall(p,n){ const v=callOk(n), era=mesma(p), mudou=p.vz!==v; p.vz=v; if(!mudou) return; const ja=mesma(p); if(p.ok&&era!==ja) som(ja?'entra':'sai'); if(ja) try{ p.conn.send({t:'est',...pacSala()}); }catch{} telaPorPerto(); cuidaTv(); ajustaEnvio(); }
''')
r('serv',"mudaCasa(n); n?verCall():soChat();","mudaCall(n); n?verCall():soChat();"); r('serv'," if(CASA3D&&!naCall) return voltaServidor(); mudaCasa(0);"," mudaCall(0);")
corta('serv','/* a casa em 3D só carrega','/* barulhinho de entrar')
r('serv',"SEM3D&&estreita.matches&&document","estreita.matches&&document"); r('serv',"cel=()=>SEM3D&&estreita.matches","cel=()=>estreita.matches")
r('serv',"const note=t=>{ if(!naCall) toast(t); };","const note=()=>{};")
i=P['serv'].index('  faladores(c){'); j=P['serv'].index("\n",i); P['serv']=P['serv'][:i]+"  async faladores(c){ const L=(await somaMetricas(7)).filter(x=>x.f>30).sort((a,b)=>b.f-a.f).slice(0,10); fala2(c,L.length?'Quem mais falou nos últimos 7 dias:\\n'+L.map((x,i)=>`${i+1}. ${x.n}: ${duraT(x.f)}`).join('\\n'):'Ainda não tenho conta de quem falou.'); },"+P['serv'][j:]
r('serv',"const foto=l=>l.ft||vq(`pessoas/p${l.n||1}.webp`), ic=c=>","const ic=c=>"); r('serv',"n:look.p,mic:micOn","n:perfil?.p||1,mic:micOn"); r('serv',"[...people.values()].filter(p=>p.av).sort","[...people.values()].filter(p=>p.ok).sort"); r('serv',"n:q?.p||p.av.n,","n:q?.p||p.n,"); r('serv',"na:naCall,",""); r('serv',"na:!!p.naCall,","")
r('serv',"else if(g.fila||g.av||(call&&call.casa&&!g.na)) d.append(mk('small','',g.fila?'ligando…':g.av||'na casa'));","else if(g.fila||g.av) d.append(mk('small','',g.fila?'ligando…':g.av));")
P['serv']=re.sub(r"foto\(\{ft:([\w.]+)\.foto,n:\1\.p\}\)",r"foto({ft:\1.foto,nome:\1.nome,n:\1.p})",P['serv'])
r('serv'," $('irCasa').hidden=!c.casa;",""); r('serv'," $('casaBt').hidden=!SEM3D||noMeio||!v.casa;",""); r('serv',"$('casaBt').onclick=()=>vaiCasa(); ","")
r('serv',"foto:perfil.foto,p:look.p}","foto:perfil.foto,p:perfil.p}")
r('serv',"tp.disabled=!!c.casa; ",""); r('serv'," if(voz) d.append(mk('p','dica',c.casa?'Essa call abre a casa em 3D.':'Por enquanto só a Toca da SDB abre a casa em 3D.'));",""); r('serv',"if(!c.casa) d.append(certeza(bt('Apagar canal'","d.append(certeza(bt('Apagar canal'")
r('serv',"PORTAO=[me.x,me.y,me.z,me.yaw]; ",""); r('serv'," sincCasa();",""); r('serv',"if(SEM3D&&touch) try{","if(touch) try{")
i=P['serv'].index("\n  if(CASA3D){ await"); j=P['serv'].index("\n",i+3); P['serv']=P['serv'][:i]+" }"+P['serv'][j:]
r('serv',"q?.foto||vq(`pessoas/p${q?.p||1}.webp`)","foto({ft:q?.foto,nome:q?.nome||m.nome,n:q?.p})")
r('serv',"$('srvCfg').hidden=!(PERMS","$('casa3').hidden=!ehDono(ctUid); $('srvCfg').hidden=!(PERMS")
r('serv',"$('peVoz').querySelector('.vz').onclick","$('casa3').onclick=()=>{ if(ehDono(ctUid)) location.href='casa3d.html'; }; $('peVoz').querySelector('.vz').onclick")
r('serv',"$('count').onclick=()=>poeGente(!genteOn); ","")
# filtro de foto: roda no aparelho de quem manda, antes de sair
r('serv',"let olhaFoto=async()=>'';","""/* ================= FILTRO DE FOTO =================
   Olha a imagem no próprio aparelho, antes de sair. Na dúvida, borra. O que passar, os moderadores apagam. */
let filP=null; const carregaFil=()=>filP??=import('./filtro/foto.js?v=__FILTRO__').catch(e=>{ filP=null; throw e; });
const imgDe=u=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=u; });
async function notaSexual(el){ const m=await carregaFil(), r=await m.olha(el), forte=(r.Porn||0)+(r.Hentai||0); return forte+(r.Sexy||0); }
async function olhaFoto(u){ try{ const i=typeof u==='string'?await imgDe(u):u; if(await Promise.race([notaSexual(i),wait(25000).then(()=>0)])>.45) return 'sexual'; return await olhaResto(i); }catch(e){ console.warn('filtro',e); return ''; } }
/* cigarro, droga e bebida: modelo TinyCLIP, 24 MB, baixado uma vez só. No celular, só no Wi-Fi e em aparelho com memória */
const FRASES={bebida:['a photo of a glass of beer','a photo of a beer bottle or can','a photo of a glass of wine','a photo of a cocktail drink','a photo of a bottle of whisky, vodka or liquor'],droga:['a photo of a cigarette','a photo of a person smoking a cigarette','a photo of a person vaping with an e-cigarette','a photo of a marijuana joint','a photo of cannabis buds or leaves','a photo of illegal drugs, pills and white powder','a pack of cigarettes','a hand holding a lit cigarette with smoke','a woman smoking'],nada:['a photo of a person','a selfie of a face','a photo of a group of friends','a photo of an animal','a photo of a plate of food','a photo of a glass of juice or soda','a photo of a cup of coffee','a photo of a bottle of water','a photo of a living room','a photo of a landscape','a photo of a car','a photo of a computer or phone','a screenshot of a video game','a screenshot of a chat or website','a meme with text','a drawing or cartoon','a photo of a plant or flower','a photo of an object on a table','a photo of a street','a photo of a pen or pencil','a portrait of a man','a portrait of a smiling person','a photo of a man with a beard','an old painting','a photo of a glass of orange juice','a photo of a person with a dog']};
let resP=null; const podeResto=()=>!touch||navigator.connection?.type==='wifi'&&!navigator.connection.saveData&&(navigator.deviceMemory||0)>=4;
const carregaResto=()=>resP??=(async()=>{ const H=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js'); H.env.allowLocalModels=false; const f=await H.pipeline('zero-shot-image-classification','BitesBytesLab/TinyCLIP-ViT-8M-16-Text-3M-YFCC15M-ONNX',{dtype:'uint8',device:'wasm',revision:'68b11a2d5aab8fa18628edb9e51958cbdef0f0c3'}); return {H,f}; })().catch(e=>{ resP=null; throw e; });
async function olhaResto(img){ if(!podeResto()) return ''; return Promise.race([(async()=>{ try{ const {f}=await carregaResto(), dono={}, T=Object.entries(FRASES).flatMap(([k,v])=>v.map(x=>(dono[x]=k,x))), n={bebida:0,droga:0,nada:0}; for(const x of await f(img.src,T,{hypothesis_template:'{}'})) n[dono[x.label]]+=x.score; return n.droga>.4?'droga':n.bebida>.4?'bebida':''; }catch(e){ console.warn('filtro',e); return ''; } })(),wait(30000).then(()=>'')]); }
/* vídeo: olha 5 momentos */
async function olhaVideo(f){ const u=URL.createObjectURL(f), v=document.createElement('video'); v.muted=v.playsInline=true; v.preload='auto'; v.src=u; try{ await new Promise((ok,no)=>{ v.onloadeddata=ok; v.onerror=no; setTimeout(no,8000); }); const D=Number.isFinite(v.duration)?v.duration:1; for(const k of [.08,.3,.5,.7,.92]){ await new Promise(ok=>{ v.onseeked=ok; v.currentTime=D*k; setTimeout(ok,2500); }); if(await notaSexual(v)>.5) return 'sexual'; } }catch(e){ console.warn('filtro',e); } finally{ v.src=''; URL.revokeObjectURL(u); } return ''; }""")
r('serv',"return toast('Não consegui abrir essa foto.'); } const sens=await olhaFoto(v);","return toast('Não consegui abrir essa foto.'); } if(!filP) toast('Conferindo a foto…'); const sens=await olhaFoto(v); if(sens) toast(sens==='sexual'?'A foto foi borrada: parece ter conteúdo +18.':'A foto foi borrada com um aviso de '+SENS[sens].toLowerCase()+'.');")
r('serv',"return toast('Esse vídeo é grande demais. O limite é 25 MB.'); chegaVideo(null","return toast('Esse vídeo é grande demais. O limite é 25 MB.'); toast('Conferindo o vídeo…'); if(await olhaVideo(f)) return toast('Esse vídeo não foi mandado: parece ter conteúdo +18.'); chegaVideo(null")
r('conta',"if(!fotoOk(v)) throw 0; pfFoto=v; pintaPf(); }","if(!fotoOk(v)) throw 0; $('pfMsg').textContent='Conferindo a foto…'; if(await olhaFoto(v)==='sexual') return $('pfMsg').textContent='Essa foto não pode: parece ter conteúdo +18. Escolha outra.'; $('pfMsg').textContent=''; pfFoto=v; pintaPf(); }")
# instalar: além do aviso, um botão que nunca some
r('serv',"$('avNao').onclick=","""/* botão fixo de instalar: usa o do navegador quando ele oferece e, quando não, mostra o caminho */
async function instalar(){ if(instala){ const e=instala; instala=null; e.prompt(); const r=await e.userChoice.catch(()=>null); if(r?.outcome==='accepted') toast('Instalado. O ícone fica na tela inicial.'); else if(r) toast('Sem problema. O botão de instalar continua aqui.'); return pintaAvisos(); }
  const ua=navigator.userAgent, passos=ios?['Abra este site no Safari.','Toque no botão Compartilhar, o quadrado com a seta pra cima.','Role e toque em Adicionar à Tela de Início.','Toque em Adicionar.']:/SamsungBrowser/.test(ua)?['Toque no menu, os três tracinhos embaixo.','Toque em Adicionar página a.','Escolha Tela inicial.']:/Firefox/.test(ua)&&touch?['Toque no menu, os três pontinhos.','Toque em Instalar ou em Adicionar à tela inicial.']:touch?['Toque no menu do Chrome, os três pontinhos no canto de cima.','Toque em Adicionar à tela inicial ou em Instalar app.','Confirme em Instalar.']:/Edg\\//.test(ua)?['Clique nos três pontinhos do Edge, no canto de cima.','Vá em Aplicativos.','Clique em Instalar este site como um aplicativo.']:/Firefox/.test(ua)?['O Firefox no computador não instala sites.','Abra este endereço no Chrome ou no Edge e clique em instalar de novo.']:['Clique nos três pontinhos do Chrome, no canto de cima.','Vá em Transmitir, salvar e compartilhar.','Clique em Instalar página como app.'];
  const ol=document.createElement('ol'); for(const t of passos) ol.append(mk('li','',t)); $('insC').replaceChildren(mk('h2','','Instalar o SDB World'),ol); $('instalaJ').hidden=false; }
$('insX').onclick=()=>$('instalaJ').hidden=true; $('instalaJ').onclick=e=>e.target===$('instalaJ')&&($('instalaJ').hidden=true); for(const b of ['insTopo','insMenu']) $(b).onclick=()=>{ closePops(); instalar(); };
const pintaInstala=()=>{ for(const b of ['insTopo','insMenu']) $(b).hidden=appJa(); const n='Notification' in window?Notification.permission:'x'; $('avMenu').hidden=n==='x'||n==='granted'; }; pintaInstala(); addEventListener('appinstalled',()=>{ instala=null; pintaInstala(); pintaAvisos(); }); $('avMenu').onclick=()=>{ if(Notification.permission==='denied') return toast('Os avisos estão bloqueados neste navegador. Libere no cadeado, ao lado do endereço.'); $('avLiga').click(); };
$('avNao').onclick=""")
r('serv',"function pintaAvisos(){ if(!inCall) return;","function pintaAvisos(){ if(!inCall) return; pintaInstala();")
r('serv',"for(const i of ['ficha','cfg','termos'])","for(const i of ['ficha','cfg','termos','instalaJ'])"); r('serv',"['ver','ficha','cfg','termos','perfil']","['ver','ficha','cfg','termos','perfil','instalaJ']")
# métricas nas configurações
r('serv',"['registro','Histórico',chefe(ctUid)],","['metricas','Métricas',true],['registro','Histórico',chefe(ctUid)],")
r('serv',"  else if(cfgAba==='registro'){","""  else if(cfgAba==='metricas'){ const d=document.createElement('div'), mostra=n=>{ d.replaceChildren(mk('p','dica','Somando…')); somaMetricas(n).then(P=>{ if(cfgAba!=='metricas') return; const t=document.createElement('table'), l=(q,L)=>{ const r=document.createElement('tr'); r.append(...L.map(x=>mk(q,'',x))); t.append(r); }, op=document.createElement('div'); op.className='row'; op.append(bt('7 dias',()=>mostra(7),n===7?'primary':''),bt('30 dias',()=>mostra(30),n===30?'primary':'')); l('th',['Pessoa','Em call','Falando','Mostrando a tela']); for(const p of P) l('td',[p.n,duraT(p.s),duraT(p.f),duraT(p.t)]); const c=document.createElement('div'); c.className='tab'; c.append(t); d.replaceChildren(op,P.length?c:mk('p','dica','Ninguém entrou em call nesse período.')); }).catch(e=>d.replaceChildren(mk('p','dica',erroDe(e)))); }; d.className='cfgP'; C.replaceChildren(d); mostra(7); }
  else if(cfgAba==='registro'){""")
# ---------------- botões
linha('bot','function refresh(){',"function refresh(){ $('mic').className=micOn?'on':'off'; $('mic').textContent=micOn?'Microfone':'Mudo'; $('mic').dataset.l=micOn?'Microfone ligado':'Microfone mudo'; $('ouve').className=surdo?'off':''; $('ouve').dataset.l=surdo?'Voltar a ouvir':'Parar de ouvir'; $('cam').className=cam?'on':''; if(naCall) pintaCall(); }")
r('bot',"{telaBtn:'popTela',tvBtn:'popTv',gestBtn:'popGest',moreBtn:'popMore'}","{telaBtn:'popTela',moreBtn:'popMore'}")
linha('bot',"$('cam').onclick=","$('cam').onclick=async()=>{ if(cam){ cam.getTracks().forEach(t=>t.stop()); cam=null; live().forEach(p=>p.out?.cam?.close()); return announce(); } try{ cam=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:touch||LEVE?640:1280},height:{ideal:touch||LEVE?360:720},frameRate:{ideal:24,max:30}}}); live().forEach(p=>video(p,'cam')); announce(); }catch{ toast('Não consegui abrir a câmera. Veja se ela está liberada.'); } };")
linha('bot','function stopShare(',"function stopShare(tell=true){ if(!share) return; const to=shareTo; desligaTransm(); live().forEach(p=>{ if(p.out?.tela){ p.out.tela.close(); p.out.tela=null; } for(const c of Object.values(p.pcOut||{})) c.close(); p.pcOut={}; }); share.getTracks().forEach(t=>{ t.onended=null; t.stop(); }); soltaSom(); share=null; if(to!=='tv'){ if(tell||pcs[to]?.by===peer.id){ const r=(pcs[to]?.rev||0)+1; pcs[to]={on:false,by:peer.id,rev:r}; send({t:'pc',id:to,on:false,rev:r}); } atualizaPc(); } else if(tell) setTv('off'); shareTo='tv'; refresh(); }")
r('bot',"async function comecaTela(to,pronta){","async function comecaTela(to){"); r('bot',"const s=pronta||await","const s=await"); r('bot',"if(!pronta) await semEco(s);","await semEco(s);"); r('bot',"pronta||modoTela==='jogo'","modoTela==='jogo'"); r('bot',"setTv({mode:'screen'}); }","setTv('screen'); }"); r('bot'," if(!naCall) toast('Sua tela está no computador. Quem estiver no quarto vê.');","")
corta('bot',"$('shareScreen').onclick=","/* fotos e vídeos no chat")
r('bot',"abreMidia(mime,u){ document.exitPointerLock?.(); ","abreMidia(mime,u){ "); 
if 'exitPointerLock' in P['bot']: P['bot']=P['bot'].replace(" if(!p.hidden) document.exitPointerLock?.();","")
P['serv']=P['serv'].replace("document.exitPointerLock?.(); ","")
linha('bot','async function encolhe(f){'); linha('bot',"$('copy').onclick=")
r('bot',"$('leave').onclick=()=>saiCall();","$('leave').onclick=()=>saiCall(); addEventListener('keydown',e=>{ if(!(e.ctrlKey||e.metaKey)||!e.shiftKey||!inCall) return; if(e.code==='KeyM'&&myCall){ e.preventDefault(); $('mic').click(); } if(e.code==='KeyD'&&myCall){ e.preventDefault(); $('ouve').click(); } });")
P['serv']=P['serv'].replace('${touch','${touch')
T='\n'.join([P['cab'],P['cham'],P['call'],P['dup'],P['conta'],P['serv'],P['rede'],P['bot'],"window.__ok=true; if(PEER_OPTIONS.host) window.__sdb={people,F,membros,get S(){return S},get myCall(){return myCall},get peer(){return peer},fiosP,paresP,vaiCall,saiCall,abreFicha,abreCfg,get tv(){return tv},pcs,sonsT,get vendo(){return vendo}};\n"])
open('/home/claude/srv/app.js','w').write(T); print(len(T))
