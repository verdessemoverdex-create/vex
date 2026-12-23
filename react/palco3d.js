/* o botão de play em 3D: gira devagar, olha pro ponteiro e pula quando algo chega. Para de desenhar quando não está à vista, pra não pesar na live */
import * as T from './lib/three.module.min.js';
import {RoomEnvironment} from './lib/RoomEnvironment.js';
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
export function palco3d(tela,{moeda='#063a22',play='#eafff3',bolas=['#eafff3','#0b6a3e','#04190f'],lugar=()=>({x:0,y:0,s:1})}={}){
  let r; try{ r=new T.WebGLRenderer({canvas:tela,alpha:true,antialias:true,powerPreference:'low-power'}); }catch{ return {liga(){},pula(){},vira(){},mede(){}}; }
  r.toneMapping=T.ACESFilmicToneMapping; r.toneMappingExposure=1.05; r.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
  const c=new T.Scene(), cam=new T.PerspectiveCamera(32,1,.1,60); cam.position.z=11; const pm=new T.PMREMGenerator(r); c.environment=pm.fromScene(new RoomEnvironment(),.03).texture; c.environmentIntensity=.75;
  const luz=new T.DirectionalLight('#fff',2.6); luz.position.set(-4,6,7); c.add(luz); const luz2=new T.PointLight('#2fe08a',50); luz2.position.set(4,-3,4); c.add(luz2);
  const mat=(cor,o={})=>new T.MeshPhysicalMaterial({color:cor,roughness:.2,metalness:.05,clearcoat:1,clearcoatRoughness:.08,...o});
  const tri=(k)=>{ const s=new T.Shape(), P=[[-.72,1.05],[1.12,0],[-.72,-1.05]].map(p=>[p[0]*k,p[1]*k]), q=.3*k; P.forEach((p,i)=>{ const a=P[(i+2)%3], b=P[(i+1)%3], v=(m)=>{ const d=Math.hypot(m[0]-p[0],m[1]-p[1]); return [p[0]+(m[0]-p[0])/d*q,p[1]+(m[1]-p[1])/d*q]; }, e=v(a), f=v(b); i?s.lineTo(...e):s.moveTo(...e); s.quadraticCurveTo(...p,...f); }); s.closePath(); return s; };
  /* moeda torneada: borda redonda e lisa, com um rebaixo no meio */
  const perfil=()=>{ const p=[[0,.42],[1.72,.42],[1.8,.44],[1.86,.5]]; for(let i=0;i<=16;i++){ const a=Math.PI/2-i/16*Math.PI; p.push([2+.32*Math.cos(a),.5*Math.sin(a)+.02*Math.sign(Math.sin(a))]); } p.push([1.86,-.5],[1.8,-.44],[1.72,-.42],[0,-.42]); return new T.LatheGeometry(p.reverse().map(q=>new T.Vector2(...q)),128).rotateX(Math.PI/2); };
  const g=new T.Group();
  const m1=new T.Mesh(perfil(),mat(moeda)), gt=new T.ExtrudeGeometry(tri(1),{depth:.34,bevelEnabled:true,bevelSize:.12,bevelThickness:.14,bevelSegments:8,curveSegments:14}); gt.translate(0,0,-.17);
  const f1=new T.Mesh(gt,mat(play,{roughness:.28})), f2=f1.clone(); f1.position.z=.6; f2.position.z=-.6; f2.rotation.y=Math.PI; g.add(m1,f1,f2); c.add(g);
  const esf=new T.SphereGeometry(1,40,28), B=[[-3.1,1.9,-1.4,.36],[2.9,2.3,-2,.24],[3.3,-1.500,-.6,.42],[-2.7,-2.2,.4,.2],[.4,3.1,-2.6,.17]].map(([x,y,z,s],i)=>{ const m=new T.Mesh(esf,mat(bolas[i%bolas.length])); m.scale.setScalar(s); m.userData={x,y,z}; g.parent.add(m); return m; });
  let px=0,py=0,rx=0,ry=0,extra=0,alvoExtra=0,salto=0,vs=0,on=false,id=0,ult=0,L={x:0,y:0,s:1};
  const mede=()=>{ const w=tela.clientWidth,h=tela.clientHeight; if(!w||!h) return; r.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); L=lugar(w,h); if(!on||calmo) desenha(0); };
  const desenha=t=>{ const alt=2*Math.tan(cam.fov*Math.PI/360)*cam.position.z, lar=alt*cam.aspect, X=L.x*lar/2, Y=L.y*alt/2, k=L.s; g.position.set(X,Y+salto+Math.sin(t*.9)*.1*k,0); g.scale.setScalar(k); g.rotation.set(ry*.45+Math.sin(t*.7)*.06,rx*.7-.38+Math.sin(t*.5)*.16+extra,-.08); B.forEach((b,i)=>{ const u=b.userData; b.position.set(X+(u.x+Math.sin(t*.4+i*2)*.22+rx*.3*(i%3+1))*k,Y+(u.y+Math.cos(t*.5+i)*.25-ry*.3*(i%3+1))*k+salto*.4,u.z); b.scale.setScalar([.36,.24,.42,.2,.17][i]*k); }); r.render(c,cam); };
  const volta=a=>{ if(!on) return; id=requestAnimationFrame(volta); const dt=Math.min(.05,(a-ult)/1000||0); ult=a; const q=1-Math.exp(-5*dt); rx+=(px-rx)*q; ry+=(py-ry)*q; extra+=(alvoExtra-extra)*(1-Math.exp(-4.500*dt)); vs+=(-salto*90-vs*9)*dt; salto+=vs*dt; desenha(a/1000); };
  addEventListener('pointermove',e=>{ px=e.clientX/innerWidth*2-1; py=e.clientY/innerHeight*2-1; },{passive:true}); const ro=new ResizeObserver(mede); ro.observe(tela); mede();
  const liga=v=>{ v=v&&!document.hidden&&!calmo; if(v===on) return; on=v; cancelAnimationFrame(id); if(on){ ult=performance.now(); id=requestAnimationFrame(volta); } }; let quer=false; document.addEventListener('visibilitychange',()=>liga(quer));
  return {liga(v){ quer=v; liga(v); },pula(){ vs=9; alvoExtra+=Math.PI*2; },vira(){ alvoExtra+=Math.PI; },mede};
}
