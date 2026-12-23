import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const cx=async(v,x={})=>{const c=await b.newContext({viewport:v,permissions:['microphone','camera'],...x});await c.addInitScript(()=>localStorage.setItem('sdb-leve','2'));return c};
const A=await page(b,'A',{context:await cx({width:900,height:500})});await A.waitForFunction(()=>window.__ok,null,{timeout:120000});await enter(A,'Verdex');await A.evaluate(()=>__sdb.abreCall());
const est=()=>A.evaluate(()=>[...document.querySelectorAll('.qd')].map(e=>e.innerText.replace(/\n/g,' ').trim()).join(' | '));
const cel=await cx({width:844,height:390},{hasTouch:true,isMobile:true,deviceScaleFactor:1});
// 1) mesma pessoa abre o link 4 vezes no mesmo celular, sem fechar
const T=[];for(let i=0;i<4;i++){const p=await page(b,'c'+i,{context:cel});await p.waitForFunction(()=>window.__ok,null,{timeout:120000});await enter(p,'Benê');T.push(p);await w(3500);console.log('abriu',i+1,'vez: A vê',await est())}
console.log('abas antigas desligadas',await Promise.all(T.map(p=>p.evaluate(()=>!outraAba.hidden))));await T[0].screenshot({path:'u1.png',timeout:60000});
// 2) mesma pessoa abre em outro navegador (Discord -> Chrome), a antiga fica escondida
await T[3].evaluate(()=>Object.defineProperty(document,'hidden',{get:()=>true,configurable:true}));await w(6000);const o=await page(b,'o',{context:await cx({width:844,height:390},{hasTouch:true,isMobile:true,deviceScaleFactor:1})});await o.waitForFunction(()=>window.__ok,null,{timeout:120000});await enter(o,'benê ');await w(5000);console.log('outro navegador: A vê',await est());
// 3) duas pessoas de verdade com o mesmo nome, as duas olhando: ficam as duas
const d=await page(b,'d',{context:await cx({width:480,height:270})});await d.waitForFunction(()=>window.__ok,null,{timeout:120000});await enter(d,'Benê');await w(5000);console.log('dois Benês de verdade: A vê',await est());
// 4) celular dormiu 45 s e acordou
const antes=await o.evaluate(()=>{window.__p=[...__sdb.people.values()];return __p.length});await o.evaluate(()=>{const D=Date.now.bind(Date);Date.now=()=>D()+45000});await w(12000);console.log('acordou: mesmas ligações',await o.evaluate(()=>[__p.filter(q=>__sdb.people.get(q.id)===q).length,__p.length]),'A vê',await est());
console.log([...new Set(errs)].filter(e=>!/stall|parallel|no image/.test(e)).slice(0,10));process.exit()
