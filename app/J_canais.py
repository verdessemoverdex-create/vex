import re
def corta(js,nome):
    i=js.index('\nfunction '+nome+'(')+1; k=js.index('{',i); d=0; j=k
    # função de uma linha só: acaba na quebra de linha
    j=js.index('\n',i); assert js[i:j].count('{')==js[i:j].count('}'),nome
    return js[:i]+js[j+1:]
def aplica(js,R):
    js=corta(js,'listaCall')
    js=R(js,
 ("inCall=false, naCall=false, myAv=null;","inCall=false, naCall=false, myCall=1, PORTAO=[0,.05,4.8,0], myAv=null;"),
 ("ok=q.naCall||d<(id===15?11:9)&&Math.abs(q.to.y+1.1-s.y)<2;","ok=ponteDe(q)||mesma(q)&&(q.naCall||d<(id===15?11:9)&&Math.abs(q.to.y+1.1-s.y)<2);"),
 ("else if(!ok&&d>13&&q.pcOut[id])","else if(!ok&&(d>13||!mesma(q))&&q.pcOut[id])"),
 ("{__sdb:{get peer()","{__sdb:{mudaCasa,vaiCall,saiCall,vaiCasa,F,membros,get S(){return S},abreFicha,abreCfg,setTv,portas,mudaPorta,get tvAgora(){return tv},get clima(){return clima},get myCall(){return myCall},get peer()"),
 # recados: em que casa estou e o que é desta casa
 ("cam:!!cam,call:naCall?1:0,sd:","cam:!!cam,call:naCall?1:0,sl:myCall,v:share?1:0,sd:"),
 ("mic:micOn,call:naCall?1:0,wc:podeVer,cam3:camPac(),tv:tvPacket(),clima:{c:clima,r:climaRev},portas:portas.map(p=>[p.aberta?1:0,p.rev]),pcs,bola:{p:bola.p.toArray(),v:bola.v.toArray(),s:bola.seq,g:placar},sin:sinuca.pacote(),liv:","mic:micOn,call:naCall?1:0,sl:myCall,v:share?1:0,wc:podeVer,...pacCasa(),liv:"),
 ("p.naCall=!!d.call; note(p.name+' entrou'); chegaCam(p,d.cam3); gotTv(d.tv); if(d.clima&&d.clima.r>climaRev&&CLIMAS[d.clima.c]){ climaRev=d.clima.r|0; poeClima(d.clima.c); } if(Array.isArray(d.portas)) d.portas.slice(0,12).forEach((q,i)=>{ if(Array.isArray(q)&&q[1]>portas[i].rev) mudaPorta(i,q[0],q[1]|0); }); if(d.pcs) for(const id of PCS) if(d.pcs[id]&&validId(d.pcs[id].by)) poePc(id,d.pcs[id]); if(d.bola&&d.bola.s>bola.seq) chegouBola({...d.bola,de:p.id}); if(d.sin&&d.sin.s>sinuca.seq) sinuca.recebe(d.sin); if(d.liv)","p.vz=callOk(d.sl); p.vivo=!!d.v; p.naCall=!!d.call; note(p.name+' entrou'); if(mesma(p)) chegaEst(p,d); if(d.liv)"),
 ("else if(d.t==='state'){","else if(d.t==='est') chegaEst(p,d);\n  else if(d.t==='state'){"),
 ("if(d.t==='p'&&Array.isArray(d.a)){","if(DAQUI.has(d.t)&&!mesma(p)) return; if(d.t==='p'&&Array.isArray(d.a)){"),
 ("p.av.g.position.set(a[0],a[1],a[2]); p.av.g.visible=true;","p.av.g.position.set(a[0],a[1],a[2]); p.av.g.visible=mesma(p);"),
 ("if(p.swim&&p.speed>.3&&","if(p.swim&&mesma(p)&&p.speed>.3&&"),
 ("if(share&&shareTo==='tv'&&people.get(p.id)===p&&!p.out?.tela) video(p,'tela'); },300);","if(share&&shareTo==='tv'&&people.get(p.id)===p&&mesma(p)&&!p.out?.tela) video(p,'tela'); },300);"),
 ("if(to==='tv'){ live().forEach((p,i)=>","tvDesde=Date.now()+4000; if(to==='tv'){ live().filter(mesma).forEach((p,i)=>"),
 ("const q=v.p.quer?.[v.alvo]??1080;","const q=mesma(v.p)?v.p.quer?.[v.alvo]??1080:360;"),
 ("if(q.wc&&(a==='tv'?tv.mode==='screen'&&tv.by===s.id:pcs[a]?.on&&pcs[a].by===s.id))","if(q.wc&&(mesma(s)?a==='tv'?tv.mode==='screen'&&tv.by===s.id:pcs[a]?.on&&pcs[a].by===s.id:sala(s)===sala(q)&&s.somTela[a].getTracks().some(t=>t.readyState==='live')))"),
 # quem está em outra casa não aparece nem atrapalha aqui
 ("for(const p of people.values()){ if(!p.av) continue; const g=p.av.g,","for(const p of people.values()){ if(!p.av) continue; if(!mesma(p)){ p.av.g.visible=false; continue; } const g=p.av.g,"),
 ("for(const p of people.values()) if(p.av&&p.speed>.4&&","for(const p of people.values()) if(p.av&&mesma(p)&&p.speed>.4&&"),
 ("for(const p of people.values()) if(p.av&&p.level>m)","for(const p of people.values()) if(p.av&&mesma(p)&&p.level>m)"),
 ("for(const p of people.values()){ if(!p.placed||p.sit||","for(const p of people.values()){ if(!p.placed||!mesma(p)||p.sit||"),
 ("const taken=s=>[...people.values()].some(p=>p.av&&","const taken=s=>[...people.values()].some(p=>p.av&&mesma(p)&&"),
 ("for(const q of people.values()) if(q.av&&q.av!==av&&","for(const q of people.values()) if(q.av&&mesma(q)&&q.av!==av&&"),
 ("for(const q of people.values()) tenta(q.av);","for(const q of people.values()) if(mesma(q)) tenta(q.av);"),
 ("vis(myAv.tag,false); for(const p of people.values()) if(p.av){","vis(myAv.tag,false); for(const p of people.values()) if(p.av&&mesma(p)){"),
 ("p.cG.gain.setTargetAtTime(g*1.05,t,.08);","p.cG.gain.setTargetAtTime(mesma(p)?g*1.05:0,t,.08);"),
 ("$('count').textContent=`${1+[...people.values()].filter(p=>p.av).length} de ${MAX}`;","$('count').textContent=`${callDe(myCall).n}: ${1+[...people.values()].filter(p=>p.av&&mesma(p)).length}`;"),
 # tempo e placar guardados são os da primeira casa
 ("else if(k==='clima'){ if(v&&v!==clima) poeClima(v); } else if(k==='placar'){ if(v&&(","else if(k==='clima'){ if(myCall===1&&v&&v!==clima) poeClima(v); } else if(k==='placar'){ if(myCall===1&&v&&("),
 ("const poe=(k,v)=>{ const c=certo(k,v); if(c===undefined) return false;","const poe=(k,v)=>{ const c=certo(k,v); if(c===undefined||(myCall>1&&(k==='clima'||k==='placar'))) return false;"),
 # só ouve e vê quem está na mesma call
 ("function showCam(p){ if(p.av&&p.camS&&p.state.cam)","function showCam(p){ if(p.av&&p.camS&&p.state.cam&&mesma(p))"),
 ("p.state.cam?showCam(p):hideCam(p); refresh(); }","p.state.cam&&mesma(p)?showCam(p):hideCam(p); refresh(); }"),
 ("[...people.values()].filter(p=>p.av).sort((a,b)=>slotOf(a.id)-slotOf(b.id))) L.push({k:p.id,nome:p.name","[...people.values()].filter(p=>p.av&&mesma(p)).sort((a,b)=>slotOf(a.id)-slotOf(b.id))) L.push({k:p.id,nome:p.name"),
 ("for(const [id,T] of naFila()) L.push(","if(0) for(const [id,T] of naFila()) L.push("),
 # entrar e sair
 ("if(!!d.call!==!!p.naCall){ p.naCall=!!d.call; if(p.name&&!naCall) toast(p.naCall?p.name+' foi pra call: ouve e fala com todo mundo.':p.name+' voltou pra casa.'); if(p.naCall) telaPorPerto(); }","mudouCall(p,d.call,d.sl); p.vivo=!!d.v;"),
 ("closePops(); naCall=false; vendo=foco=null;","closePops(); naCall=false; vendo=foco=null; saiDaCall();"),
 ("$('callGrade').replaceChildren(); announce(); prev=performance.now(); }","$('callGrade').replaceChildren(); announce(); prev=performance.now(); }"),
 ("if(e.code==='Escape'&&(vendo||foco)){","if(e.code==='Escape'&&noMeio) return toggleChat(false); if(e.code==='Escape'&&(vendo||foco)){"),
 # mensagens: o banco cuida de tudo
 ("  else if(d.t==='chat'&&p.name) chat(p.name,String(d.text).slice(0,400));\n","  else if(d.t==='toca'&&p.name) tocou2(p,String(d.s));\n"),
 ("send({t:'chat',text:t}); chat(myName,t); guardaChat(t);","escreve(t);"),
 ("const note=t=>line(mk('div','sys',t)); ",""),
 ("setTimeout(puxaNuvem,600); ",""),
 ("mostraMidia(p.name,q.m,new Blob(q.l,{type:q.m}));","chegaVideo(p,q.c,q.m,new Blob(q.l,{type:q.m}));"),
 ("!(FOTO.test(d.m)||VID.test(d.m))","!VID.test(d.m)"),
 # só ouve quem está junto e não foi mutado
 ("*1.1*forca(p),t,.08)","*1.1*forca(p)*(mesma(p)&&!fichaP(p)?.mudo?1:0),t,.08)"),
 ("$('mic').onclick=async()=>{","$('mic').onclick=async()=>{ if(F.get(ctUid)?.mudo) return toast('Um moderador mutou seu microfone.');"),
 ("$('ouve').onclick=()=>ensurdece(!surdo);","$('ouve').onclick=()=>F.get(ctUid)?.surdo?toast('Um moderador tirou seu áudio.'):ensurdece(!surdo);"),
 ("announce(); telaPorPerto(); pintaCall(); if(!store.get('sdb-call')){ store.set('sdb-call','1'); toast('Na call você ouve todo mundo e todo mundo te ouve, mesmo longe.'); }","announce(); telaPorPerto(); entreiNaCall(); pintaCall();"),
 # botões
 ("$('callBtn').onclick=()=>naCall?fechaCall():abreCall();","$('callBtn').onclick=()=>naCall?callDe(myCall).casa?fechaCall():0:abreCall(); $('irCasa').onclick=()=>vaiCasa(); $('sairCall').onclick=()=>saiCall(); $('peCfg').onclick=()=>$('moreBtn').click();"),
 ("$('callCasa').onclick=fechaCall;",""),
 ("$('leave').onclick=async()=>{ inCall=false; send({t:'bye'}); await wait(200); peer.destroy(); location.reload(); };","$('leave').onclick=()=>saiCall();"),
 # entra direto no servidor, sem microfone e sem casa
 ("if(entraCall) abreCall();","aoEntrar();"),
 ("if(!micTrack) toast('Entrou sem microfone. Você consegue ouvir e escrever.'); else toast(touch?'Arraste na esquerda pra andar e na direita pra olhar.':'Clique na tela pra olhar em volta. WASD anda.');",""),
 ("async function setupAudio(){","function preparaSom(){ if(out) return; try{ ctx=new AudioContext({sampleRate:48000,latencyHint:touch?'interactive':.025}); }catch{ ctx=new AudioContext(); } ctx.resume().catch(()=>{}); mixOut=ctx.createMediaStreamDestination(); mixOut.channelCount=1; micGain=ctx.createGain(); micGain.gain.value=0; micGain.connect(mixOut); out=mixOut.stream; }\nasync function setupAudio(){"),
 ("const GQ=","const CASA3D=(()=>{ try{ const v=sessionStorage.getItem('sdb-casa'); sessionStorage.removeItem('sdb-casa'); return +v||0; }catch{ return 0; } })(), SEM3D=!CASA3D; if(SEM3D) document.documentElement.classList.add('s3');\nconst GQ="),
 ("SL=GQ==='2'; if(SL)","LEVE3=GQ==='2', SL=SEM3D||LEVE3; if(SL)"),
 ("const moves=loader.loadAsync('pessoas/movimentos.glb')","const moves=SEM3D?new Promise(()=>{}):loader.loadAsync('pessoas/movimentos.glb')"),
 ("loader.loadAsync('pessoas/orelha.glb').then(","(SEM3D?new Promise(()=>{}):loader.loadAsync('pessoas/orelha.glb')).then("),
 # sem casa, o motor 3D nem liga: o servidor fica leve em qualquer celular
 ("const renderer = new THREE.WebGLRenderer(","const semMotor=()=>{ const z=()=>{}; return new Proxy({domElement:$('view'),capabilities:{isWebGL2:false,getMaxAnisotropy:()=>1},extensions:{has:()=>false},getContext:()=>({}),getPixelRatio:()=>1,getSize:v=>v,getDrawingBufferSize:v=>v,getClearAlpha:()=>0,compileAsync:async()=>{},shadowMap:{},info:{render:{}},toneMapping:0,toneMappingExposure:1},{get:(o,k)=>k in o?o[k]:z}); };\nconst renderer = SEM3D?semMotor():new THREE.WebGLRenderer("),
 ("const telaMax=()=>SL&&touch?720:1080;","const telaMax=()=>LEVE3&&touch?720:1080;"),
 ("{ if(SL&&touch) h=Math.min(h,720);","{ if(LEVE3&&touch) h=Math.min(h,720);"),
 ("pode=(!SL||!!store.get('sdb-filtro'))","pode=(!LEVE3||!!store.get('sdb-filtro'))"),
 ("video:{width:{ideal:touch||SL?640:1280},height:{ideal:touch||SL?360:720}","video:{width:{ideal:touch||LEVE3?640:1280},height:{ideal:touch||LEVE3?360:720}"),
 ("function frame(now,manual){","function frame(now,manual){ if(SEM3D){ if(now-ultQ>66){ ultQ=prev=now; if(inCall) try{ micLevel(); mixAudio(); }catch(e){ console.warn(e); } } return manual||requestAnimationFrame(frame); }"),
 # conversa por canal
 ("const line=n=>{ $('log').append(n); while($('log').children.length>200){ const v=$('log').firstChild; if(v.dataset?.u) URL.revokeObjectURL(v.dataset.u); v.remove(); } $('log').scrollTop=1e9; }, mk=","const mk="),
 ("function chat(n,t){ const d=document.createElement('div'); d.append(mk('b','',n),' '+t,mk('small','hr',horaDe(Date.now()))); line(d); if($('chat').hidden) toast(n+': '+t.slice(0,80)); }",""),
 ("function toggleChat(s){ $('chat').hidden=!s; $('chatBtn').className=s?'on':''; } function openChat(){ document.exitPointerLock?.(); toggleChat(true); $('msg').focus(); }",""),
 ("fila=fila.then(()=>mandaMidia(f))","{ const cn=canalAt; fila=fila.then(()=>mandaMidia(f,cn))"),
 ("catch(e=>console.warn('midia',e)); };","catch(e=>console.warn('midia',e)); } };"),
 ("p.mid.set(d.id,{m:d.m,s:d.s,n:0,l:[]});","p.mid.set(d.id,{m:d.m,s:d.s,n:0,l:[],c:canalOk(d.c)});"),
    )
    # o envio antigo, direto entre as pessoas, sai: agora foto vai pro banco e o resto está em J_canais.js
    for ini,fim in (('async function mandaMidia(f','function chegaMidia('),('function mostraMidia(','async function encolhe(')):
        assert js.count(ini)==1 and js.count(fim)==1,(ini,js.count(ini),js.count(fim)); i=js.index(ini); k=js.index(fim); assert i<k; js=js[:i]+js[k:]
    assert js.count('/*__CANAIS__*/')==1
    return js.replace('/*__CANAIS__*/',open('J_canais.js').read())
