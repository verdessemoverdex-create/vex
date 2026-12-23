import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const p=await page(b,0);await p.waitForTimeout(6000);await p.screenshot({path:'s0.png'});await enter(p,'Verdex');
const V=[['s1',-1.5,.05,3.2,1.3,-.02],['s2',2,.05,6,-.7,-.05],['s3',2,.05,22,.25,.05],['s4',-9.5,4.4,2.2,3.4,-.15],['s5',14,4.4,0,1.57,-.05],['s6',13,.05,8.2,-1.0,.1]];
for(const [n,x,y,z,w,pi] of V){await p.evaluate(([x,y,z,w,pi])=>{__sdb.go(x,y,z,w);__sdb.me.pitch=pi;document.getElementById('toast').hidden=true},[x,y,z,w,pi]);await p.waitForTimeout(2500);await p.screenshot({path:n+'.png'})}
console.log(await p.evaluate(()=>JSON.stringify(__sdb.renderer.info.render)),[...new Set(errs)].slice(0,8));process.exit()
