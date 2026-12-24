/* acha a música pelo nome. Primeiro no catálogo da Apple; se ela não responder, no da Deezer. Os dois são abertos e não pedem chave */
const jsonp=(u,par)=>new Promise((ok,no)=>{ const f='mus'+Math.random().toString(36).slice(2), s=document.createElement('script'), fim=()=>{ clearTimeout(t); s.remove(); window[f]=()=>{}; }, t=setTimeout(()=>{ fim(); no(new Error('demorou')); },8000); window[f]=j=>{ fim(); ok(j); }; s.onerror=()=>{ fim(); no(new Error('sem resposta')); }; s.src=u+'&'+par+'='+f; document.head.append(s); });
const apple=(c,q)=>{ const u=`https://itunes.apple.com/${c}?country=BR&${q}`; return fetch(u,{signal:AbortSignal.timeout(6000),referrerPolicy:'no-referrer'}).then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).catch(()=>jsonp(u,'callback')); };
const deezer=c=>jsonp(`https://api.deezer.com/${c}${c.includes('?')?'&':'?'}output=jsonp`,'callback').then(j=>{ if(j.error) throw new Error(j.error.message); return j; });
const T=(s,n)=>String(s||'').replace(/\s+/g,' ').trim().slice(0,n);
export const CAPA=/^https:\/\/([\w-]+\.mzstatic\.com|[\w-]+\.dzcdn\.net|e-cdns-images\.dzcdn\.net)\/[\w\-./%]+$/;
const url=(s,r)=>r.test(s||'')?s:'', SOM=/^https:\/\/[\w.-]+\.(apple\.com|mzstatic\.com|dzcdn\.net)\//;
const daApple=x=>({f:'a',id:String(x.trackId),titulo:T(x.trackName,150),artista:T(x.artistName,150),album:T(x.collectionName,150),capa:url(String(x.artworkUrl100||'').replace(/\/\d+x\d+bb/,'/600x600bb'),CAPA),ano:+String(x.releaseDate||'').slice(0,4)||0,dur:Math.round((x.trackTimeMillis||0)/1000),genero:T(x.primaryGenreName,40),previa:url(x.previewUrl,SOM)});
const daDeezer=x=>({f:'d',id:String(x.id),titulo:T(x.title,150),artista:T(x.contributors?.length?x.contributors.map(c=>c.name).join(', '):x.artist?.name,150),album:T(x.album?.title,150),capa:url(x.album?.cover_xl||x.album?.cover_big,CAPA),ano:+String(x.release_date||'').slice(0,4)||0,dur:x.duration|0,genero:'',previa:url(x.preview,SOM)});
export async function busca(q){ let a; try{ a=(await apple('search','media=music&entity=song&limit=12&term='+encodeURIComponent(q))).results.filter(x=>x.trackId&&x.trackName).map(daApple); }catch{} if(!a?.length) a=(await deezer('search?limit=12&q='+encodeURIComponent(q))).data.map(daDeezer);
  const v=new Set(); return a.filter(x=>{ const k=(x.titulo+'|'+x.artista).toLowerCase(); return !v.has(k)&&v.add(k); }).slice(0,4); }
/* no seu link a ficha é buscada de novo pelo código, então ninguém consegue inventar o nome de uma música */
export async function ficha(m){ if(m.f==='a'){ const x=(await apple('lookup','id='+m.id)).results.find(x=>x.trackId); if(!x) throw new Error('sumiu'); return daApple(x); } return daDeezer(await deezer('track/'+m.id)); }
export const tempo=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
/* toca a prévia passando pelo analisador; se o servidor do som não deixar ler, toca do mesmo jeito, só sem a leitura */
export function som(){ const a=new Audio(); a.crossOrigin='anonymous'; a.preload='auto'; let cx,an,cru=null; const liga=()=>{ if(!cx){ cx=new (window.AudioContext||window.webkitAudioContext)(); an=cx.createAnalyser(); an.fftSize=2048; an.smoothingTimeConstant=.72; cx.createMediaElementSource(a).connect(an); an.connect(cx.destination); } cx.resume(); }, S={onmuda:()=>{},
  el:()=>cru||a, get analisador(){ return cru?null:an; },
  /* o celular só libera som depois de um toque: aproveita o primeiro pra destravar */
  acorda(){ liga(); if(!a.src){ a.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; a.play().catch(()=>{}); } },
  async toca(u){ liga(); cru?.pause(); cru=null; a.src=u; try{ await a.play(); }catch(e){ if(e.name==='AbortError'||e.name==='NotAllowedError') throw e; cru=new Audio(u); cru.onplay=cru.onpause=cru.onended=()=>S.onmuda(); await cru.play(); } S.onmuda(); },
  para(){ S.el().pause(); }, segue(){ cx?.resume(); return S.el().play(); } }; a.onplay=a.onpause=a.onended=()=>S.onmuda(); return S; }
