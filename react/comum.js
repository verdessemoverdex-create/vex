/* Verdex React: o que a página de mandar e o feed usam em comum. A configuração do Firebase é pública por natureza: quem protege os dados são as regras do banco. */
import {initializeApp} from '../casa/conta/firebase-app.js';
import {initializeFirestore,memoryLocalCache,doc,getDoc,writeBatch} from '../casa/conta/firebase-firestore.js';
export const app=initializeApp({apiKey:'AIzaSyDxvKfhMRC9PQsb0haV1ZDZUQi76aCStvM',authDomain:'sdb-world.firebaseapp.com',projectId:'sdb-world',storageBucket:'sdb-world.firebasestorage.app',messagingSenderId:'265182660753',appId:'1:265182660753:web:d1ff089e34e7db26479730'});
export const db=initializeFirestore(app,{localCache:memoryLocalCache()});
export const PARTE=900000, MAX=60e6, TETO=600e6;
export const $=i=>document.getElementById(i);
export const mk=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; };
export const NOMES={tiktok:'TikTok',instagram:'Instagram',youtube:'YouTube',foto:'Foto',video:'Vídeo'};

/* ---- links: só TikTok, Instagram e YouTube ---- */
const host=(h,d)=>h===d||h.endsWith('.'+d);
export function leLink(s){
  s=s.trim(); const achou=s.match(/https?:\/\/\S+/i); if(achou) s=achou[0]; else if(/^[\w.-]+\.[a-z]{2,}\//i.test(s)) s='https://'+s;
  let u; try{ u=new URL(s); }catch{ return {erro:'Isso não parece um link.'}; }
  const h=u.hostname.toLowerCase(), p=u.pathname.split('/').filter(Boolean); let m;
  if(!/^https?:$/.test(u.protocol)||u.username||u.port) return {erro:'Só vale link do TikTok, do Instagram ou do YouTube.'};
  if(host(h,'youtube.com')||h==='youtu.be'){
    const curto=p[0]==='shorts', id=h==='youtu.be'?p[0]:p[0]==='watch'?u.searchParams.get('v'):['shorts','live','embed'].includes(p[0])?p[1]:null;
    return /^[\w-]{11}$/.test(id||'')?{tipo:'youtube',url:'https://www.youtube.com/'+(curto?'shorts/':'watch?v=')+id}:{erro:'Esse link do YouTube não é de um vídeo.'};
  }
  if(host(h,'tiktok.com')){
    if((m=u.pathname.match(/^\/@([\w.]{0,30})\/(video|photo)\/(\d{8,25})/))) return {tipo:'tiktok',url:`https://www.tiktok.com/@${m[1]}/${m[2]}/${m[3]}`};
    if(((h==='vm.tiktok.com'||h==='vt.tiktok.com')&&/^\w{5,20}$/.test(p[0]||''))) return {tipo:'tiktok',curto:`https://${h}/${p[0]}/`};
    if(p[0]==='t'&&/^\w{5,20}$/.test(p[1]||'')) return {tipo:'tiktok',curto:`https://www.tiktok.com/t/${p[1]}/`};
    return {erro:'Esse link do TikTok não é de um vídeo.'};
  }
  if(host(h,'instagram.com')){
    if(p[0]==='share') return {erro:'Esse link de compartilhar do Instagram não toca aqui. Abra o post no navegador e copie o endereço de lá.'};
    const i=['p','reel','reels','tv'].includes(p[0])?0:['p','reel','tv'].includes(p[1])?1:-1, t=p[i]==='reels'?'reel':p[i];
    return i>=0&&/^[\w-]{5,40}$/.test(p[i+1]||'')?{tipo:'instagram',url:`https://www.instagram.com/${t}/${p[i+1]}/`}:{erro:'Esse link do Instagram não é de um post nem de um reel.'};
  }
  return {erro:'Só vale link do TikTok, do Instagram ou do YouTube.'};
}
/* título, descrição e hashtags que a própria plataforma informa; abre também o link curto do TikTok */
export async function fichaLink(l){
  if(l.tipo==='instagram') return {url:l.url,titulo:''};
  const fim=l.tipo==='youtube'?'https://www.youtube.com/oembed?format=json&url=':'https://www.tiktok.com/oembed?url=';
  let r; try{ r=await fetch(fim+encodeURIComponent(l.curto||l.url),{signal:AbortSignal.timeout(9000),referrerPolicy:'no-referrer'}); }catch{ return {url:l.url,titulo:'',falhou:true}; }
  if(!r.ok) return {url:l.url,titulo:'',falhou:true,cod:r.status};
  const j=await r.json().catch(()=>({})); let url=l.url;
  if(!url){ const id=String(j.embed_product_id||'').match(/^\d{8,25}$/)?.[0]||String(j.html||'').match(/\/(?:video|photo)\/(\d{8,25})/)?.[1], a=String(j.author_url||'').match(/@([\w.]{1,30})/)?.[1]||''; if(id) url=`https://www.tiktok.com/@${a}/${/\/photo\//.test(j.html||'')?'photo':'video'}/${id}`; }
  return {url,capa:/^https:\/\/[\w.-]+\.(tiktokcdn(-\w+)?\.com|ttwstatic\.com)\//.test(j.thumbnail_url||'')?j.thumbnail_url:'',titulo:[j.title,j.author_name].filter(x=>typeof x==='string').join(' · ').slice(0,400)};
}

/* ---- filtro de texto: palavrão comum passa; pesado, ódio e golpe não ---- */
const LISTA={
  'conteúdo sexual':'sex|sexo|sexy|sexual|sensual|er[ao]tic[ao]s?|nude?ismo|bikini try on|try on haul|lingerie try on|gostosas?|safad[ao]s?|safadeza|tesao|excitad[ao]s?|excitante|transando|transa|trepando|fodendo|foder|fuder|chupando|masturba\\w*|ejacula\\w*|orgasmo|orgia|suruba|threesome|menage|fetiche|bdsm|strip ?tease|stripper|camera prive|acompanhantes?|garota de programa|prostitu\\w*|packs?|packzinho|vazad[ao]s|vazou nudes?|conteudo adulto|adult content|so para adultos|proibidao|sem censura|uncensored|mamilos?|peitos|peitao|peituda|rabuda|bundao|bunduda|xereca|xota|xoxota|ppk|rola grossa|piroca|pinto duro|penis|vagina|anal|boobs?|tits|titties|pussy|dick|cock|blow ?job|hand ?job|cum|milf|horny|naked|nudity|topless|booty|twerk|thirst trap|fansly|xhamster|brasileirinhas|ecchi|futanari|rule34|porno|pornografia|porn|pornhub|xvideos|xnxx|redtube|onlyfans|only fans|privacy|xxx|nudes?|pelad[ao]s?|nua|nudez|hentai|rule ?34|sexo explicito|sex ?tape|camgirl|boquete|punheta|siririca|gozando|buceta|putaria|novinhas?|mais ?18|18 ?mais|nsfw',
  'exploração de menor':'pedofil\\w*|child ?porn|loli(con)?|shota(con)?',
  'ódio':'nazi\\w*|heil hitler|hitler|sieg heil|white power|kkk ku klux|ku klux klan|supremacia branca|macac[ao] pret[ao]|pret[ao] macac[ao]|crioul[ao]s?|viad(o|os|inho|inhos)|traveco|sapatao|retardad[ao]s?|mongoloide|nigg(er|a)s?|fagg?ots?',
  'violência pesada':'gore|decapita\\w*|degola\\w*|esquarteja\\w*|estupr\\w*|tortura|execucao real|morte real|morrendo de verdade|snuff|live ?leak|cadaver(es)?|massacre|chacina',
  'automutilação':'suicid\\w*|se matar|me matar|automutila\\w*|se cortando',
  'droga':'cocaina|crack|lanca ?perfume|metanfetamina|heroina droga|vendo (maconha|droga|bala)',
  'cara de golpe':'pix (em )?dobro|dobr(e|o|amos) (seu|o) pix|ganhe (dinheiro|pix)|dinheiro facil|renda extra|robux (gratis|free)|free robux|v ?bucks (gratis|free)|skins? gratis|gift ?card gratis|free nitro|nitro gratis|jogo do tigrinho|tigrinho|fortune tiger|plataforma pagando|sinais? gratis|cassino|casino|blaze|aviator|clique no link|link na bio|chama no (zap|whats|whatsapp|direct)|grupo vip|investimento garantido|lucro garantido|hack gratis|cartao clonado|infinite money'
};
const REG=Object.entries(LISTA).map(([k,v])=>[k,new RegExp('(^| )('+v+')(?= |$)')]);
const limpo=(s,leet)=>{ s=String(s||'').normalize('NFKD').replace(/[\u0300-\u036f\u200b-\u200f\ufeff]/g,'').toLowerCase(); if(leet) s=s.replace(/[@4]/g,'a').replace(/3/g,'e').replace(/[1!|]/g,'i').replace(/0/g,'o').replace(/[$5]/g,'s').replace(/7/g,'t'); return s.replace(/[^a-z0-9]+/g,' ').trim(); };
const juntaLetras=s=>s.replace(/(^| )((?:[a-z] ){3,}[a-z])(?= |$)/g,(t,a,b)=>a+b.replace(/ /g,''));
export function textoRuim(...t){ const s=t.filter(Boolean).join(' \n '), v=[limpo(s),limpo(s,1)]; v.push(...v.map(juntaLetras),...v.map(x=>x.replace(/([a-z])\1+/g,'$1'))); for(const [k,r] of REG) if(v.some(x=>r.test(x))) return k; return ''; }
export const temLink=s=>/https?:|www\.|\w\.(com|net|org|br|gg|io|me|tv|ly|xyz|link|site|app|shop|bet|vip|online)\b/i.test(s);

/* ---- filtro de imagem: roda no próprio aparelho, nada vai pra outro servidor ---- */
let F=null; const filtro=()=>F??=import('../casa/filtro/foto.js').then(async m=>{ await m.liga(); return m; }).catch(e=>{ F=null; throw e; });
const nota=async el=>{ const m=await filtro(), r=await m.olha(el); return {porn:(r.Porn||0)+(r.Hentai||0),sexy:r.Sexy||0}; };
const pior=(a,b)=>({capa:a.capa,porn:Math.max(a.porn,b.porn),sexy:Math.max(a.sexy,b.sexy)});
const espera=(el,ev,ms=12000)=>new Promise((ok,no)=>{ const t=setTimeout(()=>no(new Error('demorou')),ms); el.addEventListener(ev,()=>{ clearTimeout(t); ok(); },{once:true}); el.addEventListener('error',()=>{ clearTimeout(t); no(new Error('não abriu')); },{once:true}); });
export async function abreImagem(blob){ const u=URL.createObjectURL(blob), i=new Image(); i.src=u; try{ await i.decode(); return i; }finally{ setTimeout(()=>URL.revokeObjectURL(u),2000); } }
export async function notaFoto(blob){ return nota(await abreImagem(blob)); }
export async function notaVideo(blob,n=10,anda){
  const v=document.createElement('video'), u=URL.createObjectURL(blob); v.muted=true; v.playsInline=true; v.preload='auto';
  try{
    let e=espera(v,'loadeddata'); v.src=u; v.load(); await e;
    if(!v.videoWidth) throw new Error('sem imagem');
    if(!isFinite(v.duration)){ e=espera(v,'seeked'); v.currentTime=1e7; await e; }
    const d=isFinite(v.duration)?v.duration:v.currentTime, c=document.createElement('canvas'), k=Math.min(1,480/Math.max(v.videoWidth,v.videoHeight)); c.width=Math.max(1,v.videoWidth*k|0); c.height=Math.max(1,v.videoHeight*k|0); const g=c.getContext('2d',{willReadFrequently:true});
    let r={porn:0,sexy:0}; for(let i=0;i<n;i++){ e=espera(v,'seeked'); v.currentTime=Math.max(.01,d*(i+.5)/n); await e; g.drawImage(v,0,0,c.width,c.height); r=pior(r,await nota(c)); if(i===n>>1) r.capa=await new Promise(k=>c.toBlob(k,'image/jpeg',.8)); anda?.((i+1)/n); }
    return r;
  }finally{ v.removeAttribute('src'); v.load(); URL.revokeObjectURL(u); }
}
/* limites do filtro, de propósito bem apertados: na dúvida, segura. "manda" vale no aparelho de quem envia, "feed" vale antes de aparecer pro Verdex */
export const LIM={manda:{porn:.35,sexy:.6},feed:{porn:.1,sexy:.2}};
export const sexual=(n,l)=>n.porn>l.porn||n.sexy>l.sexy||n.porn+n.sexy>(l.porn+l.sexy)*.9;
/* reduz a foto e tira localização e outros dados escondidos no arquivo */
export async function encolhe(blob,lado,maxBytes,quadrada){
  const i=await abreImagem(blob); let W=i.naturalWidth,H=i.naturalHeight,x=0,y=0; if(quadrada){ const q=Math.min(W,H); x=(W-q)/2; y=(H-q)/2; W=H=q; }
  for(let l=lado;;l*=.8){ const k=Math.min(1,l/Math.max(W,H)), c=document.createElement('canvas'); c.width=Math.max(1,W*k|0); c.height=Math.max(1,H*k|0); const g=c.getContext('2d'); g.fillStyle='#000'; g.fillRect(0,0,c.width,c.height); g.drawImage(i,x,y,W,H,0,0,c.width,c.height); for(const q of [.86,.74,.6]){ const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q)); if(b&&b.size<=maxBytes) return b; } if(l<60) throw new Error('foto grande demais'); }
}
export const paraURL=b=>new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(r.result); r.onerror=no; r.readAsDataURL(b); });
export function avatar(nome,foto){ const a=mk('span','av'); if(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(foto||'')){ const i=mk('img'); i.alt=''; i.src=foto; a.append(i); } else a.textContent=([...nome.trim()][0]||'?').toUpperCase(); return a; }

