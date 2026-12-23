def aplica(js,R):
    js=R(js,
 ("{maxBitrate:96000,priority:'high'","{maxBitrate:bitsVoz(),priority:'high'"),
 ("sampleRate:48000,latencyHint:'interactive'","sampleRate:48000,latencyHint:touch?'interactive':.025"),
 ("new Peer(idFor(n),PEER_OPTIONS)","new Peer(idFor(n),OPLIGA)"),
 ("new Peer('sdbvisita-'+codigo,PEER_OPTIONS)","new Peer('sdbvisita-'+codigo,OPLIGA)"),
 ("wait(2500)]); await claim();","wait(2500)]); await Promise.race([jaLiga,wait(liga2.pontes.length?0:3500)]); await claim();"),
 ("p=people.get(id); if(p&&!p.open) drop(id); } });","p=people.get(id); if(p&&!p.open){ tentando.delete(id); drop(id); } } else if(er.type==='unavailable-id'&&++vagaTomada===12) toast('Sua vaga foi ocupada enquanto o site ficou parado. Atualize a página pra voltar.'); }); let vagaTomada=0; peer.on('open',()=>{ vagaTomada=0; setTimeout(()=>sweep(true),400); });"),
 ("function knock(id){ const c=peer.connect(id,{label:'knock'}); c?.on('open',()=>setTimeout(()=>c.close(),1500));","function knock(id){ const c=peer.connect(id,{label:'knock',metadata:{nome:myName}}); setTimeout(()=>c?.close(),12000); c?.on('open',()=>setTimeout(()=>c.close(),1500));"),
 ("const c=peer.connect(id,{reliable:true}); if(c) wire(id,c,true); }","const c=peer.connect(id,{reliable:true,metadata:{nome:myName}}); if(c) wire(id,c,true); }"),
 ("if(c.label==='knock') return inCall&&dial(id);","marcaNome(id,c.metadata?.nome); if(c.label==='knock') return inCall&&dial(id);"),
 ("if(people.has(id)) drop(id,true); wire(id,c,false); }","if(people.has(id)) drop(id,true); wire(id,c,false); const p=people.get(id); setTimeout(()=>{ if(people.get(id)===p&&!p.open) knock(id); },4000); }"),
 ("conn.on('open',()=>{ p.open=true;","conn.on('open',()=>{ p.open=true; tentando.delete(id);"),
 ("conn.on('error',()=>live()&&drop(id)); }","conn.on('error',()=>live()&&falhou(p)); }"),
 ("Date.now()-p.born>25000){ drop(p.id); continue; }","Date.now()-p.born>25000){ falhou(p); continue; }"),
 ("conn.send({t:'hi',name:myName,","conn.send({t:'hi',vt:VT,name:myName,"),
 ("p.name=String(d.name||'Alguém').slice(0,20);","p.name=String(d.name||'Alguém').slice(0,20); if(VT){ const v=+d.vt||0; if(v<VT) toast(p.name+' está com o site antigo. Pede pra atualizar a página.'); else if(v>VT) toast('Saiu uma versão nova do site. Atualize a página quando der.'); }"),
 # tela sem eco
 ("audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});","...pedidoTela()}); if(!pronta) await semEco(s);"),
 ("share.getTracks().forEach(t=>{ t.onended=null; t.stop(); }); share=null;","share.getTracks().forEach(t=>{ t.onended=null; t.stop(); }); soltaSom(); share=null;"),
 ("connect(tvSound).connect(ctx.destination); }","connect(tvSound).connect(ctx.destination); if(!mine) seguraSom('tv',s); }"),
 ("connect(s.som).connect(ctx.destination); }","connect(s.som).connect(ctx.destination); seguraSom(id,st); }"),
 ("`${q.v.videoWidth} × ${q.v.videoHeight}`:'';","`${q.v.videoWidth} × ${q.v.videoHeight}`:''; if((ass||meu)&&!yt2&&telaSrc(l.tela)&&!telaSrc(l.tela).getAudioTracks().length) q.sm.textContent+=(q.sm.textContent?', ':'')+'sem som';"),
 # pelo reforço, imagem menor
 ("alvo=Math.min(naCall?h:270,SL?360:720);","alvo=Math.min(naCall?h:270,SL||p.ponte?360:720);"),
 ("const p=people.get(de); if(!p?.open) return;","const p=people.get(de); if(!p?.open) return; if(p.ponte&&h>720) h=720;"),
 # quadro de quem ainda está ligando
 ("na:p.naCall});\n","na:p.naCall}); for(const [id,T] of naFila()) L.push({k:'f-'+id,nome:T.nome,fila:T.n?'sem ligação ainda, tentando de novo':'ligando…',mic:true,na:true});\n"),
 ("const f=`pessoas/p${l.n||1}.webp?v=${VER}`; if(q.f!==f)","e.classList.toggle('fila',!!l.fila); if(l.fila) e.style.background='#26242a'; const f=`pessoas/p${l.n||1}.webp?v=${VER}`; if(q.f!==f)"),
 ("q.img.hidden=!!l.cam;","q.img.hidden=!!l.cam||!!l.fila;"),
 ("q.sm.textContent=l.na?'':'na casa';","q.sm.textContent=l.fila||(l.na?'':'na casa');"),
 ("const P=L.filter(l=>l.tela===undefined), T=","const P=L.filter(l=>l.tela===undefined&&!l.fila), T="),
 ("$('maisBtn')","$('maisBtn')") if 0 else ("setInterval(()=>pintaCall(),500);","setInterval(()=>pintaCall(),500); setInterval(()=>{ if(!$('popMore').hidden&&!provando) mostraLigacao(); },1000);"),
)
    n=js.count('.connect(ctx.destination)'); assert n>=9,n
    js=js.replace('.connect(ctx.destination)','.connect(saidaGeral())').replace('fimSom.connect(saidaGeral())','fimSom.connect(ctx.destination)')
    return R(js,('{__sdb:{','{__sdb:{saidaGeral,get tvSound(){return tvSound},get ctx(){return ctx},get limpador(){return limpador},'))
