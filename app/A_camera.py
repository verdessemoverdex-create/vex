def aplica(js,R):
    js=js.replace("return requestAnimationFrame(frame); ultQ=now;","return manual||requestAnimationFrame(frame); ultQ=now;",1) if "return requestAnimationFrame(frame); ultQ=now;" in js else 1/0
    return R(js,
 ("function frame(now){","function frame(now,manual){"),
 ("sombraSol(); cine.render(); } requestAnimationFrame(frame); }","sombraSol(); cine.render(); } manual||requestAnimationFrame(frame); }"),
 ("  if(!parado){ camera.updateMatrixWorld(); some();","  if(inCall){ andaCam(); filmaAgora(now); }\n  if(!parado){ camera.updateMatrixWorld(); some();"),
 ("me.first=!third&&!sinuca.jogando;","andaCam(); const cOlha=camOlha(); me.filma=seguraCam()?(cam3.self?2:1):0; me.ar=!me.sit&&!me.swim&&me.y-(floorAt(me.x,me.z,me.y)??me.y)>.1; me.first=!third&&!sinuca.jogando;"),
 ("face:p.face,ar:p.ar,","face:p.face,ar:p.ar,filma:cam3.by===p.id?(cam3.self?2:1):0,"),
 ("vis=frustum.intersectsSphere(ball)&&!(zp[0]==='q'&&!partes[zp].visible)&&!(zp==='baixo'&&!partes.casa.visible);","vis=(frustum.intersectsSphere(ball)&&!(zp[0]==='q'&&!partes[zp].visible)&&!(zp==='baixo'&&!partes.casa.visible))||!!cOlha&&cOlha.intersectsSphere(ball);"),
 ("const g=p.av.g, q=1-Math.exp(-dt*11); if(g.position.distanceToSquared(p.to)>25) g.position.copy(p.to); else g.position.lerp(p.to,q); let a=p.to.yaw-g.rotation.y;","const g=p.av.g, q=1-Math.exp(-dt*26), T=onde(p,now); if(g.position.distanceToSquared(T)>25) g.position.copy(T); else g.position.lerp(T,q); p.pitS=(p.pitS||0)+((T.pitch||0)-(p.pitS||0))*q; let a=T.yaw-g.rotation.y;"),
 ("pitch:p.to.pitch,level:p.level","pitch:p.pitS,level:p.level"),
 ("if(vis&&(far<9||p.wait>(far<20?.045:.09)))","if(vis&&(far<16||p.wait>(far<28?.03:.06)))"),
 ("Object.assign(p.to,{x:a[0],y:a[1],z:a[2],yaw:a[3],pitch:a[4]});","Object.assign(p.to,{x:a[0],y:a[1],z:a[2],yaw:a[3],pitch:a[4]}); guardaPos(p,d.ts);"),
 ("lastPos=k; send({t:'p',a}); }","lastPos=k; send({t:'p',a,ts:Math.round(performance.now())}); }"),
 ("setInterval(sendPos,100);","setInterval(sendPos,66); pintaCam();"),
 ("  if(av.item){ av.g.updateMatrixWorld(true);","  av.arS=(av.arS||0)+((s.ar?1:0)-(av.arS||0))*(1-Math.exp(-dt*(s.ar?13:11))); if(av.arS>.01) pulaPose(av,av.arS,bq); if(s.filma) maoCam(av,s.filma===2);\n  if(av.item){ av.g.updateMatrixWorld(true);"),
 # avisos entre as pessoas
 ("  else if(d.t==='bye') drop(p.id); }","  else if(d.t==='cam3') chegaCam(p,d.c);\n  else if(d.t==='bye') drop(p.id); }"),
 ("tv:tvPacket(),clima:","cam3:camPac(),tv:tvPacket(),clima:"),
 ("note(p.name+' entrou'); gotTv(d.tv);","note(p.name+' entrou'); chegaCam(p,d.cam3); gotTv(d.tv);"),
 ("people.delete(id); if(p.av){ hideCam(p);","people.delete(id); if(!quiet&&(cam3.by===id||cam3.liga===id)){ if(cam3.by===id) Object.assign(cam3,{by:null,self:0,x:p.to.x,z:p.to.z,y:floorAt(p.to.x,p.to.z,p.to.y)??p.to.y,yaw:p.to.yaw,pitch:.3}); if(cam3.liga===id) cam3.liga=null; cam3.rev++; setTimeout(pintaCam); } if(p.av){ hideCam(p);"),
 # pegar com a tecla E, apoiar com C
 ("if(perto(bola.p,1.3)) teste({t:'chuta'}","if(!cam3.by) teste({t:'camera'},cam3.x,cam3.y,cam3.z,1.75,-.25); if(perto(bola.p,1.3)) teste({t:'chuta'}"),
 ("alvo=procura(); $('hint')","alvo=procura(); if(seguraCam()&&!(alvo&&['porta','senta','levanta'].includes(alvo.t))) alvo={t:'apoia'}; $('hint')"),
 ("chuta:()=>'Chutar'};","chuta:()=>'Chutar',camera:()=>'Pegar a câmera',apoia:()=>'Apoiar a câmera'};"),
 ("chuta(){ chute(1); }})[a.t]?.();","chuta(){ chute(1); },camera(){ pegaCam(); },apoia(){ apoiaCam(); }})[a.t]?.();"),
 ("KeyV:()=>$('third').click(),","KeyV:()=>$('third').click(),KeyC:()=>seguraCam()?apoiaCam():Math.hypot(cam3.x-me.x,cam3.z-me.z)<2.1&&Math.abs(cam3.y-me.y)<2?pegaCam():toast('Chegue mais perto da câmera pra pegar.'),KeyX:viraSelfie,"),
 ("if(/^Digit[1-4]$/.test(e.code)) emote(+e.code[5]);","if(/^Digit[1-4]$/.test(e.code)) emote(+e.code[5]); if(/^Digit[06-9]$/.test(e.code)) fazCara({6:1,7:2,8:3,9:4,0:0}[e.code[5]]);"),
 # a visita na TV usa o mesmo caminho da tela
 ("async function comecaTela(to){ if(share) stopShare(); try{ const s=await navigator","async function comecaTela(to,pronta){ if(share) stopShare(); try{ const s=pronta||await navigator"),
 ("share.getVideoTracks()[0].contentHint=modoTela==='jogo'","share.getVideoTracks()[0].contentHint=pronta||modoTela==='jogo'"),
 ("function stopShare(tell=true){ if(!share) return; const to=shareTo;","function stopShare(tell=true){ if(!share) return; const to=shareTo, era=share; if(visita?.share===era) setTimeout(()=>visita?.share===era&&tiraVisita());"),
 ("if(s&&!mine&&s.getAudioTracks().length){ tvSound=ctx.createGain();","if(s&&(!mine||visita?.share===s)&&s.getAudioTracks().length){ tvSound=ctx.createGain();"),
 ("const src=ctx.createMediaStreamSource(s); p.an=ctx.createAnalyser();","const src=ctx.createMediaStreamSource(s); p.src=src; somCamDe(p); p.an=ctx.createAnalyser();"),
 ("function mixAudio(){ if(!ctx) return; const t=ctx.currentTime,","function mixAudio(){ if(!ctx) return; mixCam(ctx.currentTime); const t=ctx.currentTime,"),
)
def pagina(h,R):
    return R(h,
 ('<button id="chuta" class="ui primary" hidden>Chutar</button>','<button id="chuta" class="ui primary" hidden>Chutar</button><button id="pula" class="ui">Pular</button>\n  <div id="visor" class="ui" hidden><canvas id="visorCv" width="384" height="216"></canvas><i id="visRec">AO VIVO</i><div id="visBt"><button id="visApoia" class="primary">Apoiar</button><button id="camSelf">Selfie</button><button id="camMais" aria-label="Aproximar">+</button><button id="camMenos" aria-label="Afastar">−</button></div><div id="visPil" hidden><b id="visPilTxt"></b><button id="visProx">Próximo</button><button id="visTira">Tirar</button></div></div>'),
 ('<section id="popMore" class="ui pop" hidden>','''<section id="popCam" class="ui pop" hidden><div class="topo"><strong>Câmera da casa</strong><button type="button" id="camFecha">Fechar</button></div>
    <div class="row"><button type="button" id="camPega">Pegar a câmera</button><button type="button" id="camSolta" hidden>Apoiar aqui</button><button type="button" id="camGira">Girar</button><button type="button" id="camVai">Ir até ela</button></div>
    <button type="button" id="camLiga" class="primary">Ligar a câmera pra fora</button><p id="camOutro" hidden></p>
    <div id="camFora" hidden><div class="field">Chamar alguém de fora<div id="camLinkTxt"></div><div class="row"><button type="button" id="camCopia" class="primary">Copiar link da visita</button><button type="button" id="camTroca">Trocar link</button></div></div>
    <p id="camVazia">Quem abrir o link entra na fila. A pessoa só vê e ouve a casa depois que você atender.</p><div id="camFila"></div>
    <div id="camVis" hidden><b id="camVisNome"></b><div class="row"><button type="button" id="camProx">Próximo da fila</button><button type="button" id="camTira">Tirar da TV</button></div></div>
    <div class="field">Usar em outro programa<div class="row"><button type="button" id="camJanela">Abrir janela da câmera</button></div></div>
    <p>No OBS, capture essa janela e ligue a câmera virtual. Não deixe a janela minimizada.</p>
    <label id="camSaidaCx">O som da câmera também sai em<select id="camSaida"><option value="">Em lugar nenhum</option></select></label></div></section>
  <section id="popMore" class="ui pop" hidden>'''),
 ('<button id="irMetricas">Métricas</button></div>','<button id="irMetricas">Métricas</button><button id="irCam">Câmera da casa</button></div>'),
 ('<button data-emote="7">Rir</button>','<button data-emote="7">Rir</button><button data-emote="8">Dar de ombros</button></div><div class="field">Emoção do rosto</div><div class="row" id="caras">'),
 ('Enter chat, 1 a 4 gestos.','C pega e apoia a câmera, X vira a câmera, Enter chat, 1 a 5 gestos, 6 feliz, 7 triste, 8 bravo, 9 surpreso, 0 normal.'),
 ('#leitor{position:fixed;','''#visor{right:14px;top:14px;width:min(270px,30vw);background:#0b0d10;border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px #ffffff22,0 14px 38px #0009}#visor canvas{display:block;width:100%}#visRec{position:absolute;left:9px;top:8px;display:none;align-items:center;gap:6px;font:700 11px/1 "Segoe UI",system-ui,sans-serif;letter-spacing:.06em;background:#000a;border-radius:7px;padding:5px 8px}#visRec::before{content:'';width:8px;height:8px;border-radius:50%;background:#ff4b3e}#visor.vivo #visRec{display:flex}#visBt,#visPil{display:flex;gap:5px;padding:7px;align-items:center}#visBt button,#visPil button{padding:7px 9px;font-size:13px;border-radius:9px;flex:1 1 auto;white-space:nowrap}#camMais,#camMenos{flex:0 0 34px!important}#visPil b{flex:1 1 100%;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#visPil{flex-wrap:wrap;border-top:1px solid #ffffff1c}#visPil[hidden],#visBt[hidden]{display:none}
#popCam .topo{display:flex;align-items:center;justify-content:space-between}#camFora{display:grid;gap:11px}#camLinkTxt{font-weight:500;font-size:13px;color:var(--dim);overflow-wrap:anywhere;user-select:text}#camFila{display:grid;gap:6px}#camFila .fila{align-items:center;flex-wrap:nowrap}#camFila span{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}#camFila button{flex:0 0 auto}#camVis{display:grid;gap:8px;background:#ffffff12;border-radius:13px;padding:11px}#popCam select{width:100%;background:#0006;color:inherit;border:1px solid #ffffff24;border-radius:11px;padding:9px 11px;font:inherit}#popCam select option{color:#111}#caras button{font-size:13.5px;padding:8px 11px}
#pula{display:none;right:26px;bottom:78px;width:66px;height:66px;border-radius:50%;padding:0;font-size:13px;background:#17130f99}@media(pointer:coarse){#pula{display:block}#campo{right:112px!important}}
@media(max-height:480px){#visor{width:210px;top:8px;right:8px}#visor:not([hidden])~#myCam{right:228px}#visBt button,#visPil button{padding:6px 7px;font-size:12px}}
#leitor{position:fixed;'''))