/* ---- player: toca dentro do site ---- */
const moldura=(src,t)=>{ const f=mk('iframe'); f.title=t; f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen=true; f.referrerPolicy='strict-origin-when-cross-origin'; f.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox'); f.src=src; return f; };
export function player(x){ const l=leLink(x.url); if(l.erro||!l.url||l.tipo!==x.tipo) return null; const u=new URL(l.url);
  if(l.tipo==='youtube'){ const id=u.searchParams.get('v')||u.pathname.split('/')[2]; return moldura(`https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`,'Vídeo do YouTube'); }
  if(l.tipo==='tiktok') return moldura(`https://www.tiktok.com/player/v1/${u.pathname.split('/')[3]}?autoplay=1&loop=1&rel=0&music_info=1&description=1`,'Vídeo do TikTok');
  const f=moldura(l.url+'embed/','Post do Instagram'); f.className='ig'; return f; }
/* ---- baixa o arquivo em pedaços, 4 de cada vez; null = ainda está subindo ---- */
export async function baixaPartes(x,anda){ const P=Array(x.n); let i=0,ok=0,falta=false; await Promise.all([0,1,2,3].map(async()=>{ while(i<x.n&&!falta){ const k=i++, d=await getDoc(doc(db,'react',x.id,'partes',String(k))); if(!d.exists()){ falta=true; return; } P[k]=d.data().b.toUint8Array(); anda?.(++ok/x.n); } })); return falta?null:new Blob(P,{type:x.mime}); }
/* ---- apagar de vez: arquivo, dados de quem mandou e espaço usado ---- */
export async function apagaTudo(x){
  const D=(...p)=>doc(db,...p);
  for(let i=0;i<(x.n||0);i+=20){ const b=writeBatch(db); for(let k=i;k<Math.min(x.n,i+20);k++) b.delete(D('react',x.id,'partes',String(k))); await b.commit(); }
  for(let i=0;;i++) try{ const b=writeBatch(db); if(x.n){ const u=await getDoc(D('reactcfg','uso')); if(u.exists()) b.set(D('reactcfg','uso'),{bytes:Math.max(0,u.data().bytes-x.bytes),ultimo:u.data().ultimo}); } b.delete(D('reactquem',x.id)); b.delete(D('react',x.id)); return await b.commit(); }catch(e){ if(i>=4) throw e; await new Promise(r=>setTimeout(r,300+Math.random()*700)); }
}
/* ---- código do IP e do aparelho, pra banir: o número do IP nunca é guardado ---- */
const marca=async x=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('sdb-world|'+x)))].slice(0,20).map(v=>v.toString(16).padStart(2,'0')).join('');
export async function meusCodigos(){
  let ip='',ap=''; for(const u of ['https://api.ipify.org?format=json','https://api64.ipify.org?format=json']) try{ ip=(await (await fetch(u,{signal:AbortSignal.timeout(4000)})).json()).ip||''; if(ip) break; }catch{}
  try{ ap=localStorage.getItem('react-ap')||''; if(!ap){ ap=crypto.randomUUID(); localStorage.setItem('react-ap',ap); } }catch{ ap=crypto.randomUUID(); }
  return ip?{ip:'i'+await marca(ip.includes(':')?ip.split(':').slice(0,4).join(':'):ip),ap:'a'+await marca('react|'+ap)}:null;
}
