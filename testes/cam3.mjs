import {boot,page,enter,errs} from './lib.mjs';import fs from 'fs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const A=await page(b,'A',{ctx:{viewport:{width:960,height:540}}});await A.waitForFunction(()=>window.__ok,null,{timeout:120000});await enter(A,'Verdex');await w(4000);
const S=async n=>{await A.evaluate(()=>toast.hidden=true);await A.screenshot({path:n+'.png'})};
console.log(await A.evaluate(()=>{const s=__sdb;return JSON.stringify([s.cam3.x,s.cam3.y,s.cam3.z])}));
await A.evaluate(()=>{__sdb.go(-7.2,.05,.55,1.57);__sdb.me.pitch=-.35});await w(6000);await S('k1');
console.log('dica',await A.evaluate(()=>hint.textContent));
await A.evaluate(()=>{__sdb.go(-6.9,.05,-2.9,.9);document.querySelector('#irCam').click()});await w(300);await A.evaluate(()=>{camPega.click();popCam.hidden=true;__sdb.go(0,.05,4,.6)});await w(9000);await S('k2');
await A.evaluate(()=>camSelf.click());await w(7000);await S('k3');
await A.evaluate(()=>{third.click()});await w(5000);await S('k4');await A.evaluate(()=>{third.click();camSelf.click()});
await A.evaluate(()=>{__sdb.go(4.6,.05,1.1,0);__sdb.me.pitch=-.45});await w(3000);console.log(await A.evaluate(()=>{visApoia.click();return JSON.stringify([__sdb.cam3.x,__sdb.cam3.y,__sdb.cam3.z,__sdb.cam3.by])}));await w(4000);await S('k5');
console.log([...new Set(errs)].filter(e=>!/stall|no image data|parallel/.test(e)).slice(0,10));process.exit()
