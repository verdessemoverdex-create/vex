import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const A=await page(b,'A',{ctx:{viewport:{width:960,height:540}}});try{await A.waitForFunction(()=>window.__ok,null,{timeout:90000})}catch(e){console.log('nao carregou',errs.slice(0,12));process.exit()}await enter(A,process.argv[3]||'Verdex');
const V=JSON.parse(process.argv[2]);
for(const [n,x,y,z,yaw,p,ev] of V){await A.evaluate(([x,y,z,yaw,p,ev])=>{__sdb.go(x,y,z,yaw);__sdb.me.pitch=p;toast.hidden=true;if(ev)(0,eval)(ev)},[x,y,z,yaw,p,ev]);const f0=await A.evaluate(()=>__sdb.renderer.info.render.frame);for(let i=0;i<60;i++){await w(400);if(await A.evaluate(()=>__sdb.renderer.info.render.frame)>f0+34)break}await A.evaluate(()=>toast.hidden=true);await A.screenshot({path:n+'.png'})}
console.log(await A.evaluate(()=>JSON.stringify([__sdb.renderer.info.render,__sdb.renderer.info.memory])),[...new Set(errs)].filter(e=>!/stall/.test(e)).slice(0,10));process.exit()
