import {db,$,mk,textoRuim,temLink,notaFoto,encolhe,paraURL,LIM,sexual,meusCodigos} from '../react/comum.js?v=3';
import {doc,getDoc,collection,writeBatch,serverTimestamp,onSnapshot} from '../casa/conta/firebase-firestore.js';
import {roda,corDaCapa} from './roda.js?v=2';
import {busca,som} from './catalogo.js?v=2';
const G=k=>{ try{ return localStorage.getItem(k)||''; }catch{ return ''; } }, P=(k,v)=>{ try{ localStorage.setItem(k,v); }catch{} };
const T={foto:G('react-foto'),m:null,aberto:null,ban:false,fim:false,ocupado:false}, R=roda($('pet')), A=som();
const PAUSA='<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>', PLAY='<svg viewBox="0 0 24 24"><path d="M8 4l12 8-12 8z"/></svg>';
for(const e of ['Funk','Trap','Rap','Sertanejo','Pagode','Samba','Piseiro','Forró','Axé','MPB','Pop','Rock','Metal','Eletrônica','Phonk','Reggae','R&B','K-pop','Gospel','Jazz','Clássica']) $('estilos').append(mk('option','',e));
$('nome').value=G('react-nome'); $('estilo').value=G('musica-estilo');
const diz=t=>{ $('st').textContent=t; };
/* o disco mostra a capa; a foto fica do lado do nome */
function disco(){ const c=T.m?.capa||'', d=$('disco'); d.replaceChildren(); R.capa(c).then(ok=>{ if(ok||c!==(T.m?.capa||'')) return; const i=mk('img','gira'); i.alt=''; i.src=c; d.replaceChildren(i); }); }
function minhaFoto(){ if(!T.foto) return; const i=mk('img'); i.alt=''; i.src=T.foto; $('fotoV').replaceChildren(i); }
const marca=()=>{ const v=!A.el().paused; for(const b of $('achou').querySelectorAll('button')){ const e=b.m===T.m; b.ariaPressed=String(e); b.lastChild.innerHTML=e&&v?PAUSA:PLAY; } };
A.onmuda=()=>{ const v=!!T.m&&!A.el().paused; $('roda').classList.toggle('tocando',v); R.som(A.analisador); R.toca(v); marca(); };
for(const e of ['pointerup','keydown']) addEventListener(e,()=>A.acorda(),{once:true});
$('cara').onchange=async e=>{ const a=e.target.files[0]; e.target.value=''; if(!a) return; diz('Conferindo sua foto…'); try{ const b=await encolhe(a,240,21000,true); if(sexual(await notaFoto(b),LIM.manda)) return diz('O filtro barrou essa foto. Escolhe outra.'); T.foto=await paraURL(b); P('react-foto',T.foto); diz(''); minhaFoto(); }catch{ diz('Não deu pra abrir essa foto. Tenta outra.'); } };
/* ---- escreveu a música, ela já toca; as outras parecidas ficam embaixo pra trocar ---- */
let vez=0,tB; const limpa=()=>{ T.m=null; A.para(); disco(); };
$('q').addEventListener('input',()=>{ diz(''); clearTimeout(tB); const q=$('q').value.trim(), n=++vez; if(q.length<2){ $('achou').hidden=true; limpa(); R.cor(155); return; }
  tB=setTimeout(async()=>{ let L; try{ L=await busca(q); }catch{ L=null; } if(n!==vez) return; const u=$('achou'); u.hidden=false; if(!L?.length){ limpa(); const l=mk('li'); l.append(mk('p','',L?'Não achei essa. Tenta com o nome do cantor junto.':'A busca não respondeu. Tenta de novo.')); return u.replaceChildren(l); }
    u.replaceChildren(...L.map(m=>{ const l=mk('li'), b=mk('button'), i=mk('img'), t=mk('span'); b.type='button'; b.m=m; i.alt=''; if(m.capa) i.src=m.capa.replace('600x600','120x120').replace('1000x1000','120x120'); t.append(mk('b','corta',m.titulo),mk('small','corta',m.artista)); b.append(i,t,mk('span')); b.onclick=()=>{ if(T.m!==m) escolhe(m); else if(m.previa) A.el().paused?A.segue().catch(()=>{}):A.para(); }; l.append(b); return l; }));
    if(T.m&&T.m.f===L[0].f&&T.m.id===L[0].id){ u.querySelector('button').m=T.m; marca(); } else escolhe(L[0]); },600); });
