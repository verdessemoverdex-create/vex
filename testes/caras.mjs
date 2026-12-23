// retrato de cada personagem, com luz da sala; uso: node caras.mjs saida.jpg [expr js por boneco]
import {boot,page,enter,errs} from './lib.mjs';import fs from 'fs';const b=await boot();const w=ms=>new Promise(r=>setTimeout(r,ms));
const lista=(process.argv[3]||'1,2,3,4,5,6,7,8,9,10,11,12').split(',').map(Number), ev=process.argv[4]||'', lado=+(process.env.L||420), D=+(process.env.D||.62), yawExtra=+(process.env.Y||.25);
const A=await page(b,'A',{slow:true,ctx:{viewport:{width:lado,height:lado}}});await A.waitForFunction(()=>window.__ok,null,{timeout:120000,polling:300});await enter(A,'Verdex');
const imgs=[];for(const n of lista){
 const r=await A.evaluate(async([n,ev,D,yawExtra])=>{const S=__sdb;for(const o of (window.__cs||[])) {S.scene.remove(o.g);o.dead=true}window.__cs=[];const av=S.makeAvatar({p:n});window.__cs.push(av);av.tag.visible=false;av.g.position.set(-1,.05,3.0);av.g.rotation.y=Math.PI+yawExtra;S.scene.add(av.g);while(!av.ready)await new Promise(r=>setTimeout(r,50));
  window.av=av;const st={speed:0,emote:0,level:0,pitch:0};let t=performance.now()/1000;if(ev)(new Function('av','st','S',ev))(av,st,S);for(let i=0;i<45;i++){t+=.033;S.animate(av,.033,t,st);if(window.__passo)window.__passo(av,st,i)}
  S.camera.fov=26;S.camera.updateProjectionMatrix();const h=av.B.Bip01_Head.getWorldPosition(new S.THREE.Vector3());S.camera.position.set(h.x,h.y+.09,h.z+D*2.1);S.camera.lookAt(h.x,h.y+.075,h.z);S.camera.updateMatrixWorld();S.myAv().g.visible=false;S.some();await new Promise(r=>setTimeout(r,400));S.desenha();return 1},[n,ev,D,yawExtra]);
 const p=`/tmp/t/cara${n}.png`;const u=await A.evaluate(()=>{__sdb.desenha();return __sdb.renderer.domElement.toDataURL('image/png')});fs.writeFileSync(p,Buffer.from(u.split(',')[1],'base64'));imgs.push(p)}
console.log([...new Set(errs)].filter(e=>!/stall|no image data|parallel/.test(e)).slice(0,8));fs.writeFileSync('/tmp/t/caras.json',JSON.stringify(imgs));process.exit()
