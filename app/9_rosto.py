def aplica(js,R):
    a=js.index("  /* boca com a voz e piscada */"); b=js.index("  if(av.cam){ av.face.visible=!s.first;")
    js=js[:a]+"  postura(av,s,t); rosto(av,dt,t,s,em);\n"+js[b:]
    return R(js,
 ("o.material=vivo(o.material.clone(),av.sh,o.material.name==='head');","{ const n=o.material.name; o.material=pele(o.material.clone(),av.sh,n); if(n==='opacity') bordaSuave(o.material); }"),
 ("if(mt.name==='head'||mt.name==='body') mt.side=THREE.FrontSide;","if(mt.name!=='opacity') mt.side=THREE.FrontSide;"),
 ("if(touch) for(const k of['map'","if(touch||bodies.size>6) for(const k of['map'"),
 ("'alongar'], TOP_ACTS=[...LEG_ACTS,","'alongar','tristeP','bravoP','medoP','rosto','bocejo'], TOP_ACTS=[...LEG_ACTS,'ombros','falarT','falarE','sentar2','sentar3','sentarPensa',"),
 ("IDLE={parado2:9,olhar2:3.4,pensar:4.3,alongar:6};","IDLE={parado2:9,olhar2:3.4,pensar:4.3,alongar:6,rosto:3.2,bocejo:3.6}, SENTADO=[null,'sentar2',null,'sentar3','sentar2','sentarPensa'];"),
 ("7:'rir'}, mA=","7:'rir',8:'ombros'}, mA="),
 ("const o=['parado2','olhar2','pensar','parado2','olhar2','alongar','parado2'][Math.random()*7|0];","const o=s.face===9&&Math.random()<.5?'bocejo':['parado2','olhar2','pensar','parado2','olhar2','alongar','parado2','rosto'][Math.random()*8|0];"),
 ("if(av.idle) leg=av.idle; } else av.idle=null;","if(av.idle) leg=av.idle; } else av.idle=null; if((leg==='parado'||leg===av.idle&&leg!=='bocejo')&&!s.first&&!em&&!s.item){ const q=EMO[s.face|0]?.leg; if(q) leg=q; }"),
 ("if(fala&&(leg==='parado'||(leg==='sentar'&&!livro))){ if(!(av.talk>t)||t>av.falaT){ av.fala=FALAS[Math.random()*3|0];","if(fala&&(leg==='parado'||leg[leg.length-1]==='P'||(leg==='sentar'&&!livro))){ if(!(av.talk>t)||t>av.falaT){ const q=EMO[s.face|0]?.fala; av.fala=q&&Math.random()<.75?q:s.level>.75&&Math.random()<.5?'falarE':FALAS[Math.random()*3|0];"),
 ("if(top===leg&&(leg==='parado'||leg==='sentar')&&av.talk>t&&!livro) top=av.fala||'falar';","if(top===leg&&(leg==='parado'||leg[leg.length-1]==='P'||leg==='sentar')&&av.talk>t&&!livro) top=av.fala||'falar'; else if(top==='sentar'&&!livro&&!s.first){ if(t>(av.seT||0)){ av.seT=t+6+Math.random()*9; av.se=SENTADO[Math.random()*6|0]; } if(av.se) top=av.se; }"),
 # passagens mais macias entre os movimentos
 ("const k=1-Math.exp(-dt*(leg==='andar'?9:7));","const k=1-Math.exp(-dt*(leg==='andar'?8:4.6));"),
 ("sp=nad?0:s.speed||0, A=av.act","sp=av.vs=nad?0:(av.vs||0)+((s.speed||0)-(av.vs||0))*(1-Math.exp(-dt*(s.first?14:9))), A=av.act"),
 ("src.connect(p.an);","src.connect(p.an); p.anB=ctx.createAnalyser(); p.anB.fftSize=1024; src.connect(p.anB);"),
 ("micGain.connect(micAn); }","micGain.connect(micAn); me.an=ctx.createAnalyser(); me.an.fftSize=1024; micGain.connect(me.an); }"),
 ("item:p.item,swim:p.swim});","item:p.item,swim:p.swim,face:p.face,ar:p.ar,an:far<11?p.anB:null});"),
 ("me.hold,me.swim?1:0], k=a.join()","me.hold,me.swim?1:0,me.face|0,me.ar?1:0], k=a.join()"),
 ("p.swim=!!a[10];","p.swim=!!a[10]; p.face=clamp(a[11]|0,0,EMO.length-1); p.ar=!!a[12];"),
)
