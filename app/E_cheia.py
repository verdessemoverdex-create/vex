IC=lambda p:"url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E"+p.replace(' ','%20').replace('<','%3C').replace('>','%3E').replace('"','%22').replace('#','%23')+"%3C/svg%3E\")"
def aplica(js,R):
    return R(js,
 # tamanho: com a TV em tela cheia a casa não é refeita; só acerta na volta
 ("function resize(){ renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect","let tamU='', tamPend=false, livre=0, gW=1920;\nfunction resize(){ if(document.body.classList.contains('tvcheia')){ tamPend=true; return; } tamPend=false; const k=[ratio,innerWidth,innerHeight].join(); if(k!==tamU){ tamU=k; renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); } camera.aspect"),
 ("k=Math.min(innerWidth/2560,innerHeight/1440); e.classList.toggle('gg',g); if(g) e.style.transform=`translate(${(innerWidth-2560*k)/2}px,${(innerHeight-1440*k)/2}px) scale(${k})`; }","H=gW*.5625, k=Math.min(innerWidth/gW,innerHeight/H); e.classList.toggle('gg',g); if(g){ e.style.setProperty('--gw',gW+'px'); e.style.setProperty('--gh',H+'px'); e.style.transform=`translate(${(innerWidth-gW*k)/2}px,${(innerHeight-H*k)/2}px) scale(${k})`; } }"),
 ("function front(on){ if(on===isFront()) return; $('tv').classList.toggle('front',on); telaCheia(); $('tvBar').hidden=!on; if(on){ document.exitPointerLock?.();","""function tiraFrente(){ if(!isFront()) return; $('tv').classList.remove('front'); document.body.classList.remove('tvcheia'); $('tvBar').hidden=true; telaCheia(); slow=.022; livre=performance.now()+2000; if(tamPend) resize(); if(inCall&&!naCall) placeTv(); }
function front(on){ if(on===isFront()) return; if(on){ $('tv').classList.add('front'); document.body.classList.add('tvcheia'); telaCheia(); $('tvBar').hidden=false; document.exitPointerLock?.();"""),
 ("} else if(tvFull){ tvFull=false; if(document.fullscreenElement) document.exitFullscreen().catch(()=>{}); } }","} else if(tvFull&&document.fullscreenElement){ /* a TV só sai da frente quando a janela já voltou ao tamanho dela */ tvFull=false; let foi=false; const vai=()=>{ if(foi) return; foi=true; clearTimeout(t); setTimeout(tiraFrente,90); }, t=setTimeout(vai,900); document.addEventListener('fullscreenchange',vai,{once:true}); document.exitFullscreen().catch(vai); } else { tvFull=false; tiraFrente(); } }"),
 # resolução automática: não mexe com a casa parada e entende o limite de 30 quadros em qualquer monitor
 ("if((share||SL)&&now-ultQ<30) return","const dR=now-ultR; ultR=now; if(dR>3) rafT=Math.min(16.8,rafT*1.01,dR); if((share||SL)&&now-ultQ<30) return"),
 ("let ultQ=0, avisaLeve=false;","let ultQ=0, avisaLeve=false, ultR=0, rafT=16.7;"),
 ("raw<.5&&inCall&&!pesado){ slow=slow*.98+raw*.02;","raw<.5&&inCall&&!pesado&&!parado&&now>livre){ slow=slow*.98+(share||SL?.0167+1.6*Math.max(0,raw-Math.ceil(30/rafT-.02)*rafT/1000):raw)*.02;"),
 # a placa de vídeo reiniciou: refaz tudo o que foi desenhado uma vez só
 ("const mapas = {}; await Promise.all(","const mapas = {}, refazLuz=[]; let baseEnv=null; await Promise.all("),
 ("const tm=renderer.toneMapping; renderer.toneMapping=THREE.NoToneMapping; renderer.setRenderTarget(rt); renderer.render(qScene,qCam); renderer.setRenderTarget(null); renderer.toneMapping=tm; c.dispose(); s.dispose(); mapas[n]","const mq=quad.material, faz=()=>{ quad.material=mq; const tm=renderer.toneMapping; renderer.toneMapping=THREE.NoToneMapping; renderer.setRenderTarget(rt); renderer.render(qScene,qCam); renderer.setRenderTarget(null); renderer.toneMapping=tm; c.dispose(); s.dispose(); }; faz(); refazLuz.push(faz); mapas[n]"),
 ("const base=SL?null:pm.fromCubemap(cuboRT.texture).texture;","const base=baseEnv=SL?null:pm.fromCubemap(cuboRT.texture).texture;"),
 ("poeClima('por'); some();","""poeClima('por'); some();
{ const e=renderer.domElement; let t=0; e.addEventListener('webglcontextlost',()=>{ clearTimeout(t); t=setTimeout(()=>toast('A placa de vídeo parou. A voz continua; se a imagem não voltar, atualize a página.'),6000); });
  e.addEventListener('webglcontextrestored',()=>{ clearTimeout(t); setTimeout(()=>{ try{ for(const f of refazLuz) f(); tamU=''; resize(); poeClima(clima); if(!SL){ pm.dispose(); refaz.delete('casa'); reflexo('casa'); const n=pm.fromCubemap(cuboRT.texture).texture; for(const m of new Set([...matCache.values(),...dinMats])) if(m.envMap===baseEnv){ m.envMap=n; m.needsUpdate=true; } baseEnv=n; } some(); slow=.022; livre=performance.now()+4000; }catch(x){ console.warn('placa',x); } },50); }); }"""),
 ("(same?1:muro?.16:.42)*1.1,t,.08)","(same?1:muro?.16:.42)*1.1*forca(p),t,.08)"),
 # mudo: microfone, ouvir e cada pessoa
 ("if(VT){ const v=+d.vt||0;","p.vt=d.nv?1:0; if(VT){ const v=+d.vt||0;"),
 ("conn.send({t:'hi',vt:VT,","conn.send({t:'hi',nv:1,vt:VT,"),
 ("call:naCall?1:0}); refresh(); }","call:naCall?1:0,sd:surdo?1:0}); refresh(); }"),
 ("p.state={mic:!!d.mic,cam:!!d.cam};","p.state={mic:!!d.mic,cam:!!d.cam,sd:!!d.sd};"),
 ("$('mic').onclick=async()=>{","$('mic').onclick=async()=>{ if(surdo){ micAntes=true; return ensurdece(false); }"),
 ("$('tvMic').className=micOn?'':'off';","$('ouve').className=surdo?'off':''; $('ouve').dataset.l=surdo?'Voltar a ouvir':'Parar de ouvir'; $('tvMic').className=micOn?'':'off';"),
 ("const yv=Math.round(v*100);","const yv=Math.round((surdo?0:v)*100);"),
 ("KeyT:()=>$('tvBtn').click(),","KeyT:()=>$('tvBtn').click(),KeyN:()=>$('ouve').click(),"),
 ("q.sm.textContent=l.fila||(l.na?'':'na casa');","q.sm.textContent=l.fila||avisoDe(l)||(l.na?'':'na casa');"),
 # call: escolha de nitidez ou 60 fps
 ("const pops={tvBtn:'popTv',","const pops={telaBtn:'popTela',tvBtn:'popTv',"),
 ("`${q.v.videoWidth} × ${q.v.videoHeight}`:'';","medeTela(q):'';"),
)
def pagina(h,R):
    return R(h,
 ('<button id="mic" data-i data-l="Microfone">Microfone</button>','<button id="mic" data-i data-l="Microfone">Microfone</button><button id="ouve" data-i data-l="Parar de ouvir">Ouvir</button>'),
 ('M microfone,','M microfone, N parar de ouvir,'),
 ('<label>Volume das pessoas<input type="range" id="vozVol"','<div class="field" id="volGente" hidden>Volume de cada um<div id="volLista"></div></div>\n    <label>Volume de todo mundo<input type="range" id="vozVol"'),
 ('<section id="popGest" class="ui pop" hidden>','<section id="popTela" class="ui pop" hidden><div class="field">Quando você mostrar a tela<div class="row"><button type="button" data-tela="nitido">Nitidez, até 1080p</button><button type="button" data-tela="jogo">Jogo, até 60 fps</button></div></div><button type="button" id="telaVai" class="primary">Escolher o que mostrar</button></section>\n  <section id="popGest" class="ui pop" hidden>'),
 ("#tv.front.gg{width:2560px!important;height:1440px!important;box-shadow:0 0 0 3000px #000}","#tv.front.gg{width:var(--gw)!important;height:var(--gh)!important}.tvcheia::before{content:'';position:fixed;inset:0;z-index:19;background:#000}#volLista{display:grid;gap:7px}#volLista>div{display:grid;grid-template-columns:minmax(56px,24%) 1fr 44px auto;gap:9px;align-items:center;font-weight:500;margin:0}#volLista span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#volLista output{text-align:right;font-variant-numeric:tabular-nums;opacity:.8}#volLista button{padding:6px 10px;font-size:13px}#volGente[hidden]{display:none}#ouve{--ic:var(--i-ouve)}#ouve.off{--ic:var(--i-surdo)}"+":root{--i-ouve:"+IC('<path d="M4 15.5v-3a8 8 0 0116 0v3"/><rect x="3.2" y="14" width="4.3" height="6.4" rx="1.8"/><rect x="16.5" y="14" width="4.3" height="6.4" rx="1.8"/>')+";--i-surdo:"+IC('<path d="M4 15.5v-3a8 8 0 0113.2-6.1M20 11.2v4.3"/><rect x="3.2" y="14" width="4.3" height="6.4" rx="1.8"/><path d="M16.5 17.5v1.1a1.8 1.8 0 001.8 1.8h.7M20.8 3.2L3.2 20.8"/>')+"}@media(min-width:861px){.emcall .pop{left:calc(50% + 118px)}}"),
)
