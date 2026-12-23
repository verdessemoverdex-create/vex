import {db,$,mk,PARTE,TETO,NOMES,leLink,fichaLink,textoRuim,temLink,notaFoto,notaVideo,encolhe,paraURL,avatar,LIM,sexual,meusCodigos} from './comum.js?v=3';
import {doc,getDoc,setDoc,collection,writeBatch,serverTimestamp,onSnapshot,Bytes} from '../casa/conta/firebase-firestore.js';
import {ajustaVideo,ORIGEM,DURA} from './video.js?v=3';
const G=k=>{ try{ return localStorage.getItem(k)||''; }catch{ return ''; } }, P=(k,v)=>{ try{ localStorage.setItem(k,v); }catch{} };
const T={arquivo:null,link:null,tipo:'',foto:G('react-foto'),url:null,ocupado:false};
let p3={liga(){},pula(){},vira(){}}; import('./palco3d.js?v=3').then(m=>{ p3=m.palco3d($('t3'),{lugar:(w,h)=>w>860?{x:.42,y:.02,s:Math.min(1,.5+w/2900)}:{x:0,y:1-Math.min(.4*h,330)/h,s:Math.min(.4*h,330)/h*1.12}}); p3.liga(true); }).catch(e=>console.warn(e));
const poe=(i,t,ruim)=>{ $(i).textContent=t; $(i).className='st'+(ruim?' ruim':''); }, diz=(t,r)=>poe('st',t,r), diz1=(t,r)=>poe('st1',t,r);
const barra=(v,t)=>{ $('vai').firstChild.style.width=(v||0)*100+'%'; $('vai').lastChild.textContent=t||'Mandar'; };
const vira=v=>{ const c=$('carta'); if(c.classList.contains('v')===v) return; c.classList.toggle('v',v); $('f').inert=!v; $('frente').inert=v; p3.vira(); if(v&&!G('react-nome')&&matchMedia('(hover:hover)').matches) setTimeout(()=>$('nome').focus({preventScroll:true}),700); };
const pintaCara=()=>{ if(T.foto) $('caraV').replaceChildren(avatar('?',T.foto).firstChild); }; $('nome').value=G('react-nome'); pintaCara();
/* ---- frente: escolhe o que mandar ---- */
function mostra(){ $('mostra').querySelector('.m')?.remove(); if(T.url){ URL.revokeObjectURL(T.url); T.url=null; } let e=null; $('mT').textContent='';
  if(T.arquivo){ T.url=URL.createObjectURL(T.arquivo); e=mk(T.tipo==='video'?'video':'img','m'); if(T.tipo==='video') e.muted=e.loop=e.autoplay=e.playsInline=true; else e.alt=''; e.src=T.url; }
  else if(T.link){ $('mT').textContent=NOMES[T.link.tipo]; const id=T.link.tipo==='youtube'&&T.link.url.slice(-11); if(id){ e=mk('img','m'); e.alt=''; e.onerror=()=>e.remove(); e.src=`https://i.ytimg.com/vi/${id}/hqdefault.jpg`; } }
  if(e) $('mostra').prepend(e); }
function pegaLink(){ const v=$('link').value; if(!v.trim()) return diz1('Cola um link do TikTok, Instagram ou YouTube.',1); const l=leLink(v); if(l.erro) return diz1(l.erro,1); T.link=l; T.arquivo=null; diz1(''); diz(''); mostra(); vira(true); }
$('f1').onsubmit=e=>{ e.preventDefault(); pegaLink(); }; $('link').addEventListener('input',()=>diz1('')); $('link').addEventListener('paste',()=>setTimeout(()=>{ if(!leLink($('link').value).erro) pegaLink(); }));
function pega(a){ if(!a||T.ocupado) return; const v=a.type.startsWith('video/')||/\.(mp4|mov|m4v|webm|mkv)$/i.test(a.name); if(!v&&!a.type.startsWith('image/')) return diz1('Só vale foto ou vídeo.',1);
  if(v&&a.size>ORIGEM) return diz1(`Esse vídeo tem ${Math.ceil(a.size/1e6)} MB. O limite é ${ORIGEM/1e6} MB.`,1); T.arquivo=a; T.link=null; T.tipo=v?'video':'foto'; diz1(''); diz(''); mostra(); vira(true); }
