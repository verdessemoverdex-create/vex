import {db,$,mk,PARTE,MAX,TETO,NOMES,leLink,fichaLink,textoRuim,temLink,notaFoto,notaVideo,encolhe,paraURL,avatar,LIM,sexual,meusCodigos} from './comum.js?v=2';
import {doc,getDoc,setDoc,collection,writeBatch,serverTimestamp,onSnapshot,Bytes} from '../casa/conta/firebase-firestore.js';
const G=k=>{ try{ return localStorage.getItem(k)||''; }catch{ return ''; } }, P=(k,v)=>{ try{ localStorage.setItem(k,v); }catch{} };
const T={arquivo:null,tipo:'',foto:G('react-foto'),aba:'L',url:null,ocupado:false,ver:0};
const diz=(t,ruim)=>{ $('st').textContent=t; $('st').className=ruim?'ruim':''; }, barra=v=>{ $('barra').hidden=v==null; $('barra').firstChild.style.width=(v||0)*100+'%'; };
const pinta=()=>{ const n=$('nome').value.trim(); $('pAv').replaceChildren(avatar(n||'?',T.foto)); $('pN').textContent=n||'Seu nome'; $('pM').textContent=$('msg').value.trim(); if(T.foto){ $('caraV').replaceChildren(avatar(n||'?',T.foto).firstChild); $('caraT').textContent='Trocar'; } };
const previa=el=>{ document.querySelector('.tela>.m')?.remove(); $('vazio').hidden=!!el; if(el){ el.classList.add('m'); document.querySelector('.tela').prepend(el); } };
$('nome').value=G('react-nome'); pinta(); for(const i of ['nome','msg']) $(i).addEventListener('input',pinta);
const aba=a=>{ T.aba=a; $('tL').ariaPressed=String(a==='L'); $('tA').ariaPressed=String(a==='A'); $('cL').hidden=a!=='L'; $('cA').hidden=a!=='A'; diz(''); mostra(); };
$('tL').onclick=()=>aba('L'); $('tA').onclick=()=>aba('A');
function mostra(){ if(T.url){ URL.revokeObjectURL(T.url); T.url=null; } $('vazioT').textContent='O que você mandar aparece assim no feed'; previa(null);
  if(T.aba==='A'&&T.arquivo){ T.url=URL.createObjectURL(T.arquivo); const e=mk(T.tipo==='video'?'video':'img'); if(T.tipo==='video'){ e.muted=e.loop=e.autoplay=e.playsInline=true; } else e.alt=''; e.src=T.url; previa(e); }
  else if(T.aba==='L'&&$('link').value.trim()){ const l=leLink($('link').value); $('vazioT').textContent=l.erro?'Só TikTok, Instagram ou YouTube':'Link do '+NOMES[l.tipo]+' pronto pra mandar'; } }
$('link').addEventListener('input',()=>{ diz(''); mostra(); });
function pega(a){ if(!a||T.ocupado) return; const v=a.type.startsWith('video/'); if(!v&&!a.type.startsWith('image/')) return diz('Só vale foto ou vídeo.',1);
  if(v&&!['video/mp4','video/webm','video/quicktime'].includes(a.type)) return diz('Esse formato de vídeo não toca no site. Manda em MP4.',1);
  if(v&&a.size>MAX) return diz(`Esse vídeo tem ${Math.ceil(a.size/1e6)} MB e o limite é 25 MB. Corta um pedaço ou manda o link.`,1);
  T.arquivo=a; T.tipo=v?'video':'foto'; $('arqN').textContent=a.name; diz(''); mostra(); }
$('arq').onchange=e=>{ pega(e.target.files[0]); e.target.value=''; };
const s=$('solta'); for(const e of ['dragenter','dragover']) s.addEventListener(e,x=>{ x.preventDefault(); s.classList.add('em'); }); for(const e of ['dragleave','drop']) s.addEventListener(e,()=>s.classList.remove('em')); s.addEventListener('drop',e=>{ e.preventDefault(); pega(e.dataTransfer.files[0]); });
$('cara').onchange=async e=>{ const a=e.target.files[0]; e.target.value=''; if(!a) return; diz('Conferindo sua foto…'); try{ const b=await encolhe(a,160,20000,true), n=await notaFoto(b); if(sexual(n,LIM.manda)) return diz('O filtro barrou essa foto. Escolhe outra.',1); T.foto=await paraURL(b); P('react-foto',T.foto); diz(''); pinta(); }catch{ diz('Não deu pra abrir essa foto. Tenta outra.',1); } };

