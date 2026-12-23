import {boot,page,enter,errs} from './lib.mjs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const A=await page(b,'A',{ctx:{viewport:{width:640,height:360}}});await A.waitForFunction(()=>window.__sdb,null,{timeout:120000});await enter(A,'Verdex');await w(3000);
await A.evaluate(()=>__sdb.go(12,.02,26.5,.4));await w(5000);
console.log(await A.evaluate(()=>{const L=[];const g={};const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};__sdb.scene.traverse(o=>{if((o.isMesh)&&vis(o)){const q=o.geometry,n=(q.index?q.index.count:q.attributes.position.count)/3*(o.isInstancedMesh?o.count:q.isInstancedBufferGeometry?q.instanceCount:1);const k=o.isInstancedMesh?'inst '+(o.material.name||o.material.type)+' '+o.count+'x'+(q.index?.count/3|0):q.isInstancedBufferGeometry?'ibg '+q.instanceCount:'casa '+(o.parent?.name||o.name).slice(0,8);const e=g[k]??=[0,0];e[0]+=n;e[1]++}});
const R=__sdb.renderer;return Object.entries(g).sort((a,b)=>b[1][0]-a[1][0]).slice(0,30).map(([k,v])=>k+': '+(v[0]|0)+' ('+v[1]+')').join('\n')}));
process.exit()
