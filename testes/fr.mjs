import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const A=await page(b,'A',{ctx:{viewport:{width:640,height:360}}});await A.waitForFunction(()=>window.__sdb,null,{timeout:120000});await enter(A,'Verdex');await w(4000);
await A.evaluate(()=>__sdb.go(12,.02,26.5,.4));await w(9000);
console.log(await A.evaluate(async()=>{const R=__sdb.renderer;R.info.autoReset=false;const o=[];for(let k=0;k<14;k++){R.info.reset();const t=performance.now();await new Promise(r=>requestAnimationFrame(r));o.push([R.info.render.calls,R.info.render.triangles/1000|0,performance.now()-t|0].join('/'))}return o.join('  ')}));process.exit()
