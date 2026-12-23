import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const A=await page(b,'A',{ctx:{viewport:{width:960,height:540}}});await enter(A,'Verdex');
console.log(await A.evaluate(()=>{const S=__sdb,o={};const walk=(yaw,sec,fps=60)=>{S.me.yaw=yaw;S.keys.KeyW=true;for(let i=0;i<sec*fps;i++)S.step(1/fps);S.keys.KeyW=false;return [S.me.x,S.me.y,S.me.z].map(v=>+v.toFixed(2))};
S.go(16.5,.05,8.4,0);o.sobe=walk(0,3.2);S.go(16.5,S.UP,-.5,0);o.desce=walk(Math.PI,4);S.keys.ShiftLeft=true;S.go(16.5,.05,8.4,0);o.sobeCorrendo=walk(0,1.9,20);S.go(16.5,S.UP,-.5,0);o.desceCorrendo=walk(Math.PI,3,20);S.keys.ShiftLeft=false;
o.portas=S.rooms.map(r=>{S.go(r.x,S.UP,0,0);walk(r.s>0?Math.PI:0,1.1);return +(S.me.z*r.s).toFixed(1)}).join();o.nasce=0;for(let n=1;n<13;n++){const a=n*2.618;if(S.hits(Math.sin(a)*1.7,4.8+Math.cos(a)*1.7,.05))o.nasce++}return o}));
const C=await page(b,'C',{ctx:{viewport:{width:360,height:740},hasTouch:true,isMobile:true}});await enter(C,'Amigo');await w(5000);await C.screenshot({path:'n1.png'});
console.log('em pé:',await C.isVisible('#deitar'),await C.isVisible('#deitarBtn'));
await C.setViewportSize({width:740,height:360});await w(5000);console.log('deitado:',!(await C.isVisible('#deitar')),await C.textContent('#count'));await C.screenshot({path:'n2.png'});
await A.evaluate(()=>{__sdb.go(-1.2,.05,0,Math.PI/2);tvBtn.click();ytLink.value='https://youtu.be/dQw4w9WgXcQ';ytForm.requestSubmit()});await C.evaluate(()=>__sdb.go(-6.7,.05,1.5,Math.PI/2));await w(6000);await A.evaluate(()=>toast.hidden=true);await A.screenshot({path:'n3.png'});await C.screenshot({path:'n4.png'});
await C.tap('#fullTv');await w(2500);await C.screenshot({path:'n5.png'});console.log('celular tela cheia',await C.evaluate(()=>[tv.className,!!document.fullscreenElement,ytm.vol]));
await C.tap('#tvMic');await w(500);console.log('mudo',await C.textContent('#tvMic'));await C.tap('#closeTv');await w(1500);console.log('voltou',await C.evaluate(()=>[tv.className,tvBar.hidden]));
await A.click('#fullTv');await w(2000);console.log('pc',await A.evaluate(()=>[tv.className,!!document.fullscreenElement]));await A.click('#closeTv');await w(1500);console.log('pc volta',await A.evaluate(()=>[tv.className,!!document.fullscreenElement,tv.style.visibility]));
for(const [n,x,y,z,yaw,p] of [['n6',2,.05,7,-.75,.06],['n7',2,.05,23,.2,.08],['n8',14,5.8,0,1.57,0]]){await A.evaluate(a=>{__sdb.go(...a.slice(0,4));__sdb.me.pitch=a[4]},[x,y,z,yaw,p]);await w(2500);await A.screenshot({path:n+'.png'})}
console.log(errs.filter(e=>!/stall/.test(e)).slice(0,8));process.exit()
