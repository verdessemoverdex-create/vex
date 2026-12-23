import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));const o={ctx:{viewport:{width:800,height:450}}};
const A=await page(b,'A',o);await enter(A,'Ana');const B=await page(b,'B',o);await w(5000);
await B.evaluate(()=>{document.querySelector('[data-look=body]').children[1].click();document.querySelector('[data-look=hair]').children[2].click();document.querySelector('[data-look=hairColor]').children[1].click();document.querySelector('[data-look=shirt]').children[2].click()});await w(2500);await B.screenshot({path:'v1.png'});await enter(B,'Bia');
await w(8000);await A.evaluate(()=>__sdb.go(-7,.05,0,Math.PI/2));
for(const [n,x,y,z] of [['1.5m',-7,.05,1.5],['5m',-2,.05,.0],['10m',3,.05,1],['20m',12,.05,1],['quarto acima',-7.5,4.4,3]]){await B.evaluate(a=>__sdb.go(...a),[x,y,z,0]);await w(3500);console.log(n,await A.evaluate(()=>{const p=[...__sdb.people.values()][0];return [p.gain.gain.value.toFixed(2),p.low.frequency.value|0,p.level.toFixed(2)]}))}
await A.evaluate(()=>prox.checked=false);await w(2500);console.log('sem aproximação',await A.evaluate(()=>[...__sdb.people.values()][0].gain.gain.value.toFixed(2)));
await B.evaluate(()=>{const s=__sdb.seats.find(s=>s.x<-8&&s.z<-4);__sdb.go(s.x,.05,s.z+.6,0);hint.click()});await A.evaluate(()=>{__sdb.go(-7,.05,-2.2,.75);__sdb.me.pitch=-.12});await w(4000);await A.screenshot({path:'v2.png'});
console.log(errs.filter(e=>!/stall/.test(e)));process.exit()
