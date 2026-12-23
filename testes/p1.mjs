import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const A=await page(b,'A',{ctx:{viewport:{width:960,height:540}}});await w(9000);await A.screenshot({path:'q0.png'});await enter(A,'Verdex');
const B=await page(b,'B',{ctx:{viewport:{width:480,height:270}}});await B.fill('#name','Gabs');await enter(B,'Gabs');await w(6000);
await A.evaluate(()=>{toast.hidden=true;__sdb.go(0,.05,4.8,0);__sdb.me.pitch=-1.15});await w(2500);await A.screenshot({path:'q1.png'});
await B.evaluate(()=>{__sdb.go(0,.05,2.6,Math.PI)});await A.evaluate(()=>{__sdb.go(0,.05,4.8,0);__sdb.me.pitch=-.12});await w(5000);await A.screenshot({path:'q2.png'});
await A.evaluate(()=>cam.click());await B.evaluate(()=>cam.click());await w(7000);await A.evaluate(()=>toast.hidden=true);await A.screenshot({path:'q3.png'});
await B.evaluate(()=>{const s=__sdb.seats.find(s=>s.y===0&&s.x<-5&&s.x>-6&&Math.abs(s.z)<.3);__sdb.go(s.x-.7,.05,s.z,1.57);cam.click()});await w(1500);await B.evaluate(()=>hint.click());await A.evaluate(()=>{__sdb.go(-7.6,.05,-.6,-1.2);__sdb.me.pitch=-.25});await w(4000);await A.screenshot({path:'q4.png'});
await A.evaluate(()=>{third.click();__sdb.go(-1,.05,3,.8);__sdb.keys.KeyW=true});await w(1500);await A.screenshot({path:'q5.png'});await A.evaluate(()=>{__sdb.keys.KeyW=false});
console.log(await B.evaluate(()=>[__sdb.me.sit,[...__sdb.people.values()][0].level]),errs.filter(e=>!/stall/.test(e)).slice(0,8));process.exit()