$('q').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); $('q').blur(); } });
function escolhe(m){ T.m=m; diz(''); disco(); marca(); if(m.previa) A.toca(m.previa).catch(()=>A.onmuda()); else A.para(); corDaCapa(m.capa).then(h=>{ if(T.m===m) R.cor(h); }); }
function larga(){ vez++; clearTimeout(tB); $('q').value=''; $('achou').hidden=true; limpa(); R.cor(155); }
/* ---- manda ---- */
async function banido(c){ for(const k of [c.ip,c.ap]) if((await getDoc(doc(db,'reactban',k))).exists()) return T.ban=true; return false; }
$('f').onsubmit=async e=>{ e.preventDefault(); if(T.ocupado||!T.aberto) return; const nome=$('nome').value.replace(/\s+/g,' ').trim(), estilo=$('estilo').value.replace(/\s+/g,' ').trim(), m=T.m, falta=(t,i)=>{ diz(t); if(i) $(i).focus(); };
  if(!nome) return falta('Coloca seu nome.','nome'); if(!estilo) return falta('Coloca o estilo que você mais ouve.','estilo'); if(!m) return falta('Escreve o nome da sua música.','q');
  if(temLink(nome)||temLink(estilo)) return falta('Não pode ter link aqui.',temLink(nome)?'nome':'estilo'); if(textoRuim(nome)) return falta('O filtro barrou esse nome. Troca as palavras.','nome'); if(textoRuim(estilo)) return falta('O filtro barrou esse estilo. Troca as palavras.','estilo');
  const passou=Date.now()-(+G('musica-ultimo')||0); if(passou>=0&&passou<15000) return falta(`Espera ${Math.ceil((15000-passou)/1000)} segundos pra mandar outra.`);
  T.ocupado=true; $('vai').disabled=true; $('vai').textContent='Mandando…'; diz('');
  try{ const cod=await meusCodigos(); if(!cod) return falta('Não consegui conferir seu acesso. Desliga o bloqueador de anúncio ou a VPN e tenta de novo.'); if(await banido(cod)) return;
    const r=doc(collection(db,'musica')), {previa,...mus}=m, b=writeBatch(db); b.set(r,{nome,estilo,foto:T.foto||'',mus,visto:false,t:serverTimestamp()}); b.set(doc(db,'musicaquem',r.id),{...cod,t:serverTimestamp()}); await b.commit();
    P('react-nome',nome); P('musica-estilo',estilo); P('musica-ultimo',String(Date.now())); T.fim=true; A.para();
  }catch(er){ console.warn(er); diz('Não foi. Confere sua internet e tenta de novo.'); }
  finally{ T.ocupado=false; tela(); } };
$('outra').onclick=()=>{ T.fim=false; larga(); tela(); };
/* o campo da música aparece sempre: dá pra escrever e ouvir antes de abrir; só o botão de mandar espera */
const tela=()=>{ const q=T.ban?'ban':T.fim?'fim':'f'; for(const i of ['ban','fim','f']) $(i).hidden=i!==q; if(q==='ban') A.para(); if(!T.ocupado){ $('vai').disabled=!T.aberto; $('vai').textContent=T.aberto?'Mandar':T.aberto==null?'Abrindo…':'Libera durante a live'; } };
onSnapshot(doc(db,'musicacfg','geral'),d=>{ T.aberto=d.exists()&&d.data().aberto===true; tela(); },()=>{ T.aberto=false; tela(); });
meusCodigos().then(async c=>{ if(c&&await banido(c)) tela(); }).catch(()=>{}); minhaFoto(); tela();