LOGO=''
def pagina(h,R,IC):
    esc='(min-width:861px) and (min-height:481px)'; est='(max-width:860px),(max-height:480px)'; lar='(min-width:1080px) and (min-height:481px)'
    h=R(h,
 ('<section id="call" hidden><aside id="callLado"><strong>SDB World</strong><div class="cab"><span>Call</span><span id="callN"></span></div><div id="callLista"></div><div id="callPe"><b>Voz conectada</b><span id="callTempo">0:00</span><button type="button" id="callCopia">Copiar link</button><button type="button" id="callCasa">Voltar pra casa</button></div></aside><div id="callGrade"></div></section>',
  '''<section id="call" hidden><header id="callTopo"><button type="button" id="ladoBt" aria-label="Bate-papos e calls"></button><b id="topoNome"></b><small id="topoInfo"></small><button type="button" id="ligaBt" aria-label="Ligar" title="Ligar" hidden></button><button type="button" id="casaBt" class="primary" hidden>Entrar na casa</button><button type="button" id="genteBt" aria-label="Lista de pessoas" aria-pressed="false"></button></header><div id="callGrade"></div></section>
  <div id="veu"></div>
  <aside id="callLado" aria-label="Bate-papos e calls"><div class="tit">'''+LOGO+'''<small id="callN" hidden></small><button type="button" class="bi" id="callCopia" title="Copiar o link do servidor" aria-label="Copiar o link do servidor"></button><button type="button" class="bi eng" id="srvCfg" title="Configurações do servidor" aria-label="Configurações do servidor"></button></div><div class="abaE"><button type="button" data-aba="srv">Servidor</button><button type="button" data-aba="dm">Conversas<em id="abaN" hidden></em></button></div><div id="callLista"></div><div id="callPe"><div id="peVoz" hidden><div class="vz"><b>Voz conectada</b><small id="peCall"></small></div><span id="callTempo">0:00</span><div class="bts"><button type="button" id="irCasa" title="Entrar na casa em 3D" hidden>Entrar na casa</button><button type="button" id="sairCall" title="Sair da call">Sair da call</button></div></div><div class="eu2"><button type="button" id="peEu"><img id="peFoto" alt=""><span><b id="peNome"></b><small id="peUser"></small></span></button><button type="button" class="bi" id="peCfg" title="Som, microfone e conta" aria-label="Som, microfone e conta"></button></div></div><nav id="abasCel" aria-label="Telas"><button type="button" data-cel="srv">Servidor</button><button type="button" data-cel="dm">Conversas<em id="abaC" hidden></em></button><button type="button" data-cel="voce">Você</button></nav></aside>
  <aside id="membros" aria-label="Pessoas"><div class="tit"><strong>Pessoas</strong><button type="button" id="genteX" aria-label="Fechar"></button></div><div id="membrosL"></div></aside>'''),
 ('<strong id="count"></strong>','<button type="button" id="count" title="Ver a lista de pessoas"></button>'),
 ('<aside id="chat" class="ui" hidden><div id="log" aria-live="polite"></div>','<aside id="chat" class="ui" hidden><div id="chatAbas" role="group" aria-label="Bate-papos"></div><div id="log" aria-live="polite"></div><p id="vazio" hidden></p>'),
 ('id="msg" maxlength="400"','id="msg" maxlength="1000"'),
 ('@media(min-width:861px){.emcall #bar{left:calc(50% + 118px)}.emcall #chat{','@media'+esc+'{.emcall #bar{left:calc(50% + 118px)}.emcall #chat{'),
 ('@media(max-width:860px){#callLado{display:none}#callGrade{margin:10px 10px 70px}}','@media'+est+'{#callGrade{margin:54px 10px 70px}}'),
 ('@media(max-height:480px){#callGrade{margin:8px 8px 66px}','@media(max-height:480px){#callGrade{margin:44px 8px 62px}'),
 ('@media(min-width:861px){.emcall .pop{left:calc(50% + 118px)}}','@media'+esc+'{.emcall .pop{left:calc(50% + 118px)}}'),
    )
    css=''':root{--i-som:'''+IC('<path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5zM15.5 9a4.2 4.2 0 010 6M18.2 6.4a8 8 0 010 11.2"/>')+''';--i-menu:'''+IC('<path d="M4 6.5h16M4 12h16M4 17.5h16"/>')+''';--i-elo:'''+IC('<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.700l1-1"/>')+''';--i-lar:'''+IC('<path d="M4 11.500L12 4.500l8 7M6.500 9.800V19.500h11V9.800M10 19.500v-5h4v5"/>')+''';--i-x:'''+IC('<path d="M6 6l12 12M18 6L6 18"/>')+'''}
#top #count{font-weight:700;color:inherit;cursor:pointer;padding:0 8px;height:32px;margin-left:-6px}#top #count::before{content:'';width:17px;height:17px;background:var(--accent);-webkit-mask:var(--i-gente) center/contain no-repeat;mask:var(--i-gente) center/contain no-repeat}
#callLado,#membros{position:fixed;top:0;bottom:0;z-index:11;width:240px;background:#19171a;display:none;flex-direction:column;min-width:0;color:var(--text);padding:0;gap:0}#callLado{left:0;border-right:1px solid #ffffff12}#membros{right:0;width:236px;border-left:1px solid #ffffff12}.emcall #callLado,.gente #membros{display:flex}
.tit{display:flex;align-items:center;gap:8px;height:48px;flex:none;padding:0 14px;border-bottom:1px solid #ffffff12}.tit strong{flex:1;font-size:16.5px}.tit small{color:var(--dim);font-size:12.5px}
#callLista{flex:1;overflow:auto;padding:4px 8px 10px;display:block;scrollbar-width:thin;scrollbar-color:#ffffff30 transparent}#callLista .cab,#membrosL .cab{display:flex;justify-content:space-between;color:var(--dim);font-size:13px;font-weight:600;padding:14px 8px 5px}
.cn{display:flex;align-items:center;gap:8px;width:100%;height:32px;padding:0 8px;margin:1px 0;border-radius:9px;background:none;color:#b9aea4;font-size:14.5px;font-weight:500;text-align:left}.cn:hover{background:#ffffff12;filter:none;color:var(--text)}.cn.at{background:#ffffff1f;color:#fff}.cn.nv{color:#fff;font-weight:700}.cn.minha{color:#fff}.cn .ic{width:17px;flex:none;text-align:center;opacity:.65;font-weight:600}.cn .som{height:17px;background:currentColor;-webkit-mask:var(--i-som) center/contain no-repeat;mask:var(--i-som) center/contain no-repeat}.cn.minha .som{background:#46d17f;opacity:1}.cn .tx{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cn small{color:var(--dim);font-size:12.5px}
.cn em,#chatAbas em{font:700 11.5px/18px "Segoe UI",system-ui,sans-serif;min-width:18px;padding:0 5px;border-radius:9px;background:#ffffff2e;color:#fff;text-align:center;letter-spacing:0}.cn em.mim,#chatAbas em.mim{background:#e5443a}
#callLista .pp{cursor:pointer;margin-left:20px;padding:3px 8px}#callLista .pp:hover{background:#ffffff0f}#callLista .pp img{width:25px;height:25px}#callLista .pp span{font-size:14px;font-weight:500}#callLista .pp.fila{opacity:.55;cursor:default}#callLista .pp i{width:15px;height:15px}#callLista .pp i.sd{-webkit-mask-image:var(--i-surdo);mask-image:var(--i-surdo)}
#callPe{flex:none;display:grid;grid-template-columns:1fr auto auto;gap:6px 8px;align-items:center;border-top:1px solid #ffffff14;padding:10px 10px max(10px,env(safe-area-inset-bottom));background:#141215}#callPe .vz{min-width:0;display:grid}#callPe .vz small{color:var(--dim);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#callPe .bts{display:flex;gap:4px}#callPe .bts button{grid-column:auto;position:relative;width:34px;height:34px;padding:0;font-size:0;border-radius:10px;background:#ffffff14}#callPe .bts button:hover{background:#ffffff26;filter:none}#callPe .bts button::before{content:'';position:absolute;inset:8px;background:currentColor;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat}#callCopia{--ic:var(--i-elo)}#callPe #peEu{grid-column:1/-1;display:flex;align-items:center;gap:9px;background:none;padding:5px 6px;text-align:left;border-radius:10px;opacity:1}#callPe #peEu:not(:disabled):hover{background:#ffffff12}#peEu img{width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:50% 18%}#callPe #peEu span{display:grid;min-width:0;line-height:1.25;color:var(--text)}#callPe #peEu b{color:var(--text);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#peEu small{color:var(--dim);font-size:12px;font-weight:400}
#membrosL{flex:1;overflow:auto;padding:2px 8px 14px;scrollbar-width:thin;scrollbar-color:#ffffff30 transparent}.gn{display:flex;align-items:center;gap:10px;width:100%;padding:6px 8px;border-radius:10px;background:none;text-align:left;color:var(--text);font-weight:400}button.gn:hover{background:#ffffff12;filter:none}.gn .ft{position:relative;flex:none;width:34px;height:34px}.gn .ft img{width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:50% 18%;display:block}.gn .ft i{position:absolute;right:-2px;bottom:-2px;width:11px;height:11px;border-radius:50%;background:#46d17f;border:2.5px solid #19171a}.gn.off .ft i{background:#19171a;box-shadow:inset 0 0 0 2.5px #8d857d}.gn.off{opacity:.5}.gn .tx{flex:1;min-width:0;display:grid;line-height:1.28}.gn b,.gn small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gn b{font-size:14.5px;font-weight:600}.gn small{font-size:12.5px;color:var(--dim)}.gn small.voz{color:#46d17f}.gn em{font:700 10px/1 "Segoe UI",system-ui,sans-serif;background:#e5443a;color:#fff;border-radius:6px;padding:4px 5px}.dica{color:var(--dim);font-size:13px;line-height:1.45;padding:12px 8px;margin:0}
#callTopo{position:absolute;left:240px;right:0;top:0;height:48px;display:flex;align-items:center;gap:10px;padding:0 10px 0 16px;border-bottom:1px solid #ffffff12;z-index:1}#callTopo b{font-size:15.5px;white-space:nowrap}#callTopo small{flex:1;min-width:0;color:var(--dim);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#callTopo button,#genteX{position:relative;width:36px;height:36px;padding:0;border-radius:10px;background:none;color:var(--text);flex:none}#callTopo button::before,#genteX::before{content:'';position:absolute;inset:8px;background:currentColor;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat}#callTopo button:hover,#genteX:hover{background:#ffffff1a;filter:none}#genteBt{--ic:var(--i-gente)}#genteBt[aria-pressed=true]{background:#ffffff1f}#ladoBt{--ic:var(--i-menu);display:none}#genteX{--ic:var(--i-x)}.emcall #genteX{display:none}
#callGrade{margin:62px 16px 82px 256px}#veu{display:none}
.tem::after{content:'';position:absolute;right:5px;top:5px;width:9px;height:9px;border-radius:50%;background:#ffb454;box-shadow:0 0 0 2px #19171a}#chatBtn span{position:absolute;right:-2px;top:-3px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;font:700 11px/17px "Segoe UI",system-ui,sans-serif;background:#ffb454;color:#2a1700;text-align:center;box-shadow:0 0 0 2px #17130f;pointer-events:none}#chatBtn span.mim{background:#e5443a;color:#fff}#chatBtn span[hidden],#chatBtn.on span{display:none}
#chatAbas{display:flex;gap:4px;padding:8px 8px 0;overflow-x:auto;flex:none;scrollbar-width:none}#chatAbas::-webkit-scrollbar{display:none}#chatAbas button{flex:none;display:flex;gap:6px;align-items:center;padding:6px 10px;font-size:13px;font-weight:600;border-radius:9px;background:none;color:var(--dim)}#chatAbas button.at{background:#ffffff1f;color:#fff}
#vazio{flex:none;margin:0;padding:0 16px 14px;color:var(--dim);font-size:14px}#log{gap:0}#log>[hidden]{display:none!important}.ms{display:grid;grid-template-columns:32px minmax(0,1fr);gap:0 10px;padding:1px 12px;margin:10px -12px 0;border-radius:4px}.ms.jt{margin-top:0}.ms .mf{grid-row:1/3;width:32px;height:32px;border-radius:50%;object-fit:cover;object-position:50% 18%;margin-top:2px;background:#333}.mh{display:flex;align-items:baseline;min-width:0}.mh b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ms .mt{grid-column:2;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}.ms .mt a{color:#8ec5ff}.ms:hover{background:#ffffff0a}.ms.mim{background:#ffb4541c;box-shadow:inset 3px 0 #ffb454}.mn{background:#ffffff1a;border-radius:5px;padding:0 4px;font-weight:600}.mn.eu{background:#ffb45440;color:#ffe0b0}.dia{display:flex;align-items:center;gap:10px;color:var(--dim);font-size:12.5px;font-weight:600;margin:16px 0 4px}.dia::before,.dia::after{content:'';flex:1;height:1px;background:#ffffff1c}#log .sys{margin-top:8px;font-size:13.5px}
@media'''+esc+'''{.emcall.meio #chat{left:240px;right:0;top:48px;bottom:0;width:auto;border:0;background:#0f0e10;padding-bottom:78px}.meio #chatAbas{display:none}.meio #log{padding:8px 22px 14px}.meio .ms{grid-template-columns:40px minmax(0,1fr);gap:0 14px;margin-inline:-22px;padding-inline:22px}.meio .ms .mf{width:40px;height:40px}.meio #chat form{padding:0 18px}.meio #vazio{padding-inline:22px}.meio #callGrade{visibility:hidden}.emcall.meio:has(#chat:not([hidden])) #callGrade{margin-right:16px}.emcall.meio:has(#chat:not([hidden])) #bar{left:calc(50% + 120px)}.emcall:not(.meio):has(#chat:not([hidden])) #membros{display:none}.emcall:not(.meio):has(#chat:not([hidden])) #callTopo{right:310px}}
@media'''+lar+'''{.emcall.gente #callGrade,.emcall.gente.meio:has(#chat:not([hidden])) #callGrade{margin-right:252px}.emcall.gente #callTopo,.emcall.gente.meio #chat{right:236px}.emcall.gente #bar,.emcall.gente .pop,.emcall.gente.meio:has(#chat:not([hidden])) #bar{left:calc(50% + 2px)}.emcall.gente:not(.meio):has(#chat:not([hidden])) #callGrade{margin-right:326px}}
@media'''+est+'''{#callTopo{left:0;padding:0 6px}#ladoBt{display:block}#callLado{width:min(290px,84vw);transform:translateX(-102%);transition:transform .2s;border:0}.ladoE #callLado{transform:none}#membros{width:min(280px,82vw)}.emcall #genteX{display:block}.ladoE.emcall #veu,.gente #veu{display:block;position:fixed;inset:0;z-index:10;background:#0009}.emcall #chat{left:0;right:0;top:48px;bottom:0;width:auto;height:auto;border:0;border-radius:0;background:#0f0e10;box-shadow:none;padding-bottom:calc(max(10px,env(safe-area-inset-bottom)) + 58px)}.meio #callGrade{visibility:hidden}#callGrade{margin-left:10px}}
@media(max-height:480px){#callTopo{height:38px}#callTopo button{height:32px}.tit{height:40px}.emcall #chat{top:38px;padding-bottom:58px}#callPe{gap:5px;padding:6px 10px}#callLista .cab{padding-top:8px}#callPe #peEu{padding:2px 6px}#peEu img{width:26px;height:26px}#callPe #peUser{display:none}}
@media(max-width:1079px) and (min-width:861px){.gente #veu{display:block;position:fixed;inset:0;z-index:10;background:#0009}.emcall #genteX{display:block}}
'''
    css=css.replace('84vw','calc(var(--W)*.84)').replace('82vw','calc(var(--W)*.82)')
    i=h.rindex('</style>'); return h[:i]+css+h[i:]
