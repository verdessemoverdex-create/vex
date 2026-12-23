import {boot,page,enter,errs} from './lib.mjs';const b=await boot();
for(const [n,w,h] of [['d1',844,390],['d2',740,340]]){const A=await page(b,'A',{ctx:{viewport:{width:w,height:h},hasTouch:true,isMobile:true}});await A.waitForFunction(()=>window.__ok,null,{timeout:120000});await A.waitForTimeout(9000);await A.screenshot({path:n+'.png'});await A.close()}
const A=await page(b,'A',{ctx:{viewport:{width:1280,height:720}}});await A.waitForFunction(()=>window.__ok,null,{timeout:120000});await A.waitForTimeout(9000);await A.screenshot({path:'d3.png'});
process.exit()
