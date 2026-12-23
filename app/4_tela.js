/* ---------- tela compartilhada em até 1080p: cada pessoa recebe o tamanho que consegue ver ---------- */
let modoTela=store.get('sdb-tela')==='jogo'?'jogo':'nitido', placaH264=false;
const TAXA={1440:14e6,1080:8e6,720:4e6,360:3e5}, TETO=40e6;
(async()=>{ try{ const r=await navigator.mediaCapabilities.encodingInfo({type:'webrtc',video:{contentType:'video/H264;level-asymmetry-allowed=1;packetization-mode=1;profile-level-id=42e01f',width:1920,height:1080,bitrate:8e6,framerate:30}}); placaH264=!!(r.supported&&r.powerEfficient); }catch{} })();
/* combinado da chamada: voz com mais qualidade, som da tela em estéreo e imagem que já começa nítida */
const bitsVoz=()=>people.size<=5?128000:people.size<=8?96000:64000;
function combina(tipo){ return sdp=>{ try{ const f=(pt,novo)=>{ const r=new RegExp(`a=fmtp:${pt} [^\\r\\n]*`); sdp=r.test(sdp)?sdp.replace(r,m=>novo(m.slice(m.indexOf(' ')+1),pt)):sdp.replace(new RegExp(`a=rtpmap:${pt} [^\\r\\n]*`),m=>m+'\r\n'+novo('',pt)); };
    const opus=sdp.match(/a=rtpmap:(\d+) opus\/48000/i)?.[1]; if(opus) f(opus,(a,pt)=>`a=fmtp:${pt} minptime=10;useinbandfec=1;maxplaybackrate=48000;`+(tipo==='voz'?'stereo=0;usedtx=0;maxaveragebitrate='+bitsVoz():'stereo=1;sprop-stereo=1;maxaveragebitrate=256000'));
    /* pouca gente: cada pedaço da voz vai duas vezes, então perda na internet não corta a fala */ const red=sdp.match(/a=rtpmap:(\d+) red\/48000/i)?.[1]; if(tipo==='voz'&&red&&opus&&people.size<=5) sdp=sdp.replace(/(m=audio \d+ [A-Z/]+ )([\d ]+)/,(q,ini,l)=>ini+[red,...l.trim().split(' ').filter(p=>p!==red)].join(' '));
    if(tipo==='tela'){ for(const m of [...sdp.matchAll(/a=rtpmap:(\d+) (VP8|VP9|H264|AV1)\/90000/g)]) f(m[1],(a,pt)=>`a=fmtp:${pt} ${a?a+';':''}x-google-start-bitrate=${Math.round(Math.min(4000,9000/Math.max(1,people.size)))}`);
      const quer=placaH264?['H264','VP8']:modoTela==='nitido'&&live().length<2?['VP9','VP8']:['VP8','H264'];
      sdp=sdp.replace(/(m=video \d+ [A-Z/]+ )([\d ]+)/,(t,ini,lista)=>{ const pts=lista.trim().split(' '), nome={}, par={}; for(const m of sdp.matchAll(/a=rtpmap:(\d+) ([\w-]+)\//g)) nome[m[1]]=m[2]; for(const m of sdp.matchAll(/a=fmtp:(\d+) apt=(\d+)/g)) par[m[2]]=m[1]; const ini2=quer.flatMap(q=>pts.filter(p=>nome[p]===q).flatMap(p=>par[p]&&pts.includes(par[p])?[p,par[p]]:[p])); return ini+[...ini2,...pts.filter(p=>!ini2.includes(p))].join(' '); }); }
  }catch(e){ console.warn(e); } return sdp; }; }
function regula(){ if(!share) return; const v=share.getVideoTracks()[0], q=v?.getSettings()||{}, W=q.width||1920, H=q.height||1080, L=[]; for(const p of live()){ if(p.out?.tela?.peerConnection) L.push([p.out.tela,p.quer?.tv??1080]); for(const id in p.pcOut||{}) if(p.pcOut[id].peerConnection) L.push([p.pcOut[id],p.quer?.[id]??1080]); }
  const k=Math.min(1,TETO/(L.reduce((a,l)=>a+TAXA[l[1]],0)||1));
  for(const [c,h] of L){ const s=c.peerConnection?.getSenders().find(x=>x.track?.kind==='video'); if(!s) continue; const esc=Math.max(1,H/h,W/(h*16/9)), bits=Math.round(TAXA[h]*k), fps=h===360?8:modoTela==='jogo'?60:30, regra=[esc.toFixed(3),bits,fps,modoTela].join(); if(c.regra===regra) continue;
    try{ const a=s.getParameters(); if(!a.encodings?.length) continue; Object.assign(a.encodings[0],{maxBitrate:bits,maxFramerate:fps,scaleResolutionDownBy:esc}); if(!c.simples) a.degradationPreference=modoTela==='jogo'?'balanced':'maintain-resolution'; c.regra=regra; s.setParameters(a).catch(()=>{ c.simples=true; c.regra=''; }); }catch{ c.simples=true; } } }
/* um tamanho só, igual na TV, na call e na tela cheia: até 1920×1080. Assim a imagem não troca de tamanho no meio e não pesa */
const telaMax=()=>SL&&touch?720:1080;
const altura=(s,h)=>{ const p=camera.position, d=Math.max(.6,Math.hypot(p.x-s.x,p.y-s.y,p.z-s.z)); return h/(2*d*Math.tan(camera.fov*Math.PI/360))*innerHeight*Math.min(devicePixelRatio,2); };
function pedeTela(){ if(!inCall) return; const now=performance.now(), quer=(de,c,h)=>{ const p=people.get(de); if(!p?.open) return; const a=(p.pedi??={})[c]; if(a&&(a.h===h||(h<a.h&&now-a.t<4000))) return; p.pedi[c]={h,t:now}; try{ p.conn.send({t:'quer',c,h}); }catch{} };
  if(tv.mode==='screen'&&tv.by!==peer.id) quer(tv.by,'tv',!isFront()&&$('tv').style.visibility==='hidden'?360:telaMax());
  for(const id of PCS){ const p=pcs[id]; if(p?.on&&p.by!==peer.id) quer(p.by,id,telaMax()); }
  const v=isFront()&&tv.mode==='screen'?$('tvVideo'):frente.id?$('pcVideo'):null, t=v?.videoWidth?`${v.videoWidth} × ${v.videoHeight}`:''; $('tvRes').textContent=t; $('pcRes').textContent=t; $('tvRes').hidden=$('pcRes').hidden=!t; }
setInterval(()=>{ pedeTela(); regula(); regulaTransm(); },700);
function mudaModo(m,avisa){ modoTela=m; store.set('sdb-tela',m); document.querySelectorAll('[data-tela]').forEach(b=>b.className=b.dataset.tela===m?'on':''); const v=share?.getVideoTracks()[0]; if(v){ v.contentHint=m==='jogo'?'motion':'detail'; for(const x of [v,transm?.c]) x?.applyConstraints({width:{ideal:1920,max:1920},height:{ideal:1080,max:1080},frameRate:{ideal:m==='jogo'?60:30,max:60}}).catch(()=>{}); regula(); } if(avisa) toast(m==='jogo'?'Mais movimento: até 60 quadros por segundo.':'Mais nitidez: até 1080p.'); }
document.querySelectorAll('[data-tela]').forEach(b=>b.onclick=()=>mudaModo(b.dataset.tela,true));
mudaModo(modoTela);
/* YouTube em tela cheia no computador: monta em 1920×1080 e encolhe pra caber, assim ele escolhe a qualidade maior */
function telaCheia(){ const e=$('tv'), g=!touch&&e.classList.contains('front')&&tv.mode==='yt', k=Math.min(innerWidth/2560,innerHeight/1440); e.classList.toggle('gg',g); if(g) e.style.transform=`translate(${(innerWidth-2560*k)/2}px,${(innerHeight-1440*k)/2}px) scale(${k})`; }
