import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const cx=await b.newContext({viewport:{width:640,height:360},permissions:['microphone','camera']});await cx.addInitScript(q=>localStorage.setItem('sdb-leve',q),process.argv[2]);const A=await page(b,'A',{context:cx});await A.waitForFunction(()=>window.__sdb,null,{timeout:120000});await enter(A,'Verdex');await w(1500);
for(const [n,x,y,z,yaw] of [['sala',0,.05,5.5,.9],['jardim',12,.02,26.5,.4],['quarto1',-13.6,6.1,2.3,3.49],['mar',-14,.02,24,2.4]]){
 await A.evaluate(([x,y,z,yaw])=>{__sdb.go(x,y,z,yaw)},[x,y,z,yaw]);await w(2500);
 const r=await A.evaluate(async()=>{const R=__sdb.renderer,g=R.getContext();let c=0,t=0,tri=0;const o=R.render.bind(R);R.info.autoReset=false;const px=new Uint8Array(4);
  await new Promise(r=>requestAnimationFrame(r));R.info.reset();const n0=performance.now();let k=0;while(k<8){await new Promise(r=>requestAnimationFrame(r));g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);k++}
  const ms=(performance.now()-n0)/k;return {ms:ms|0,calls:R.info.render.calls/k|0,tri:R.info.render.triangles/k|0,pr:R.getPixelRatio(),on:window.__sdb.cine?.on}});
 console.log(n,JSON.stringify(r))}
process.exit()
