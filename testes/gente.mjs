import {boot,page,enter,errs} from './lib.mjs';import fs from 'fs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const A=await page(b,'A',{slow:true,ctx:{viewport:{width:640,height:400}}});await A.waitForFunction(()=>window.__ok,null,{timeout:120000,polling:300});await enter(A,'Verdex');
const cenas=JSON.parse(process.argv[2]);let i=0;
for(const c of cenas){await A.evaluate(async c=>{const S=__sdb;for(const o of(window.__cs||[]))S.scene.remove(o.av.g);window.__cs=[];S.myAv().g.visible=false;S.poeClima&&c.clima&&S.poeClima(c.clima);
 for(const q of c.g){const av=S.makeAvatar({p:q.p});av.tag.visible=false;av.g.position.set(q.x,q.y??.05,q.z);av.g.rotation.y=q.yaw;S.scene.add(av.g);while(!av.ready)await new Promise(r=>setTimeout(r,40));window.__cs.push({av,q})}
 let t=performance.now()/1000;for(let k=0;k<(c.n||50);k++){t+=.033;for(const {av,q} of window.__cs){if(q.cam){S.cam3.by='x';S.cam3.self=q.cam===2?1:0;S.poseCam(false,av.g.position.x,av.g.position.y+(av.hy||1.55)+.07,av.g.position.z,q.yaw,q.pitch||0,S.cam3.self);S.cam3.g.position.set(S.cam3.P.x,S.cam3.P.y-.132*1.45,S.cam3.P.z);S.cam3.g.rotation.y=S.cam3.R.y;S.cam3.corpo.rotation.x=S.cam3.R.x;S.fechaTripe?.()}
  S.animate(av,.033,t,{speed:q.speed||0,emote:q.emote||0,level:q.level||0,pitch:q.pitch||0,face:q.face||0,sit:q.sit||false,ar:q.ar,filma:q.cam||0,item:q.item||0,dir:0})}}
 S.camera.fov=c.fov||40;S.camera.updateProjectionMatrix();S.camera.position.set(...c.de);S.camera.lookAt(...c.pra);S.camera.updateMatrixWorld();S.some();await new Promise(r=>setTimeout(r,500));S.desenha();S.desenha();},c);
 const u=await A.evaluate(()=>{__sdb.desenha();return __sdb.renderer.domElement.toDataURL('image/png')});fs.writeFileSync(`/tmp/t/gg${i++}.png`,Buffer.from(u.split(',')[1],'base64'))}
console.log([...new Set(errs)].filter(e=>!/stall|no image data|parallel/.test(e)).slice(0,8));process.exit()
