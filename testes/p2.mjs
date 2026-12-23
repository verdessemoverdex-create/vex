import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const A=await page(b,'A',{ctx:{viewport:{width:960,height:540}}});await enter(A,'Verdex');await A.waitForTimeout(6000);
await A.evaluate(()=>{toast.hidden=true;__sdb.go(0,.05,4.8,0);__sdb.me.pitch=-.95});await A.waitForTimeout(2500);await A.screenshot({path:'q1.png'});console.log(errs.filter(e=>!/stall/.test(e)));process.exit()
