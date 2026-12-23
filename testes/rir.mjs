import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const A=await page(b,'A',{ctx:{viewport:{width:560,height:360}}});await A.waitForFunction(()=>window.__ok,null,{timeout:120000});await enter(A,'Verdex');
const B=await page(b,'B',{ctx:{viewport:{width:200,height:112}}});await B.waitForFunction(()=>window.__ok,null,{timeout:120000,polling:500});await enter(B,'Bruno');const t0=Date.now();
await A.waitForFunction(()=>__sdb.people.size===1,null,{timeout:60000});
for(let i=0;i<60;i++){const s=await A.evaluate(()=>{const p=[...__sdb.people.values()][0];return [!!p.av,p.av?.g?.visible,p.av?.body?.visible,__sdb.renderer.info.render.frame]});if(i%4==0||s[0])console.log(((Date.now()-t0)/1000).toFixed(1),JSON.stringify(s));if(s[0])break;await w(500)}
console.log(await A.evaluate(()=>{const p=[...__sdb.people.values()][0];return Object.keys(p)+' | '+Object.keys(p.av||{})}));
await B.evaluate(()=>__sdb.go(0,.05,3.2,3.14));await A.evaluate(()=>{__sdb.go(0,.05,4.15,0);__sdb.me.pitch=.02;toast.hidden=true});await w(9000);
await A.screenshot({path:'r0.png'});
await B.evaluate(()=>document.querySelector('[data-emote="7"]').click());for(let i=1;i<6;i++){await w(700);console.log(await A.evaluate(()=>{const p=[...__sdb.people.values()][0];return JSON.stringify([p.emote,Object.entries(p.av.act).filter(([k,a])=>a?.getEffectiveWeight?.()>.02).map(([k,a])=>k+a.getEffectiveWeight().toFixed(2)).join(),p.av.v])}));await A.screenshot({path:'r'+i+'.png'})}
console.log([...new Set(errs)].filter(e=>!/stall|no image data/.test(e)).slice(0,10));process.exit()
