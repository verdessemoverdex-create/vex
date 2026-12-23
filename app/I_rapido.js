/* ================= ABRIR MAIS RÁPIDO ================= */
/* o filtro forte pesa 12 MB: espera as pessoas aparecerem antes de baixar (até lá vale o leve) */
async function calma(){ await wait(4000); if(SEM3D) return; for(let i=0;i<24;i++){ if(inCall&&[...people.values()].every(p=>p.av?.ready)) return wait(1500); await wait(500); } }
/* arquivos pesados ficam guardados no aparelho */
if('serviceWorker' in navigator&&isSecureContext) setTimeout(async()=>{ try{ await navigator.serviceWorker.register('sw.js'); const r=await navigator.serviceWorker.ready, foi=new Set(), conta2=()=>{ const g=[...new Set(performance.getEntriesByType('resource').map(e=>e.name.split('#')[0]))].filter(u=>!foi.has(u)&&/[?&]v=|\/npm\//.test(u)&&!/app\.js/.test(u)); g.forEach(u=>foi.add(u)); if(g.length) r.active?.postMessage({guarda:g}); }; performance.setResourceTimingBufferSize?.(600); conta2(); if(!navigator.serviceWorker.controller) for(const t of [15e3,45e3,12e4]) setTimeout(conta2,t); }catch(e){ console.warn('guardar no aparelho',e); } },2500);
/* o que o microfone vai usar já vem antes de entrar */
setTimeout(()=>{ for(const u of ['voz/rnnoise_simd.wasm','voz/ruido.js','voz/nivel.js']) fetch(u+'?v='+VER).catch(()=>{}); },300);
/* a casa salva neste aparelho abre junto com a página, e os bonecos de quem costuma vir já ficam prontos */
let casaP=null; const abreCasa=()=>casaP??=casa.abre('sdb'); setTimeout(abreCasa,60);
let vistos=[]; try{ vistos=JSON.parse(store.get('sdb-vistos')||'[]').filter(n=>Number.isInteger(n)&&n>=1&&n<=N_PESSOAS).slice(0,5); }catch{}
function viu(n){ if(vistos[0]===n) return; vistos=[n,...vistos.filter(x=>x!==n)].slice(0,8); store.set('sdb-vistos',JSON.stringify(vistos)); }
setTimeout(async()=>{ if(!SEM3D) for(const n of [...vistos]){ if(n===look.p) continue; await (SL?body(n):rascunho(n)).catch(()=>{}); await wait(60); } },700);
