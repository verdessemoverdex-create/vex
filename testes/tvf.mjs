import {boot,page,enter,errs} from './lib.mjs';import {chromium} from 'playwright';
const modo=process.argv[2]||'2', W=+(process.argv[3]||1366),H=+(process.argv[4]||768),pre=process.argv[5]||'f';const w=ms=>new Promise(r=>setTimeout(r,ms));
const o=chromium.launch.bind(chromium);chromium.launch=a=>o({...a,headless:false,args:[...a.args,`--window-size=${W},${H}`,'--window-position=0,0']});
const b=await boot();const c=await b.newContext({viewport:null,permissions:['microphone','camera']});await c.addInitScript(q=>localStorage.setItem('sdb-leve',q),modo);
const A=await page(b,'A',{context:c});await A.waitForFunction(()=>window.__ok,null,{timeout:120000});await enter(A,'Verdex');
const est=n=>A.evaluate(n=>{const c=__sdb.renderer.domElement,t=document.getElementById('tv'),r=t.getBoundingClientRect(),f=t.querySelector('iframe')?.getBoundingClientRect();return n+' janela '+innerWidth+'x'+innerHeight+' canvas '+c.width+'x'+c.height+' css '+c.clientWidth+'x'+c.clientHeight+' ratio '+__sdb.renderer.getPixelRatio().toFixed(2)+' cine '+__sdb.cine.on+' tv '+[r.x,r.y,r.width,r.height].map(Math.round)+' iframe '+(f?[f.x,f.y,f.width,f.height].map(Math.round):'')+' cheia '+!!document.fullscreenElement+' cls '+t.className},n);
await A.evaluate(()=>{__sdb.go(-1,.05,2,Math.PI/2);__sdb.setTv({mode:'yt',vid:'dQw4w9WgXcQ',playing:true,time:0})});await w(+modo?3500:12000);console.log(await est('antes'));await A.screenshot({path:pre+'1.png',timeout:90000});
await A.mouse.click(W/2,H/2);await w(500);await A.evaluate(()=>bigTv.click());await w(400);console.log(await est('0.4s'));await w(+modo?3000:9000);console.log(await est('3s'));await A.screenshot({path:pre+'2.png',timeout:90000});
await A.evaluate(()=>closeTv.click());await w(+modo?3000:15000);console.log(await est('depois'));await A.evaluate(()=>toast.hidden=true);await A.screenshot({path:pre+'3.png',timeout:90000});
console.log([...new Set(errs)].filter(e=>!/stall|parallel/.test(e)).slice(0,6));process.exit()
