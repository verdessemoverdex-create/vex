def aplica(js,R):
    return R(js,
 # ---- celular que dormiu não derruba a call
 ("function tick(){ send({t:'ping',ids:live().map(p=>p.id)});","let ultTick=Date.now(); function tick(){ const vao=Date.now()-ultTick; ultTick=Date.now(); /* o aparelho dormiu (tela apagada, outro app): o silêncio foi meu, não da galera */ if(vao>11000) for(const p of people.values()){ p.seen=Date.now(); if(!p.open) p.born=Math.max(p.born,Date.now()-12000); } send({t:'ping',ids:diretos().map(p=>p.id),v:1,f:touch?1:0,h:document.hidden?1:0});"),
 ("if(p.open?Date.now()-p.seen>30000:Date.now()-p.born>25000){","if(p.open?Date.now()-p.seen>(p.conn.peerConnection?.connectionState==='connected'?150000:30000):Date.now()-p.born>25000){"),
 ("if(p.open&&p.dialed&&Date.now()-p.callAt>12000&&","if(p.open&&p.dialed&&!p.conn.via&&Date.now()-p.callAt>12000&&"),
 # ---- aviso só quando a pessoa está mesmo ali (não é a vaga antiga dela)
 ("drop(id); if(nome) marcaNome(id,nome); const T=","drop(id); if(nome){ const T0=tentando.get(id)||{n:0,t0:Date.now()}; T0.nome=nome; tentando.set(id,T0); } const T="),
 ("if(!abriu&&T.nome&&T.n%4===1){","if(!abriu&&T.nome&&T.n%6===2&&Date.now()-(T.visto||0)<30000&&!live().some(q=>q.name===T.nome)){"),
 ("const naFila=()=>[...tentando].filter(([id,T])=>T.nome&&!people.get(id)?.open&&Date.now()-Math.max(T.visto||0,people.get(id)?.born||0)<45000&&","const naFila=()=>[...tentando].filter(([id,T])=>T.nome&&T.visto&&!people.get(id)?.open&&!live().some(q=>q.name===T.nome)&&Date.now()-T.visto<40000&&"),
 # ---- ponte
 ("if(!d||typeof d!=='object') return; p.seen=Date.now();","if(!d||typeof d!=='object') return; p.seen=Date.now(); if(d.t==='via') return chegaVia(p,d); if(d.t==='ping'){ p.ids=Array.isArray(d.ids)?d.ids.slice(0,12):[]; p.sabe=d.v?1:0; p.fraco=d.f?1:0; }"),
 ("if(c.label==='tela') return podeVer?recebeTela(c):c.close();","if(c.label==='tela') return c.metadata?.pra&&c.metadata.pra!==peer.id?repassaTela(c):podeVer?recebeTela(c):c.close();"),
 ("setTimeout(()=>{ if(people.get(id)===p&&!p.open) knock(id); },4000); }","setTimeout(()=>{ if(people.get(id)===p&&!p.open&&!c.via) knock(id); },4000); }"),
 ("if(dialed) voice(p,peer.call(id,out,{metadata:{kind:'voz'},sdpTransform:combina('voz')}));","if(dialed&&!conn.via) voice(p,peer.call(id,out,{metadata:{kind:'voz'},sdpTransform:combina('voz')}));"),
 ("function answer(call){ const p=people.get(call.peer), kind=call.metadata?.kind; if(!p) return call.close();","function answer(call){ const de=call.metadata?.de, p=people.get(de||call.peer), kind=call.metadata?.kind; if(!p||(de&&p.conn.via!==call.peer)) return call.close(); if(de&&kind==='voz'){ call.answer(); return voice(p,call); }"),
 ("function video(p,kind){ const s=kind==='cam'?cam:share; if(!s) return;","function video(p,kind){ const s=kind==='cam'?cam:share; if(!s||(kind==='cam'&&p.conn.via)) return;"),
 ("if(!transm||!p.wc) return peer.call(","if(p.conn.via&&(!transm||!p.wc)) return {close(){}}; if(!transm||!p.wc) return peer.call("),
 ("const c=peer.connect(p.id,{label:'tela',reliable:true,serialization:'raw',metadata:{alvo}})","const c=peer.connect(p.conn.via||p.id,{label:'tela',reliable:true,serialization:'raw',metadata:p.conn.via?{alvo,pra:p.id}:{alvo}})"),
 ("const a=share.getAudioTracks(); if(a.length) v.som=","const a=share.getAudioTracks(); if(a.length&&!p.conn.via) v.som="),
 ("function recebeTela(c){ const p=people.get(c.peer),","function recebeTela(c){ const de=c.metadata?.de, p0=people.get(de||c.peer), p=de&&p0?.conn.via!==c.peer?null:p0,"),
 ("naCall?(vendo==='tv'?telaMax():360):!isFront()","naCall?(vendo==='tv'||repasso(tv.by)?telaMax():360):!isFront()&&!repasso(tv.by)"),
 ("p.name+(p.ponte?' (pelo reforço)':' (direto)')","p.name+(p.conn.via?` (por ${viaDe(p)?.name||'um amigo'})`:p.ponte?' (pelo reforço)':' (direto)')"),
 ("connect(tvSound).connect(saidaGeral());","connect(tvSound).connect(saidaGeral()); tvSound.connect(refEco());"),
 ("connect(s.som).connect(saidaGeral());","connect(s.som).connect(saidaGeral()); s.som.connect(refEco());"),
 # ---- uma pessoa, um boneco
 ("conn.send({t:'hi',nv:1,","conn.send({t:'hi',nv:1,eu:euAba,ds:entreiEm,"),
 ("p.name=String(d.name||'Alguém').slice(0,20);","p.name=String(d.name||'Alguém').slice(0,20); p.eu=typeof d.eu==='string'?d.eu.slice(0,40):''; p.ds=+d.ds||0; setTimeout(()=>people.get(p.id)===p&&confereDuplo(p));"),
 ("else if(d.t==='bye') drop(p.id); }","else if(d.t==='fora') mandouSair(d); else if(d.t==='bye') drop(p.id); }"),
 ("if(people.has(id)||peer.disconnected||slotOf(id)>=mySlot) return;","if(people.has(id)||peer.disconnected||slotOf(id)>=mySlot||barrado(id,25000)) return;"),
 ("function start(){ inCall=true;","function start(){ inCall=true; avisaAbas();"),
 ("p.sabe=d.v?1:0;","p.sabe=d.v?1:0; p.hid=d.h?1:0;"),
 ("window.__sdb","window.__sdb") if 0 else ("{__sdb:{","{__sdb:{get peer(){return peer},fiosP,paresP,"),
)

def pagina(h,R):
    return R(h,
 ('<section id="popGest" class="ui pop" hidden>','<div id="outraAba" hidden><div><strong>Você abriu o SDB World em outro lugar</strong><p>Esta aba foi desligada pra não dar eco. Pode fechar.</p><button type="button" id="usaAqui" class="primary">Usar esta aba</button></div></div>\n  <section id="popGest" class="ui pop" hidden>'),
 ("</style>","#outraAba{position:fixed;inset:0;z-index:60;background:#0d0c0fe8;display:grid;place-content:center;text-align:center;padding:24px}#outraAba[hidden]{display:none}#outraAba strong{font-size:22px}#outraAba p{margin:10px 0 18px}\n</style>"),
)