def pagina(h,R):
    return R(h,
 ('<label class="check"><input type="checkbox" id="prox" checked>','<div class="field">Ligação com a galera<p id="ligRes" role="status"></p><button type="button" id="ligTesta">Testar minha ligação</button></div>\n    <label class="check"><input type="checkbox" id="prox" checked>'),
 ('<div class="field">Supressão de ruído na minha voz','<label>Microfone<select id="micQual"></select></label>\n    <label class="check"><input type="checkbox" data-fone>Estou de fone (voz mais limpa)</label>\n    <button type="button" id="micTesta">Ouvir como minha voz sai</button>\n    <div class="field">Supressão de ruído na minha voz'),
 ('<div class="entra">','<label class="check"><input type="checkbox" data-fone>Estou de fone (voz mais limpa)</label>\n  <div class="entra">'),
 ('<p id="carga" role="status">','<p id="dentroApp" hidden>Você abriu por dentro de outro aplicativo, e o microfone pode não funcionar. Use o menu e escolha abrir no Chrome ou Safari.</p>\n  <p id="carga" role="status">'),
 ("</style>","#popMore select{width:100%;background:#0006;color:inherit;border:1px solid #ffffff24;border-radius:11px;padding:9px 11px;font:inherit}#popMore select option{color:#111}#dentroApp{color:#ffb454;font-weight:600}#dentroApp[hidden]{display:none}#ligRes{margin:0;min-height:1.2em}.qd.fila .nm{max-width:calc(100% - 18px)}.qd.fila::before{content:'';width:34px;height:34px;border-radius:50%;border:3px solid #ffffff2e;border-top-color:var(--accent);animation:giraL 1s linear infinite}@keyframes giraL{to{transform:rotate(1turn)}}\n</style>"),
)