$('arq').onchange=e=>{ pega(e.target.files[0]); e.target.value=''; }; $('tira').onclick=()=>{ if(!T.ocupado) vira(false); };
for(const e of ['dragenter','dragover']) addEventListener(e,x=>{ x.preventDefault(); $('frente').classList.add('em'); }); for(const e of ['dragleave','drop']) addEventListener(e,()=>$('frente').classList.remove('em')); addEventListener('drop',e=>{ e.preventDefault(); if(!$('p1').hidden) pega(e.dataTransfer.files[0]); });
$('cara').onchange=async e=>{ const a=e.target.files[0]; e.target.value=''; if(!a) return; diz('Conferindo sua foto…'); try{ const b=await encolhe(a,160,20000,true), n=await notaFoto(b); if(sexual(n,LIM.manda)) return diz('O filtro barrou essa foto. Escolhe outra.',1); T.foto=await paraURL(b); P('react-foto',T.foto); diz(''); pintaCara(); }catch{ diz('Não deu pra abrir essa foto. Tenta outra.',1); } };
/* ---- verso: manda ---- */
/* grava item e contador de espaço juntos; se outra pessoa mandou no mesmo instante, tenta de novo */
async function gravaMidia(ref,dados,quem,blob){
  for(let i=0;;i++){ const u=await getDoc(doc(db,'reactcfg','uso')), tem=u.exists()?u.data().bytes:0; if(tem+blob.size>TETO) throw Object.assign(new Error('cheio'),{code:'cheio'});
    const b=writeBatch(db); b.set(ref,dados); b.set(doc(db,'reactquem',ref.id),quem); b.set(doc(db,'reactcfg','uso'),{bytes:tem+blob.size,ultimo:ref.id}); try{ await b.commit(); break; }catch(e){ if(i>=5) throw e; await new Promise(r=>setTimeout(r,200+Math.random()*900)); } }
  const n=dados.n; for(let i=0;i<n;i++){ const p=new Uint8Array(await blob.slice(i*PARTE,(i+1)*PARTE).arrayBuffer()); for(let k=0;;k++) try{ await setDoc(doc(db,'react',ref.id,'partes',String(i)),{b:Bytes.fromUint8Array(p)}); break; }catch(e){ if(k>=3) throw e; await new Promise(r=>setTimeout(r,1200)); } barra((i+1)/n,'Mandando '+Math.round((i+1)/n*100)+'%'); }
}
/* a carta voa pra longe e volta com a confirmação */
async function voa(){ const c=document.querySelector('.cena'), an=(k,o)=>c.animate?c.animate(k,o).finished.catch(()=>{}):null, calmo=matchMedia('(prefers-reduced-motion:reduce)').matches; p3.pula(); if(!calmo) await an([{transform:'none',opacity:1},{transform:'translateY(30px) scale(.96)',opacity:1,offset:.25},{transform:'translateY(-115vh) rotate(9deg) scale(.7)',opacity:1}],{duration:700,easing:'cubic-bezier(.5,0,.8,.4)'}); T.fim=true; $('carta').style.transition='none'; vira(false); tela(); void $('carta').offsetWidth; $('carta').style.transition=''; if(!calmo) an([{transform:'translateY(70vh) rotate(-5deg)',opacity:0},{transform:'none',opacity:1}],{duration:700,easing:'cubic-bezier(.2,1.2,.3,1)'}); }
$('f').onsubmit=async e=>{ e.preventDefault(); if(T.ocupado) return;
  const nome=$('nome').value.trim(), msg=$('msg').value.replace(/\s+/g,' ').trim(), falta=(t,el)=>{ diz(t,1); el?.focus(); }, l=T.link;
  if(!nome) return falta('Coloca seu nome.',$('nome')); if(temLink(nome)||temLink(msg)) return falta('Nome e recado não podem ter link.',temLink(nome)?$('nome'):$('msg'));
  if(textoRuim(nome,msg)) return falta('O filtro barrou o nome ou o recado. Troca as palavras.');
  const passou=Date.now()-(+G('react-ultimo')||0); if(passou>=0&&passou<15000) return falta(`Espera ${Math.ceil((15000-passou)/1000)} segundos pra mandar outro.`);
  T.ocupado=true; $('vai').disabled=true; diz(''); barra(0,'Conferindo…');
  try{ const cod=await meusCodigos(); if(!cod) return falta('Não consegui conferir seu acesso. Desliga o bloqueador de anúncio ou a VPN e tenta de novo.'); if(await banido(cod)){ vira(false); return tela(); } const quem={...cod,t:serverTimestamp()};
    const ref=doc(collection(db,'react')), base={mini:'',nome,msg,foto:T.foto||'',visto:false,t:serverTimestamp()};
    if(l){ const x=await fichaLink(l);
      if(l.tipo==='youtube'&&[400,401,403,404].includes(x.cod)) return falta('Esse vídeo do YouTube é privado, não existe ou não deixa tocar em outro site.');
      if(!x.url) return falta('Não consegui abrir esse link curto do TikTok. Abre ele no navegador e cola o endereço completo.');
      const r=textoRuim(x.titulo); if(r) return falta(`O filtro barrou esse link: ${r}.`);
      const b=writeBatch(db); b.set(ref,{...base,tipo:l.tipo,url:x.url}); b.set(doc(db,'reactquem',ref.id),quem); await b.commit(); }
    else{ let b=T.arquivo,n;
      try{ if(T.tipo==='foto'){ b=await encolhe(b,1920,PARTE); n=await notaFoto(b); } else{ b=await ajustaVideo(b,v=>barra(v,'Preparando o vídeo '+Math.round(v*100)+'%')); barra(0,'Conferindo…'); n=await notaVideo(b,16,v=>barra(v,'Conferindo…')); } }
      catch(er){ console.warn(er); return falta(er.aviso||'Não consegui abrir esse arquivo aqui. Tenta outro, ou outro navegador.'); }
      if(sexual(n,LIM.manda)) return falta('O filtro barrou: parece conteúdo adulto.');
      try{ base.mini=await paraURL(await encolhe(T.tipo==='foto'?b:n.capa,260,14000)); }catch{}
      await gravaMidia(ref,{...base,tipo:T.tipo,mime:T.tipo==='foto'?'image/jpeg':b.type,n:Math.ceil(b.size/PARTE),bytes:b.size},quem,b); }
    P('react-nome',nome); P('react-ultimo',String(Date.now())); await voa(); $('link').value=$('msg').value=''; T.arquivo=T.link=null; mostra();
  }catch(er){ console.warn(er); diz(er.code==='cheio'?'O espaço de fotos e vídeos encheu. Por enquanto, manda por link.':'Não foi. Confere sua internet e tenta de novo.',1); }
  finally{ T.ocupado=false; $('vai').disabled=false; barra(0); tela(); } };
$('outro').onclick=()=>{ T.fim=false; p3.vira(); tela(); };
async function banido(c){ for(const k of [c.ip,c.ap]) if((await getDoc(doc(db,'reactban',k))).exists()) return T.ban=true; return false; }
meusCodigos().then(async c=>{ if(c&&await banido(c)) tela(); }).catch(()=>{});
const tela=()=>{ const ab=T.aberto, q=T.ban?'ban':T.fim?'fim':ab==null?'carrega':ab||T.ocupado?'p1':'fechado'; for(const i of ['carrega','fechado','ban','fim','p1']){ $(i).hidden=i!==q; } if((q==='fechado'||q==='ban')&&!T.ocupado) vira(false); };
onSnapshot(doc(db,'reactcfg','geral'),d=>{ T.aberto=!!(d.exists()&&d.data().aberto===true); tela(); },()=>{ $('carrega').textContent='Não consegui abrir. Atualiza a página.'; });
addEventListener('beforeunload',e=>{ if(T.ocupado) e.preventDefault(); });
