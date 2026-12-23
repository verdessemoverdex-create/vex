import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const cx=async(v,sl)=>{const c=await b.newContext({viewport:v,permissions:['microphone','camera']});await c.addInitScript(q=>localStorage.setItem('sdb-leve',q),sl);return c};
const A=await page(b,'A',{context:await cx({width:640,height:360},'2')}),B=await page(b,'B',{context:await cx({width:640,height:360},'2')});
for(const [p,n] of [[A,'Verdex'],[B,'Benê']]){await p.waitForFunction(()=>window.__ok,null,{timeout:120000});await enter(p,n)}
await A.waitForFunction(()=>[...__sdb.people.values()].some(p=>p.av&&p.stream),null,{timeout:90000,polling:500});
await A.keyboard.press('k');await w(700);console.log('tecla K abre',await A.evaluate(()=>!call.hidden));
await A.evaluate(()=>{navigator.mediaDevices.getDisplayMedia=async()=>{const c=document.createElement('canvas');c.width=1280;c.height=720;const g=c.getContext('2d');let n=0;setInterval(()=>{g.fillStyle='#24476b';g.fillRect(0,0,1280,720);g.fillStyle='#fff';g.font='700 90px sans-serif';g.fillText('Tela '+n++,180,360)},100);return c.captureStream(20)};telaBtn.click()});await w(7000);
await B.evaluate(()=>{toast.hidden=true;__sdb.go(-1,2,Math.PI,0)});await w(2500);await B.screenshot({path:'x1.png',timeout:60000});
await A.evaluate(()=>telaBtn.click());await w(3000);console.log('parou: quadros de tela em A',await A.evaluate(()=>document.querySelectorAll('.qd.tl').length),'botão',await A.evaluate(()=>telaBtn.dataset.l));
await B.keyboard.press('k');await w(1500);console.log('B na call vê',await B.evaluate(()=>[...document.querySelectorAll('.qd b')].map(e=>e.textContent).join(' | ')));
await A.keyboard.press('k');await w(1200);console.log('K volta',await A.evaluate(()=>call.hidden));const p0=await A.evaluate(()=>[__sdb.camera.position.x,__sdb.camera.position.z]);await A.keyboard.down('w');await w(1500);await A.keyboard.up('w');console.log('andou',await A.evaluate(p=>Math.hypot(__sdb.camera.position.x-p[0],__sdb.camera.position.z-p[1]).toFixed(2),p0));
await A.close();await w(14000);console.log('A saiu, B vê',await B.evaluate(()=>[...document.querySelectorAll('.qd b')].map(e=>e.textContent).join(' | ')));
console.log([...new Set(errs)].filter(e=>!/stall|no image data|parallel/.test(e)).slice(0,8));process.exit()