/* grava item e contador de espaço juntos; se outra pessoa mandou no mesmo instante, tenta de novo */
async function gravaMidia(ref,dados,quem,blob){
  for(let i=0;;i++){ const u=await getDoc(doc(db,'reactcfg','uso')), tem=u.exists()?u.data().bytes:0; if(tem+blob.size>TETO) throw Object.assign(new Error('cheio'),{code:'cheio'});
    const b=writeBatch(db); b.set(ref,dados); b.set(doc(db,'reactquem',ref.id),quem); b.set(doc(db,'reactcfg','uso'),{bytes:tem+blob.size,ultimo:ref.id}); try{ await b.commit(); break; }catch(e){ if(i>=5) throw e; await new Promise(r=>setTimeout(r,200+Math.random()*900)); } }
  const n=dados.n; for(let i=0;i<n;i++){ const p=new Uint8Array(await blob.slice(i*PARTE,(i+1)*PARTE).arrayBuffer()); for(let k=0;;k++) try{ await setDoc(doc(db,'react',ref.id,'partes',String(i)),{b:Bytes.fromUint8Array(p)}); break; }catch(e){ if(k>=3) throw e; await new Promise(r=>setTimeout(r,1200)); } barra((i+1)/n); }
}
$('f').onsubmit=async e=>{ e.preventDefault(); if(T.ocupado) return;
  const nome=$('nome').value.trim(), msg=$('msg').value.replace(/\s+/g,' ').trim(), falta=(t,el)=>{ diz(t,1); el?.focus(); };
  let l=null; if(T.aba==='L'){ if(!$('link').value.trim()) return falta('Cola um link primeiro.',$('link')); l=leLink($('link').value); if(l.erro) return falta(l.erro,$('link')); } else if(!T.arquivo) return falta('Escolhe uma foto ou um vídeo primeiro.');
  if(!nome) return falta('Coloca seu nome.',$('nome')); if(temLink(nome)||temLink(msg)) return falta('Nome e recado não podem ter link.',temLink(nome)?$('nome'):$('msg'));
  if(textoRuim(nome,msg)) return falta('O filtro barrou o nome ou o recado. Troca as palavras.');
  const passou=Date.now()-(+G('react-ultimo')||0); if(passou>=0&&passou<15000) return falta(`Calma aí, espera ${Math.ceil((15000-passou)/1000)} segundos pra mandar outro.`);
  T.ocupado=true; $('vai').disabled=true;
  try{ const cod=await meusCodigos(); if(!cod) return falta('Não consegui conferir seu acesso. Desliga o bloqueador de anúncio ou a VPN e tenta de novo.'); if(await banido(cod)) return tela(); const quem={...cod,t:serverTimestamp()};
    const ref=doc(collection(db,'react')), base={mini:'',nome,msg,foto:T.foto||'',visto:false,t:serverTimestamp()};
    if(l){ diz('Passando no filtro…'); const x=await fichaLink(l);
      if(l.tipo==='youtube'&&[400,401,403,404].includes(x.cod)) return falta('Esse vídeo do YouTube é privado, não existe ou não deixa tocar em outro site.');
      if(!x.url) return falta('Não consegui abrir esse link curto do TikTok. Abre ele no navegador e cola o endereço completo.');
      const r=textoRuim(x.titulo); if(r) return falta(`O filtro barrou esse link: ${r}.`);
      diz('Mandando…'); const b=writeBatch(db); b.set(ref,{...base,tipo:l.tipo,url:x.url}); b.set(doc(db,'reactquem',ref.id),quem); await b.commit(); }
    else{ diz('Passando no filtro…'); let b=T.arquivo,n; 
      try{ if(T.tipo==='foto'){ b=await encolhe(b,1920,PARTE); n=await notaFoto(b); } else n=await notaVideo(b,16,barra); }catch(er){ console.warn(er); return falta('Não consegui conferir esse arquivo aqui. Tenta outro, ou outro navegador.'); }
      if(sexual(n,LIM.manda)) return falta('O filtro barrou: parece conteúdo adulto.');
      diz('Mandando…'); barra(0); try{ base.mini=await paraURL(await encolhe(T.tipo==='foto'?b:n.capa,260,14000)); }catch{}
      await gravaMidia(ref,{...base,tipo:T.tipo,mime:T.tipo==='foto'?'image/jpeg':b.type,n:Math.ceil(b.size/PARTE),bytes:b.size},quem,b); }
    P('react-nome',nome); P('react-ultimo',String(Date.now())); $('link').value=$('msg').value=''; T.arquivo=null; $('arqN').textContent='Escolher foto ou vídeo'; mostra(); pinta(); diz(''); T.fim=true; tela();
  }catch(er){ console.warn(er); diz(er.code==='cheio'?'O espaço de fotos e vídeos encheu. Por enquanto, manda por link.':'Não foi. Confere sua internet e tenta de novo.',1); }
  finally{ T.ocupado=false; $('vai').disabled=false; barra(null); } };
$('outro').onclick=()=>{ T.fim=false; tela(); };
async function banido(c){ for(const k of [c.ip,c.ap]) if((await getDoc(doc(db,'reactban',k))).exists()) return T.ban=true; return false; }
meusCodigos().then(async c=>{ if(c&&await banido(c)) tela(); }).catch(()=>{});
const tela=()=>{ const ab=T.aberto; if(T.ban){ for(const i of ['carrega','fim','f','fechado']) $(i).hidden=true; $('ban').hidden=false; return; } $('carrega').hidden=ab!=null; $('fim').hidden=!T.fim; $('f').hidden=T.fim||(!ab&&!T.ocupado); $('fechado').hidden=ab!==false||T.fim||T.ocupado; };
onSnapshot(doc(db,'reactcfg','geral'),d=>{ T.aberto=!!(d.exists()&&d.data().aberto===true); tela(); },()=>{ $('carrega').textContent='Não consegui abrir. Atualiza a página.'; });
