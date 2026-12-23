import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const A=await page(b,'A',{ctx:{viewport:{width:800,height:450}}});await A.waitForFunction(()=>window.__ok,null,{timeout:120000});await enter(A,'Verdex');
const B=await page(b,'B',{ctx:{viewport:{width:200,height:112}}});await B.waitForFunction(()=>window.__ok,null,{timeout:120000});await enter(B,process.argv[3]||'Benê');await A.waitForFunction(()=>__sdb.people.size===1,null,{timeout:60000});
const V=JSON.parse(process.argv[2]);let i=0;
for(const [n,evB,x,y,z,yaw,p,evA] of V){await B.evaluate(e=>(0,eval)(e),evB);await A.evaluate(([x,y,z,yaw,p,ev])=>{__sdb.go(x,y,z,yaw);__sdb.me.pitch=p;if(ev)(0,eval)(ev)},[x,y,z,yaw,p,evA]);await w(1200);const f0=await A.evaluate(()=>__sdb.renderer.info.render.frame);for(let k=0;k<60;k++){await w(300);if(await A.evaluate(()=>__sdb.renderer.info.render.frame)>f0+(i?22:55))break}i++;await A.evaluate(()=>toast.hidden=true);await A.screenshot({path:n+'.png'})}
console.log([...new Set(errs)].filter(e=>!/stall|no image data/.test(e)).slice(0,10));process.exit()
