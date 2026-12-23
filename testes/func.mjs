import {boot,page,enter,errs} from './lib.mjs';import fs from 'fs';const b=await boot();const P=[];const w=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,ms=60000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f().catch(()=>0))return ((Date.now()-t)/1000).toFixed(1)+'s';await w(500)}return 'FALHOU'};
const A=await page(b,'A',{ctx:{viewport:{width:800,height:450}}});await enter(A,'Ana');
// andar por simulação: escada, corredor, quarto, paredes
console.log('andar',await A.evaluate(()=>{const S=__sdb,o={};const walk=(yaw,sec)=>{S.me.yaw=yaw;S.keys.KeyW=true;for(let i=0;i<sec*60;i++)S.step(1/60);S.keys.KeyW=false;return [S.me.x,S.me.y,S.me.z].map(v=>+v.toFixed(2))};
S.go(16.5,.05,8.4,0);o.escada=walk(0,3.2);o.corredor=walk(Math.PI/2,1.5);S.go(-15+1*5+2.5,4.4,0,Math.PI);o.entraQuarto2=walk(Math.PI,1.2);o.paredeQuarto=walk(Math.PI,6);S.go(16.5,4.4,-0.5,0);o.desce=walk(Math.PI,4);S.go(1,.05,5,0);o.saiPorta=walk(Math.PI,2.5);S.go(-8,.05,7,0);o.vidro=walk(Math.PI,3);S.go(12,4.4,1,0);o.contraParede=walk(Math.PI,3);
const free=(x,z,y)=>!S.hits(x,z,y);o.portas=S.rooms.map((r,i)=>{S.go(r.x,4.4,0,0);walk(r.s>0?Math.PI:0,1.1);return +(S.me.z*r.s).toFixed(1)}).join();
o.cadeiras=S.seats.filter(s=>![.8,1,1.2].some(d=>[0,1,2,3,4,5,6,7].some(k=>free(s.x+Math.cos(k*.785)*d,s.z+Math.sin(k*.785)*d,s.y)))).length+' presas de '+S.seats.length;
let stuck=0;for(let n=0;n<12;n++){const x=-1.2+(n%3)*.8,z=3+(n%4)*.8;if(S.hits(x,z,.05))stuck++}o.nasceDentro=stuck;S.hits(-7.2,0,.05)&&(o.tvSpawn='preso');return o}));
const B=await page(b,'B',{ctx:{viewport:{width:800,height:450}}});await enter(B,'Beto');console.log('2 pessoas',await until(async()=>(await A.textContent('#count'))==='2 de 12'));
await B.evaluate(()=>{__sdb.go(-7.2,.05,1.4,Math.PI/2+.0);});await A.evaluate(()=>{__sdb.go(-4.6,.05,-.6,Math.PI/2+.05)});
await A.evaluate(()=>__sdb.go(-6.9,.05,-.3,Math.PI/2));await A.click('#tvBtn');await A.fill('#ytLink','https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3');await A.click('#ytForm button');
console.log('yt em B',await until(async()=>B.evaluate(()=>window.ytm?.v==='dQw4w9WgXcQ')));await w(3000);
await A.evaluate(()=>{__sdb.go(-3.9-.2,.05,-1.8,Math.PI/2-.25)});await w(2500);await A.screenshot({path:'f1.png'});
console.log('tempo',await A.evaluate(()=>[ytm.getCurrentTime(),ytm.vol]),await B.evaluate(()=>[ytm.getCurrentTime(),ytm.vol]));
await A.evaluate(()=>{ytPause.click()});await w(1500);console.log('pausa B',await B.evaluate(()=>ytm.s));
await A.evaluate(()=>{const s=__sdb.seats[2];__sdb.go(s.x-.6,.05,s.z,0)});await A.keyboard.press('e');await B.evaluate(()=>{__sdb.go(-7.6,.05,0,-Math.PI/2);__sdb.me.pitch=-.12});await w(3000);
await B.evaluate(()=>cam.click());await A.evaluate(()=>cam.click());await w(5000);await B.screenshot({path:'f2.png'});
const vol=()=>A.evaluate(()=>[...__sdb.people.values()].map(p=>[+p.gain.gain.value.toFixed(3),Math.round(p.low.frequency.value),+p.level.toFixed(2)]));
console.log('voz perto',await vol());await B.evaluate(()=>__sdb.go(6,.05,0,0));await w(2500);console.log('longe',await vol());await B.evaluate(()=>__sdb.go(-5,4.4,0,0));await w(2500);console.log('andar de cima',await vol());
await B.evaluate(()=>shareScreen.click());await w(5000);console.log('tela',await A.evaluate(()=>[__sdb.tv.mode,tvVideo.videoWidth]),await B.textContent('#toast'));
await B.evaluate(()=>__sdb.go(-7,.05,.9,1.2));await A.keyboard.press('e');await A.evaluate(()=>{__sdb.go(-4.5,.05,1.2,1.57)});await w(3000);await A.screenshot({path:'f3.png'});
const C=await page(b,'C',{ctx:{viewport:{width:640,height:300},hasTouch:true,isMobile:true,userAgent:undefined}});await enter(C,'Caio');console.log('atrasado ve tela',await until(async()=>C.evaluate(()=>__sdb.tv.mode==='screen'&&tvVideo.videoWidth>0)));
await C.evaluate(()=>{__sdb.go(-4.2,.05,-2.5,1.4);third.click()});await C.waitForTimeout(3000);await C.screenshot({path:'f4.png'});
await B.evaluate(()=>leave.click());console.log('B sai',await until(async()=>(await A.textContent('#count'))==='2 de 12'),await A.evaluate(()=>__sdb.tv.mode));
await A.evaluate(()=>{__sdb.go(-1,.05,3,-.9);third.click()});await C.evaluate(()=>{__sdb.go(1.5,.05,2.4,-2.2)});await C.evaluate(()=>document.querySelector('[data-emote="2"]').click());await w(3000);await A.screenshot({path:'f5.png'});
console.log([...new Set(errs)].filter(e=>!/GPU stall/.test(e)).slice(0,20));await b.close();process.exit()
