import {boot,page,enter,errs} from './lib.mjs';import {chromium} from 'playwright';
const modo=process.argv[2]||'2',pre=process.argv[3]||'f';const w=ms=>new Promise(r=>setTimeout(r,ms));const L=+modo?1:4;
const o=chromium.launch.bind(chromium);chromium.launch=a=>o({...a,headless:false,args:[...a.args,'--window-size=1200,700','--window-position=100,80']});
const b=await boot();const c=await b.newContext({viewport:null,permissions:['microphone','camera']});await c.addInitScript(q=>localStorage.setItem('sdb-leve',q),modo);
const A=await page(b,'A',{context:c});await A.waitForFunction(()=>window.__ok,null,{timeout:120000});await enter(A,'Verdex');
await A.evaluate(()=>{window.__set=0;const r=__sdb.renderer,s=r.setSize.bind(r);r.setSize=(...a)=>{window.__set++;window.__log?.push(a.slice(0,2).join('x'));return s(...a)};window.__log=[]});
const est=n=>A.evaluate(n=>{const c=__sdb.renderer.domElement,t=document.getElementById('tv'),r=t.getBoundingClientRect();return n+' janela '+innerWidth+'x'+innerHeight+' canvas '+c.width+'x'+c.height+' refez '+__log.join(' ')+' cine '+__sdb.cine.on+' tv '+[r.x,r.y,r.width,r.height].map(Math.round)+' cheia '+!!document.fullscreenElement+' cls '+t.className},n);
await A.evaluate(()=>{__sdb.go(-1,.05,2,Math.PI/2);__sdb.setTv({mode:'yt',vid:'dQw4w9WgXcQ',playing:true,time:0})});await w(3500*L);console.log(await est('antes'));await A.screenshot({path:pre+'1.png',timeout:90000});
await A.evaluate(()=>bigTv.click());await w(3000*L);console.log(await est('cheia'));await A.screenshot({path:pre+'2.png',timeout:90000});
// segue a saída quadro a quadro: a TV não pode aparecer fora do lugar
const s=await A.evaluate(async()=>{const L=[];closeTv.click();const t=performance.now();let u='';while(performance.now()-t<2500){const r=document.getElementById('tv').getBoundingClientRect(),k=innerWidth+'x'+innerHeight+' front='+document.getElementById('tv').classList.contains('front')+' tv='+[r.x,r.y,r.width,r.height].map(Math.round)+' canvas='+__sdb.renderer.domElement.width;if(k!==u){L.push(Math.round(performance.now()-t)+'ms '+k);u=k}await new Promise(r=>setTimeout(r,8))}return L});console.log('saída',s.join('\n      '));
await w(2500*L);console.log(await est('depois'));await A.evaluate(()=>toast.hidden=true);await A.screenshot({path:pre+'3.png',timeout:90000});
if(process.argv[4]){ // perde e recupera a placa de vídeo
const e=await A.evaluate(async()=>{const g=__sdb.renderer.getContext(),x=g.getExtension('WEBGL_lose_context');x.loseContext();await new Promise(r=>setTimeout(r,1500));x.restoreContext();return 1});await w(6000*L);await A.screenshot({path:pre+'4.png',timeout:90000})}
console.log([...new Set(errs)].filter(e=>!/stall|parallel/.test(e)).slice(0,6));process.exit()
