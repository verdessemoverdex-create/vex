def aplica(js,R):
    return R(js,
 ("let third=false, inCall=false, myAv=null;","let third=false, inCall=false, naCall=false, myAv=null;"),
 # voz sem distância pra quem está na call
 ("prox=$('prox').checked, l=ctx.listener","prox0=$('prox').checked&&!naCall, l=ctx.listener"),
 ("for(const p of people.values()){ if(!p.gain) continue; const q=p.to,","for(const p of people.values()){ if(!p.gain) continue; const prox=prox0&&!p.naCall, q=p.to,"),
 ("$('tv').classList.contains('front')?1:(tvQual?","$('tv').classList.contains('front')?1:naCall?(vendo==='tv'?1:0):(tvQual?"),
 ("$('tvVol').value/100*(frente.id===id?1:falloff(D,10)","$('tvVol').value/100*(naCall?(vendo===id?1:0):frente.id===id?1:falloff(D,10)"),
 ("chuvaSom.g.gain.setTargetAtTime(f?.16:.045,","chuvaSom.g.gain.setTargetAtTime(naCall?0:f?.16:.045,"),
 # 3D parado
 ("ultQ=now; const raw=(now-prev)/1000,","if(naCall&&!camLigada()){ if(now-ultQ<70) return manual||requestAnimationFrame(frame); ultQ=prev=now; try{ micLevel(); mixAudio(); }catch(e){ console.warn(e); } return manual||requestAnimationFrame(frame); } ultQ=now; const raw=(now-prev)/1000,"),
 ("const parado=isFront()||frente.id||!$('leitor').hidden;","const parado=isFront()||frente.id||!$('leitor').hidden||naCall;"),
 ("if(!isFront()&&!frente.id&&$('leitor').hidden&&!sinuca.jogando) step(dt);","if(!isFront()&&!frente.id&&$('leitor').hidden&&!sinuca.jogando&&!naCall) step(dt);"),
 ("andaPortas(dt); animaCao(t); sons(dt,now);","andaPortas(dt); animaCao(t); if(!naCall) sons(dt,now);"),
 # teclado
 ("KeyV:()=>$('third').click(),","KeyK:()=>$('callBtn').click(),KeyV:()=>$('third').click(),"),
 ("  const a={KeyE:()=>","  if(naCall&&!['KeyM','KeyN','KeyK','Enter'].includes(e.code)){ if(e.code==='Escape'&&(vendo||foco)){ vendo=foco=null; pintaCall(); } return; }\n  const a={KeyE:()=>"),
 # recados
 ("send({t:'state',mic:micOn,cam:!!cam});","send({t:'state',mic:micOn,cam:!!cam,call:naCall?1:0});"),
 ("look,mic:micOn,wc:podeVer,","look,mic:micOn,call:naCall?1:0,wc:podeVer,"),
 ("else if(d.t==='state'){ p.state={mic:!!d.mic,cam:!!d.cam};","else if(d.t==='state'){ if(!!d.call!==!!p.naCall){ p.naCall=!!d.call; if(p.name&&!naCall) toast(p.naCall?p.name+' foi pra call: ouve e fala com todo mundo.':p.name+' voltou pra casa.'); if(p.naCall) telaPorPerto(); } p.state={mic:!!d.mic,cam:!!d.cam};"),
 ("p.state={mic:!!d.mic}; note(p.name+' entrou');","p.state={mic:!!d.mic,cam:p.state.cam}; p.naCall=!!d.call; note(p.name+' entrou');"),
 ("else if(d.t==='quer'){ (p.quer","else if(d.t==='quer'&&d.c==='cam'){ p.querCam=[180,270,360,540,720].includes(d.h)?d.h:270; }\n  else if(d.t==='quer'){ (p.quer"),
 ("p.av?.tag.write(p.name+(p.state.mic?'':' (mudo)'),'fit','#fff'); }","p.av?.tag.write(p.name+(p.naCall?' (na call)':p.state.mic?'':' (mudo)'),'fit','#fff'); if(naCall) pintaCall(); }"),
 ("ok=d<(id===15?11:9)&&Math.abs(q.to.y+1.1-s.y)<2;","ok=q.naCall||d<(id===15?11:9)&&Math.abs(q.to.y+1.1-s.y)<2;"),
 ("video:{width:{ideal:480},height:{ideal:270},frameRate:{ideal:18,max:24}}","video:{width:{ideal:touch||SL?640:1280},height:{ideal:touch||SL?360:720},frameRate:{ideal:24,max:30}}"),
 ("setFace(myAv,cam); announce(); toast('A galera vê seu rosto no rosto do seu boneco.');","setFace(myAv,cam); announce(); if(!naCall) toast('A galera vê seu rosto no rosto do seu boneco.');"),
 ("toast('Sua tela está no computador. Quem estiver no quarto vê.');","if(!naCall) toast('Sua tela está no computador. Quem estiver no quarto vê.');"),
 # tamanho da tela que cada um pede
 ("quer(tv.by,'tv',!isFront()&&","quer(tv.by,'tv',naCall?(vendo==='tv'?telaMax():360):!isFront()&&"),
 ("quer(p.by,id,telaMax()","quer(p.by,id,naCall?(vendo===id?telaMax():360):telaMax()"),
 ("setInterval(sendPos,66); pintaCam();","setInterval(sendPos,66); pintaCam(); if(entraCall) abreCall();"),
 ("$('carga').hidden=true; $('enter').disabled=false;","$('carga').hidden=true; $('enter').disabled=$('soCall').disabled=false;"),
)
IC=lambda p:"url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E"+p.replace(' ','%20').replace('<','%3C').replace('>','%3E').replace('"','%22').replace('#','%23')+"%3C/svg%3E\")"
def pagina(h,R):
    return R(h,
 ('<div id="game" hidden>','''<div id="game" hidden>
  <section id="call" hidden><aside id="callLado"><strong>SDB World</strong><div class="cab"><span>Call</span><span id="callN"></span></div><div id="callLista"></div><div id="callPe"><b>Voz conectada</b><span id="callTempo">0:00</span><button type="button" id="callCopia">Copiar link</button><button type="button" id="callCasa">Voltar pra casa</button></div></aside><div id="callGrade"></div></section>'''),
 ('<button id="chatBtn" data-i data-l="Chat">Chat</button>','<button id="telaBtn" data-i data-l="Mostrar tela">Mostrar tela</button><button id="chatBtn" data-i data-l="Chat">Chat</button><button id="callBtn" data-i data-l="Call">Call</button>'),
 ('<button class="primary" id="enter" disabled>Entrar na casa</button>','<div class="entra"><button class="primary" id="enter" disabled>Entrar na casa</button><button id="soCall" disabled>Entrar só na call</button></div>'),
 ('X vira a câmera, Enter chat,','X vira a câmera, K abre a call, Enter chat,'),
 ('#enter{position:sticky;bottom:0;box-shadow:0 0 0 8px #1b1613}','.entra{position:sticky;bottom:0;box-shadow:0 0 0 8px #1b1613;background:#1b1613;grid-column:1/-1}'),
 ('#leitor{position:fixed;',':root{--i-tela:'+IC('<rect x="3" y="4" width="18" height="12.5" rx="2.5"/><path d="M8.5 20.5h7M12 13V7.6M9.6 9.8L12 7.4l2.4 2.4"/>')+';--i-call:'+IC('<rect x="3" y="4.5" width="8" height="6.5" rx="1.8"/><rect x="13" y="4.5" width="8" height="6.5" rx="1.8"/><rect x="3" y="13" width="8" height="6.5" rx="1.8"/><rect x="13" y="13" width="8" height="6.5" rx="1.8"/>')+''';}#telaBtn{--ic:var(--i-tela)}#callBtn{--ic:var(--i-call)}
.entra{display:flex;gap:8px}.entra button{flex:1 1 0}#telaBtn{display:none}
#call{position:fixed;inset:0;z-index:4;background:#0f0e10;display:flex}#call[hidden]{display:none}
#callLado{flex:0 0 236px;background:#19171a;display:flex;flex-direction:column;padding:16px 10px 12px;gap:4px;min-width:0}#callLado>strong{font-size:17px;padding:0 8px 10px}#callLado .cab{display:flex;justify-content:space-between;color:var(--dim);font-size:13.5px;font-weight:600;padding:4px 8px}
#callLista{flex:1;overflow:auto;display:grid;align-content:start;gap:2px}.pp{display:flex;align-items:center;gap:9px;padding:5px 8px;border-radius:9px;min-width:0}.pp img{width:30px;height:30px;border-radius:50%;object-fit:cover;object-position:50% 18%;flex:none;box-shadow:0 0 0 2px transparent}.pp.fala img{box-shadow:0 0 0 2.5px #46d17f}.pp span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;font-size:14.5px}.pp small{color:var(--dim);font-size:12px}.pp em,.lv{font:700 10.5px/1 "Segoe UI",system-ui,sans-serif;letter-spacing:.04em;background:#e5443a;color:#fff;border-radius:6px;padding:4px 6px}.pp i,.nm.mu i{width:16px;height:16px;flex:none;background:#ff7a6b;-webkit-mask:var(--i-mudo) center/contain no-repeat;mask:var(--i-mudo) center/contain no-repeat}
#callPe{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;border-top:1px solid #ffffff14;padding:12px 6px 0}#callPe b{color:#46d17f;font-size:14px}#callPe span{color:var(--dim);font-size:13px;font-variant-numeric:tabular-nums}#callPe button{grid-column:1/-1;padding:9px 12px;font-size:14px}
#callGrade{position:relative;flex:1;min-width:0;margin:16px 16px 82px}.qd{position:absolute;border-radius:14px;overflow:hidden;cursor:pointer;display:grid;place-items:center;transition:left .22s,top .22s,width .22s,height .22s;box-shadow:inset 0 0 0 1px #ffffff12}.qd::after{content:'';position:absolute;inset:0;border-radius:14px;pointer-events:none;box-shadow:inset 0 0 0 0 #46d17f;transition:box-shadow .12s}.qd.fala::after{box-shadow:inset 0 0 0 3px #46d17f}
.qd video{position:absolute;inset:0;width:100%;height:100%;background:#0c0d10}.qd video.cv{object-fit:cover}.qd video.ct{object-fit:contain}.qd video.bo{object-fit:cover;filter:blur(9px) brightness(.5);transform:scale(1.08)}.qd video.es{transform:scaleX(-1)}
.qd .ft{position:absolute;left:50%;top:50%;transform:translate(-50%,-53%);height:min(60%,210px);aspect-ratio:1;border-radius:50%;object-fit:cover;object-position:50% 16%;background:#0003;box-shadow:0 6px 22px #0006}.qd .nm{position:absolute;left:9px;bottom:9px;max-width:calc(100% - 18px);display:flex;align-items:center;gap:6px;background:#000000a6;border-radius:8px;padding:4px 9px;font-size:14px}.qd .nm:not(.mu) i{display:none}.qd .nm b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.qd .nm small{color:#d8cfc4;font-size:12px;white-space:nowrap}.qd .nm small:empty{display:none}.qd .lv{position:absolute;left:10px;top:10px;display:none}.qd.tl .lv{display:block}
.qd .mei{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}.qd .mei button{pointer-events:auto;box-shadow:0 6px 20px #0008}.qd .ctl{position:absolute;right:9px;top:9px;display:flex;gap:6px;align-items:center;opacity:.92}.qd .ctl button{background:#000000b3;padding:8px 12px;font-size:13.5px}.qd .ctl input{width:110px}.qd.mini .nm{left:5px;bottom:5px;padding:2px 6px;font-size:11.5px}.qd.mini .nm small,.qd.mini .ctl{display:none}.qd.mini .mei button{padding:5px 10px;font-size:12px}.qd.mini .lv{left:5px;top:5px;font-size:9px;padding:3px 5px}.qd:fullscreen{border-radius:0;background:#000!important}.qd:fullscreen::after{display:none}
.emcall #dot,.emcall #hint,.emcall #pula,.emcall #stick,.emcall #top,.emcall #myCam,.emcall #mao,.emcall #campo,.emcall #chuta,.emcall #tvBtn,.emcall #gestBtn,.emcall #visor:not(.vivo){display:none!important}.emcall #telaBtn{display:block}
@media(min-width:861px){.emcall #bar{left:calc(50% + 118px)}.emcall #chat{top:0;right:0;bottom:0;height:auto;width:310px;border-radius:0;border:0;border-left:1px solid #ffffff14;background:#19171a;box-shadow:none}.emcall:has(#chat:not([hidden])) #callGrade{margin-right:326px}.emcall:has(#chat:not([hidden])) #bar{left:calc(50% - 37px)}}@media(max-width:860px){#callLado{display:none}#callGrade{margin:10px 10px 70px}}@media(max-width:560px){.qd .ctl input{width:74px}.qd.gr .lv{top:auto;bottom:9px;left:auto;right:9px}.qd .ctl button{padding:7px 10px;font-size:12.5px}}@media(max-height:480px){#callGrade{margin:8px 8px 66px}.qd .nm{font-size:12.5px;padding:3px 7px}}
#leitor{position:fixed;'''))
