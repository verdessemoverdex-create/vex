/* Guarda no aparelho os arquivos pesados da casa. Cada um tem a própria versão no endereço (?v=),
   então só baixa de novo o que mudou. A página e o app.js nunca passam por aqui. */
const C='sdb-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{ for(const k of await caches.keys()) if(k.startsWith('sdb-')&&k!==C) await caches.delete(k); await self.clients.claim(); })()));
const serve=u=>u.origin===self.location.origin?u.href.startsWith(self.registration.scope)&&u.searchParams.has('v')&&/^(mundo|pessoas|voz)\//.test(u.href.slice(self.registration.scope.length)):u.hostname==='cdn.jsdelivr.net'&&/^\/npm\/[^/]+@\d+\.\d+\.\d+\//.test(u.pathname);
async function poe(c,u,r){ await c.put(u.href,r); for(const k of await c.keys(u.href,{ignoreSearch:true,ignoreVary:true})) if(k.url!==u.href) await c.delete(k,{ignoreVary:true}); }
self.addEventListener('fetch',e=>{ const q=e.request; if(q.method!=='GET'||q.headers.has('range')) return; const u=new URL(q.url); if(!serve(u)) return;
  e.respondWith((async()=>{ let c=null; try{ c=await caches.open(C); const r=await c.match(u.href,{ignoreVary:true}); if(r) return r; }catch{} const r=await fetch(q); if(c&&r.ok&&r.type!=='opaque') e.waitUntil(poe(c,u,r.clone()).catch(()=>{})); return r; })()); });
/* primeira visita: a página conta o que baixou e isso fica guardado sem baixar outra vez */
self.addEventListener('message',e=>{ if(!Array.isArray(e.data?.guarda)) return; e.waitUntil((async()=>{ const c=await caches.open(C); for(const s of e.data.guarda.slice(0,200)){ try{ const u=new URL(s); if(!serve(u)||await c.match(u.href,{ignoreVary:true})) continue; const r=await fetch(u.href,{mode:'cors',credentials:'same-origin',cache:'force-cache'}); if(r.ok) await poe(c,u,r); }catch{} } })()); });
/* tocar no aviso abre o servidor já na conversa certa */
self.addEventListener('notificationclick',e=>{ e.notification.close(); const c=e.notification.data?.c||''; e.waitUntil((async()=>{ for(const w of await self.clients.matchAll({type:'window',includeUncontrolled:true})) if(w.url.startsWith(self.registration.scope)){ await w.focus(); return w.postMessage({abre:c}); } return self.clients.openWindow(self.registration.scope); })()); });
