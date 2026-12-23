
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone as cloneSkinned} from 'three/addons/utils/SkeletonUtils.js';

/* ===== Ajustes ===== */
const MAX = 12;
const VOICE_FAR = 16;      // metros até a voz sumir
const PEER_OPTIONS = {};   // vazio = servidor público do PeerJS
/* =================== */

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const store = { get(k){ try { return localStorage.getItem(k); } catch { return null; } }, set(k, v){ try { localStorage.setItem(k, v); } catch {} } };
const touch = matchMedia('(pointer:coarse)').matches;

/* ================= CENA ================= */
const renderer = new THREE.WebGLRenderer({canvas:$('view'), antialias:true, alpha:true, powerPreference:'high-performance'});
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xe9b98f, 45, 150);
const camera = new THREE.PerspectiveCamera(70, 1, .06, 300); camera.rotation.order = 'YXZ';
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .42;
let ratio = Math.min(devicePixelRatio, touch ? 1.4 : 1.75);
function resize(){ renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* texturas desenhadas na hora, sem baixar nada */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function tex(size, metres, draw, color = true){
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1/metres, 1/metres);
  t.anisotropy = 8; if (color) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const grain = (g, s, n, a) => { for (let i = 0; i < n; i++){ g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},${rnd()*a})`; g.fillRect(rnd()*s, rnd()*s, 1 + rnd()*2, 1 + rnd()*2); } };
function planks(g, s, hue, sat, lum, rows){
  const h = s / rows;
  for (let r = 0; r < rows; r++){ let x = -rnd()*s*.5;
    while (x < s){ const w = s*(.35 + rnd()*.4), l = lum + (rnd()-.5)*9;
      g.fillStyle = `hsl(${hue + (rnd()-.5)*5} ${sat}% ${l}%)`; g.fillRect(x, r*h, w, h);
      for (let i = 0; i < 26; i++){ const y = r*h + rnd()*h; g.strokeStyle = `hsla(${hue} ${sat}% ${l-16}% / ${.08 + rnd()*.22})`; g.lineWidth = .6 + rnd()*1.4; g.beginPath(); g.moveTo(Math.max(x,0), y); g.bezierCurveTo(x+w*.3, y+rnd()*7-3, x+w*.6, y+rnd()*7-3, x+w, y); g.stroke(); }
      g.fillStyle = 'rgba(20,10,4,.55)'; g.fillRect(x, r*h, 1.5, h); x += w; }
    g.fillStyle = 'rgba(20,10,4,.55)'; g.fillRect(0, r*h, s, 1.5); }
}
const T = {
  floor: tex(1024, 2.6, (g,s) => planks(g,s,28,42,43,12)),
  wood: tex(512, 1.2, (g,s) => planks(g,s,24,40,31,2)),
  oak: tex(512, 1.4, (g,s) => planks(g,s,33,38,56,2)),
  plaster: tex(512, 2, (g,s) => { g.fillStyle='#fff'; g.fillRect(0,0,s,s); grain(g,s,16000,.045); }),
  fabric: tex(256, .22, (g,s) => { g.fillStyle='#e6e6e6'; g.fillRect(0,0,s,s); for(let y=0;y<s;y+=8) for(let x=0;x<s;x+=8){ g.fillStyle=(x+y)/8%2?'rgba(0,0,0,.13)':'rgba(255,255,255,.35)'; g.fillRect(x,y,8,8);} grain(g,s,4000,.13); }),
  marble: tex(1024, 2.4, (g,s) => { g.fillStyle='#efece7'; g.fillRect(0,0,s,s); for(let i=0;i<26;i++){ let x=rnd()*s,y=rnd()*s; g.strokeStyle=`rgba(110,104,100,${.06+rnd()*.25})`; g.lineWidth=.6+rnd()*3; g.beginPath(); g.moveTo(x,y); for(let k=0;k<14;k++){ x+=30+rnd()*40; y+=(rnd()-.45)*70; g.lineTo(x,y);} g.stroke(); } }),
  grass: tex(512, 3, (g,s) => { g.fillStyle='#55702f'; g.fillRect(0,0,s,s); for(let i=0;i<15000;i++){ g.strokeStyle=`hsla(${76+rnd()*26} ${36+rnd()*22}% ${20+rnd()*26}% / .55)`; const x=rnd()*s,y=rnd()*s; g.beginPath(); g.moveTo(x,y); g.lineTo(x+rnd()*5-2.5,y-5-rnd()*5); g.stroke(); } }),
  stone: tex(512, 2.4, (g,s) => { g.fillStyle='#8c847a'; g.fillRect(0,0,s,s); for(let y=0;y<4;y++) for(let x=0;x<4;x++){ g.fillStyle=`hsl(32 8% ${60+rnd()*9}%)`; g.fillRect(x*s/4+2,y*s/4+2,s/4-4,s/4-4);} grain(g,s,15000,.12); }),
  leaf: tex(256, 1, (g,s) => { g.fillStyle='#34501f'; g.fillRect(0,0,s,s); for(let i=0;i<2600;i++){ g.fillStyle=`hsl(${84+rnd()*26} 42% ${15+rnd()*26}%)`; g.beginPath(); g.ellipse(rnd()*s,rnd()*s,7,3,rnd()*6,0,7); g.fill(); } })
};
const M = (o) => new THREE.MeshStandardMaterial({roughness:.8, metalness:0, ...o});
const fab = c => M({color:c, map:T.fabric, bumpMap:T.fabric, bumpScale:.6, roughness:.95});
const glow = (c, i) => M({color:0x000000, emissive:c, emissiveIntensity:i});
const mat = {
  floor:M({map:T.floor, bumpMap:T.floor, bumpScale:.5, roughness:.42}), wood:M({map:T.wood, roughness:.5}), oak:M({map:T.oak, roughness:.55}),
  wall:M({color:0xf1e8dc, map:T.plaster, roughness:.95}), dark:M({color:0x3a3734, map:T.plaster, roughness:.9}), ceil:M({color:0xf7f2ea, roughness:1}),
  marble:M({map:T.marble, roughness:.18}), stone:M({map:T.stone, bumpMap:T.stone, bumpScale:1, roughness:.85}), grass:M({map:T.grass, roughness:1}), leaf:M({map:T.leaf, bumpMap:T.leaf, bumpScale:3, roughness:.95}),
  sofa:fab(0x6d7268), sofa2:fab(0xb5653a), white:fab(0xf0eae0), rug:fab(0xcdbfa8), rug2:fab(0x49535e),
  black:M({color:0x141414, roughness:.35}), metal:M({color:0xb9b4ac, roughness:.28, metalness:1}), brass:M({color:0xc79a4f, roughness:.3, metalness:1}), felt:fab(0x1f6b4c),
  cabinet:M({color:0x2f3d38, roughness:.5}), bark:M({color:0x5a4230, roughness:1}), pot:M({color:0xe4ddd2, roughness:.6}), books:[0x8c3b2e,0x2f5368,0xc9a24b,0x3f5b3d,0xe5dccb].map(c=>M({color:c})),
  lamp:glow(0xffd6a0, 2.6), led:glow(0xffa04a, 2.2), screen:glow(0x4f8fd0, .8)
};
const glass = new THREE.MeshStandardMaterial({color:0xdff0f5, transparent:true, opacity:.13, roughness:.03, metalness:.3, depthWrite:false});
const water = new THREE.MeshStandardMaterial({color:0x2c93a8, roughness:.06, metalness:.15, transparent:true, opacity:.88});
const blob = new THREE.MeshBasicMaterial({color:0, transparent:true, opacity:.5, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2, fog:false,
  alphaMap:(() => { const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.fillStyle='#000'; g.fillRect(0,0,128,128); g.filter='blur(11px)'; g.fillStyle='#fff'; g.fillRect(27,27,74,74); return new THREE.CanvasTexture(c); })()});

/* tudo que não se mexe vira poucas malhas grandes, uma por material */
const batch = new Map(), solids = [], seats = [];
const m4 = new THREE.Matrix4(), eul = new THREE.Euler(), quat = new THREE.Quaternion(), one = new THREE.Vector3(1,1,1), pos3 = new THREE.Vector3();
function add(material, geo, x, y, z, ry=0, rx=0, rz=0, keepUv=false){
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!keepUv){ const p=g.attributes.position, uv=g.attributes.uv, a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3();
    for (let i=0;i<p.count;i+=3){ a.fromBufferAttribute(p,i); b.fromBufferAttribute(p,i+1).sub(a); c.fromBufferAttribute(p,i+2).sub(a); b.cross(c); const nx=Math.abs(b.x),ny=Math.abs(b.y),nz=Math.abs(b.z);
      for (let k=i;k<i+3;k++){ const X=p.getX(k),Y=p.getY(k),Z=p.getZ(k); ny>=nx&&ny>=nz ? uv.setXY(k,X,Z) : nx>=nz ? uv.setXY(k,Z,Y) : uv.setXY(k,X,Y); } } }
  g.applyMatrix4(m4.compose(pos3.set(x,y,z), quat.setFromEuler(eul.set(rx,ry,rz)), one));
  if (!batch.has(material)) batch.set(material, []); batch.get(material).push(g);
}
const solid = (x0,x1,y0,y1,z0,z1) => solids.push([x0,x1,y0,y1,z0,z1]);
const box = (m,w,h,d,x,y,z,ry=0) => add(m, new THREE.BoxGeometry(w,h,d), x,y,z,ry);
const soft = (m,w,h,d,x,y,z,ry=0,r=.07) => add(m, new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.1,h/2.1,d/2.1)), x,y,z,ry);
const cyl = (m,r0,r1,h,x,y,z,n=20) => add(m, new THREE.CylinderGeometry(r0,r1,h,n), x,y,z);
const shade = (w,d,x,y,z) => add(blob, new THREE.PlaneGeometry(w*1.75,d*1.75), x,y+.012,z,0,-Math.PI/2,0,true);
const block = (w,h,d,x,y,z) => solid(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2);

const UP = 5.8, ROOF = 8.9, X0=-15, X1=18, Z0=-9, Z1=9;
/* parede com buracos: alongX = corre no eixo x */
function wall(alongX, c, a0, a1, y0, y1, m, holes=[]){
  const t=.2, piece=(p,q,u,v,mm=m,tt=t,hit=true) => { if(q-p<.01||v-u<.01) return; const w=q-p,h=v-u,mid=(p+q)/2,my=(u+v)/2;
    alongX ? box(mm,w,h,tt,mid,my,c) : box(mm,tt,h,w,c,my,mid);
    if (hit) alongX ? solid(p,q,u,v,c-t/2,c+t/2) : solid(c-t/2,c+t/2,u,v,p,q); };
  let at=a0;
  for (const h of holes.sort((p,q)=>p.a-q.a)){ piece(at,h.a,y0,y1); piece(h.a,h.b,y0,h.y0); piece(h.a,h.b,h.y1,y1);
    const f=.07, F=h.glass?mat.black:mat.wood;
    piece(h.a,h.a+f,h.y0,h.y1,F,.26,false); piece(h.b-f,h.b,h.y0,h.y1,F,.26,false); piece(h.a,h.b,h.y1-f,h.y1,F,.26,false);
    if (h.glass){ piece(h.a,h.b,h.y0,h.y0+f,F,.26,false); piece(h.a,h.b,h.y0,h.y1,glass,.02); for(let k=1;k<h.glass;k++){ const q=h.a+(h.b-h.a)*k/h.glass; piece(q-.025,q+.025,h.y0,h.y1,F,.1,false); } }
    at=h.b; }
  piece(at,a1,y0,y1);
}
function plant(x,y,z,s=1){ cyl(mat.pot,.2*s,.15*s,.38*s,x,y+.19*s,z); shade(.4*s,.4*s,x,y,z); for(let i=0;i<11;i++){ const a=i*2.4, r=.5+rnd()*.35, g=new THREE.SphereGeometry(.5,8,6); g.scale(.13*s,.95*s,.03*s); g.translate(0,.45*s,0); add(mat.leaf,g,x,y+.36*s,z,a,.22+r*.65,0); } block(.35*s,1,.35*s,x,y,z); }
function lampFloor(x,y,z){ cyl(mat.black,.15,.17,.03,x,y+.015,z); cyl(mat.brass,.013,.013,1.5,x,y+.75,z,8); cyl(mat.lamp,.13,.2,.27,x,y+1.58,z); block(.25,1.6,.25,x,y,z); }
function spot(x,y,z){ cyl(mat.lamp,.075,.075,.02,x,y-.012,z,14); cyl(mat.metal,.095,.095,.012,x,y-.004,z,16); }
/* sofá: comprimento em "len", de frente pra yaw */
function sofa(m,len,x,z,yaw,n){
  const fx=-Math.sin(yaw), fz=-Math.cos(yaw), rx=Math.cos(yaw), rz=-Math.sin(yaw), at=(r,f)=>[x+rx*r+fx*f, z+rz*r+fz*f];
  const put=(w,h,d,r,y,f,rad)=>{ const p=at(r,f); soft(m,w,h,d,p[0],y,p[1],yaw,rad); };
  put(len,.26,1,0,.2,0,.06); put(len,.5,.26,0,.55,-.4,.11);
  for(const s of [-1,1]) put(.24,.42,1,s*(len/2-.12),.4,0,.09);
  const w=(len-.48)/n; for(let i=0;i<n;i++){ const r=-len/2+.24+w*(i+.5); put(w-.02,.18,.74,r,.4,.12,.07); put(w-.05,.42,.2,r,.67,-.22,.09); const p=at(r,.14); seats.push({x:p[0],y:0,z:p[1],yaw}); }
  const side=Math.abs(rx)>.5; shade(side?len:1,side?1:len,x,0,z); side ? block(len,.8,1,x,0,z) : block(1,.8,len,x,0,z);
}

/* ---- terreno ---- */
{ const g=new THREE.PlaneGeometry(200,200); add(mat.grass,g,0,-.02,0,0,-Math.PI/2);
  box(mat.stone,34,.1,9.5,1.5,-.04,13.6); box(mat.stone,2.4,.06,8,1,-.01,22);
  box(mat.marble,10.6,.14,5.6,-7,0,14.6); box(water,10,.02,5,-7,.085,14.6); solid(-12.3,-1.7,0,1.2,11.8,17.4);
  for (const [x,z,yaw] of [[5,15,0],[7.2,15,0],[9.4,15,0]]){ soft(mat.white,.72,.12,1.9,x,.36,z); soft(mat.white,.72,.12,.6,x,.52,z+.75); box(mat.oak,.76,.06,1.96,x,.27,z); for(const a of [-.3,.3]) for(const b of [-.8,.8]) box(mat.oak,.06,.25,.06,x+a,.13,z+b); shade(.8,2,x,.01,z); block(.75,.5,1.9,x,0,z); seats.push({x,y:0,z:z+.1,yaw}); }
  const hedge=(w,d,x,z)=>{ box(mat.leaf,w,1.9,d,x,.95,z); solid(x-w/2,x+w/2,0,9,z-d/2,z+d/2); };
  hedge(56,1,1.5,27); hedge(56,1,1.5,-17); hedge(1,44,-26,5); hedge(1,44,29,5);
  for (const [x,z,s] of [[-20,20,1.2],[-21,4,1],[-19,-13,1.3],[23,20,1.3],[24,2,1.1],[14,22,.9],[22,-12,1.2],[5,-14,.9],[-8,-14,1],[-40,-30,2],[-10,-38,2.2],[25,-36,2],[48,-8,2],[50,28,2.2],[10,46,2],[-28,44,2.3],[-48,12,2]]){
    cyl(mat.bark,.13*s,.23*s,2.7*s,x,1.3*s,z,9); solid(x-.25,x+.25,0,3,z-.25,z+.25);
    for(let i=0;i<8;i++){ const g=new THREE.IcosahedronGeometry((.75+rnd()*.5)*s,2), p=g.attributes.position; for(let k=0;k<p.count;k++){ const f=1+.13*Math.sin(p.getX(k)*7+i)*Math.cos(p.getY(k)*8)+.06*Math.sin(p.getZ(k)*17); p.setXYZ(k,p.getX(k)*f,p.getY(k)*f,p.getZ(k)*f);} g.computeVertexNormals(); add(mat.leaf,g,x+(rnd()-.5)*2*s,(2.9+rnd()*1.5)*s,z+(rnd()-.5)*2*s); } }
}
/* ---- casca da casa ---- */
box(mat.floor,33,.1,18,1.5,.0,0);
box(mat.floor,30,.06,18,0,UP-.03,0); box(mat.floor,3,.06,10.2,16.5,UP-.03,-3.9);
box(mat.ceil,30,.14,18,0,UP-.13,0); box(mat.ceil,3,.14,10.2,16.5,UP-.13,-3.9);
box(mat.ceil,33.2,.2,18.2,1.5,ROOF+.1,0); box(mat.dark,34.6,.24,19.8,1.5,ROOF+.32,0);
const roomWin = z => Array.from({length:6},(_,i)=>({a:X0+i*5+1.3,b:X0+i*5+3.7,y0:UP+.85,y1:UP+2.45,glass:2}));
wall(true,Z1,X0,X1,0,UP,mat.wall,[{a:-13.2,b:-2.6,y0:.12,y1:5,glass:5},{a:0,b:2,y0:.05,y1:2.7},{a:4.4,b:13.6,y0:.12,y1:5,glass:4}]);
wall(true,Z1,X0,X1,UP,ROOF,mat.wall,roomWin());
wall(true,Z0,X0,X1,0,UP,mat.wall,[{a:-12,b:-4,y0:1,y1:3.4,glass:4},{a:5,b:13,y0:1.25,y1:2.4,glass:4}]);
wall(true,Z0,X0,X1,UP,ROOF,mat.wall,roomWin());
wall(false,X0,Z0,Z1,0,UP,mat.dark); wall(false,X0,Z0,Z1,UP,ROOF,mat.wall);
wall(false,X1,Z0,Z1,0,ROOF,mat.wall,[{a:2.4,b:7,y0:UP-1.2,y1:UP+2.2,glass:3},{a:-7,b:-3,y0:UP+.8,y1:UP+2.5,glass:2}]);
/* ---- escada ---- */
const SZ0=7.6, SZ1=1.2;
for(let i=0;i<24;i++){ const y=UP*(i+1)/24, z=SZ0-(i+.5)*(SZ0-SZ1)/24; box(mat.wood,2.8,.06,.31,16.5,y-.03,z); box(mat.ceil,2.8,UP/24,.03,16.5,y-UP/48-.03,z+.13); if(i%2) box(mat.led,2.5,.012,.012,16.5,y-.066,z+.15); }
add(mat.ceil,new THREE.BoxGeometry(2.8,.1,Math.hypot(UP,SZ0-SZ1)-.05),16.5,UP/2-.24,4.4,0,Math.atan2(UP,SZ0-SZ1));
for(let i=0;i<22;i++) box(mat.oak,.07,UP-.2,.09,15,UP/2-.1,1.35+i*.29);
solid(14.93,15.07,0,UP,SZ1,SZ0); 
box(mat.wood,.08,.08,1.3,15.02,UP+.95,.95+.0); 
/* ---- segundo andar: corredor e 12 quartos ---- */
const rooms=[]; const accents=[0xc65b3c,0x3f6f8f,0x6b8a4a,0xc89b3c,0x8a4a63,0x3d8078,0x9a6a44,0x566088,0xb0503f,0x4f7f55,0xa87f9b,0x54646e];
const door = i => ({a:X0+i*5+1.9,b:X0+i*5+3.1,y0:UP,y1:UP+2.25});
wall(true,1.6,X0,15,UP,ROOF,mat.wall,[0,1,2,3,4,5].map(door)); wall(true,-1.6,X0,15,UP,ROOF,mat.wall,[0,1,2,3,4,5].map(door));
for(let i=1;i<=6;i++){ wall(false,X0+i*5,1.6,Z1,UP,ROOF,mat.wall); wall(false,X0+i*5,Z0,-1.6,UP,ROOF,mat.wall); }
for(let n=0;n<12;n++){
  const s=n<6?1:-1, x=X0+(n%6)*5+2.5, acc=fab(accents[n]), paint=M({color:accents[n],map:T.plaster,roughness:.95}), y=UP, bz=s*5.6;
  rooms.push({x,z:s*4.3,cx:x,s});
  box(paint,.03,ROOF-UP,7.1,x-2.385,(UP+ROOF)/2,s*5.3);                       // parede colorida
  box(mat.wood,.1,1.15,2.1,x-2.3,y+.58,bz); soft(mat.white,2.05,.26,1.75,x-1.22,y+.4,bz); box(mat.wood,2.1,.24,1.85,x-1.22,y+.18,bz);
  soft(acc,1.35,.12,1.82,x-.85,y+.53,bz); for(const q of [-.42,.42]) soft(mat.white,.42,.15,.68,x-1.95,y+.6,bz+q,0,.07);
  shade(2.1,1.9,x-1.22,y,bz); block(2.15,.6,1.9,x-1.22,y,bz); seats.push({x:x-.35,y:y+.04,z:bz,yaw:-Math.PI/2});
  box(mat.oak,.42,.45,.4,x-2.15,y+.23,bz-s*1.25); cyl(mat.lamp,.07,.12,.17,x-2.15,y+.62,bz-s*1.25); cyl(mat.brass,.015,.05,.1,x-2.15,y+.5,bz-s*1.25,10); block(.4,.5,.4,x-2.15,y,bz-s*1.25);
  soft(mat.rug,2,.025,2.4,x+.75,y+.013,s*5.4,0,.01);
  box(mat.oak,.65,.05,1.7,x+2.02,y+.74,s*7); for(const q of [-.8,.8]) box(mat.black,.6,.72,.04,x+2.02,y+.36,s*7+q);
  box(mat.black,.04,.5,.9,x+2.2,y+1.14,s*7); box(mat.screen,.01,.45,.85,x+2.175,y+1.14,s*7); box(mat.black,.18,.02,.26,x+2.2,y+.775,s*7); box(mat.black,.16,.025,.5,x+1.85,y+.78,s*7);
  shade(.6,1.6,x+2.02,y,s*7); block(.65,.8,1.7,x+2.02,y,s*7);
  soft(acc,.5,.09,.5,x+1.25,y+.46,s*7); soft(acc,.08,.62,.46,x+1,y+.85,s*7); cyl(mat.metal,.03,.03,.35,x+1.25,y+.25,s*7,8); cyl(mat.black,.25,.27,.04,x+1.25,y+.06,s*7,5); shade(.45,.45,x+1.25,y,s*7); seats.push({x:x+1.3,y:y,z:s*7,yaw:-Math.PI/2});
  box(mat.oak,.6,2.2,1.6,x+2.05,y+1.1,s*3.1); box(mat.black,.01,2.1,.012,x+1.745,y+1.1,s*3.1); for(const q of [-.07,.07]) box(mat.brass,.02,.3,.015,x+1.735,y+1.1,s*3.1+q); shade(.6,1.6,x+2.05,y,s*3.1); block(.62,2.2,1.6,x+2.05,y,s*3.1);
  for(const q of [-1.42,1.42]) for(let k=0;k<4;k++) soft(mat.white,.12,2.3,.08,x+q+(k-1.5)*.1,y+1.35,s*8.82,0,.04);
  spot(x-1,ROOF,s*4); spot(x+1,ROOF,s*4); spot(x,ROOF,s*7);
}
soft(mat.rug2,28,.02,1.5,0,UP+.012,0,0,.01);
for(let x=-13;x<16;x+=2.5) spot(x,ROOF,0);
/* cantinho no fim do corredor */
sofa; { const x=16.6,z=-6.6; soft(mat.sofa2,.95,.4,.95,x,UP+.28,z); soft(mat.sofa2,.95,.7,.24,x,UP+.6,z-.4); block(.95,.7,.95,x,UP,z); shade(.95,.95,x,UP,z); seats.push({x,y:UP,z:z+.1,yaw:Math.PI}); plant(17.4,UP,-8.3,1.3); plant(15.6,UP,-8.3,1); }

/* ---- sala da TV ---- */
const TVW=9.6, TVH=5.4, TVX=X0+.2, TVY=2.84;
box(mat.black,.09,TVH+.07,TVW+.07,X0+.14,TVY,0);
for(const s of [-1,1]) box(mat.led,.02,TVH-.1,.02,X0+.12,TVY,s*(TVW/2+.09));
for(const s of [-1,1]) for(let i=0;i<14;i++) box(mat.oak,.06,UP-.2,.055,X0+.13,UP/2-.1,s*(5.15+i*.13));
for(const s of [-1,1]){ box(mat.black,.45,1.25,.42,X0+.5,.63,s*5.45); for(const [y,r] of [[.35,.15],[.75,.13],[1.05,.05]]) add(mat.metal,new THREE.TorusGeometry(r,.012,6,24),X0+.735,y,s*5.45,Math.PI/2); block(.5,1.3,.45,X0+.5,0,s*5.45); shade(.45,.42,X0+.5,.05,s*5.45); }
soft(mat.rug,7,.03,8,-8.6,.06,0,0,.01);
sofa(mat.sofa,5.2,-5.6,0,Math.PI/2,5); sofa(mat.sofa,3.4,-8.9,-4.3,Math.PI,3); sofa(mat.sofa,3.4,-8.9,4.3,0,3); sofa(mat.sofa2,4.2,-3.6,0,Math.PI/2,4);
soft(mat.marble,1.3,.08,2.2,-8.7,.42,0,0,.03); for(const a of [-.4,.4]) for(const b of [-.8,.8]) cyl(mat.brass,.03,.02,.36,-8.7+a,.2,b,10); shade(1.3,2.2,-8.7,.07,0); block(1.3,.5,2.2,-8.7,0,0);
for(let i=0;i<3;i++) box(mat.books[i],.3,.035,.22,-8.5,.48+i*.036,.6,i*.3); cyl(mat.pot,.1,.06,.12,-8.8,.52,-.5);
[[-14.3,-7.9,1.5],[-14.3,7.9,1.6],[-2,8.3,1.2],[3,8.3,1.2]].forEach(p=>plant(p[0],.05,p[1],p[2])); lampFloor(-11.3,.05,-5.6); lampFloor(-6.4,.05,5.3);
/* estante */
box(mat.oak,3.4,2.4,.04,-1.6,1.25,-8.86); for(let i=0;i<6;i++) box(mat.oak,3.4,.04,.36,-1.6,.1+i*.46,-8.7); for(let i=0;i<4;i++) box(mat.oak,.04,2.34,.36,-3.28+i*1.12,1.25,-8.7);
for(let r=0;r<5;r++) for(let c=0;c<3;c++){ let x=-3.2+c*1.12; const end=x+.5+rnd()*.5; while(x<end){ const w=.025+rnd()*.035,h=.24+rnd()*.13; box(mat.books[rnd()*5|0],w,h,.2,x+w/2,.12+r*.46+h/2,-8.7); x+=w+.002; } } block(3.4,2.5,.4,-1.6,0,-8.7);
/* ---- cozinha ---- */
box(mat.cabinet,9.4,.86,.65,9,.48,-8.55); box(mat.marble,9.5,.05,.7,9,.935,-8.54); block(9.5,1,.7,9,0,-8.54); box(mat.marble,9.4,.3,.02,9,1.1,-8.88);
for(let i=0;i<10;i++) box(mat.black,.01,.78,.012,4.8+i*.94,.5,-8.22); for(let i=0;i<10;i++) box(mat.brass,.24,.015,.02,4.77+i*.94,.84,-8.2);
box(mat.cabinet,9.4,.9,.38,9,3.2,-8.7); box(mat.led,9.2,.015,.02,9,2.74,-8.55);
box(mat.metal,1,2.2,.75,14.3,1.15,-8.5); box(mat.black,.012,2.1,.01,14.3,1.15,-8.12); for(const q of [-.05,.05]) box(mat.black,.015,.7,.03,14.3+q,1.3,-8.1); block(1,2.2,.75,14.3,0,-8.5);
box(mat.black,.8,.01,.5,7,.965,-8.5); box(mat.metal,.7,.02,.45,10,.95,-8.5); add(mat.metal,new THREE.TorusGeometry(.12,.014,8,20,Math.PI),10,1.2,-8.68,Math.PI/2); cyl(mat.metal,.014,.014,.25,10,1.08,-8.8,8);
box(mat.wood,4.2,.88,1.1,9,.49,-5.7); box(mat.marble,4.6,.06,1.4,9,.96,-5.7); block(4.6,1,1.4,9,0,-5.7); shade(4.4,1.2,9,.05,-5.7);
for(let i=0;i<4;i++){ const x=7.4+i*1.07,z=-4.55; soft(mat.sofa2,.4,.08,.38,x,.72,z,0,.035); for(const a of [-.14,.14]) for(const b of [-.14,.14]) cyl(mat.black,.012,.012,.65,x+a,.38,z+b,6); shade(.4,.4,x,.05,z); seats.push({x,y:.3,z,yaw:0}); }
for(const x of [7.7,9,10.3]){ cyl(mat.black,.008,.008,UP-.2-2.4,x,(UP-.2+2.4)/2,-5.7,6); cyl(mat.brass,.05,.2,.2,x,2.3,-5.7); cyl(mat.lamp,.17,.17,.02,x,2.205,-5.7); }
/* jantar */
box(mat.wood,3.4,.07,1.2,4.5,.78,-1.2); for(const a of [-1.3,1.3]) box(mat.black,.08,.72,.9,4.5+a,.4,-1.2); block(3.4,.85,1.2,4.5,0,-1.2); shade(3.3,1.1,4.5,.05,-1.2);
for(const s of [-1,1]) for(let i=0;i<4;i++){ const x=3.3+i*.8,z=-1.2+s*.95; soft(mat.white,.46,.07,.46,x,.5,z,0,.03); soft(mat.white,.46,.5,.07,x,.82,z+s*.22,0,.03); for(const a of [-.18,.18]) for(const b of [-.18,.18]) cyl(mat.oak,.017,.012,.44,x+a,.26,z+b,6); shade(.45,.45,x,.05,z); seats.push({x,y:.05,z,yaw:s>0?0:Math.PI}); }
cyl(mat.pot,.07,.1,.24,4.5,.94,-1.2); for(let i=0;i<7;i++){ const g=new THREE.SphereGeometry(.09,8,6); add(mat.leaf,g,4.5+Math.cos(i)*.1,1.12+(i%3)*.06,-1.2+Math.sin(i)*.1); }
/* sinuca e fliperama */
{ const x=9.4,z=4.6; box(mat.wood,3,.22,1.7,x,.75,z); box(mat.felt,2.68,.02,1.38,x,.865,z); for(const a of [-1.2,1.2]) for(const b of [-.6,.6]) box(mat.wood,.17,.66,.17,x+a,.35,z+b); for(const a of [-1.36,0,1.36]) for(const b of [-.71,.71]) cyl(mat.black,.065,.065,.02,x+a,.868,z+b,14);
  const balls=[0xf4f0e4,0xd8a520,0x2356a0,0xb93027,0x5a3a7a,0xd9722a,0x23714a,0x151515].map(c=>M({color:c,roughness:.12})); let k=0; for(let r=0;r<4;r++) for(let c=0;c<=r;c++) add(balls[1+k++%7],new THREE.SphereGeometry(.03,14,10),x+.6+r*.053,.905,z+(c-r/2)*.061); add(balls[0],new THREE.SphereGeometry(.03,14,10),x-.7,.905,z+.1);
  block(3,1,1.7,x,0,z); shade(3,1.7,x,.05,z); box(mat.black,1.7,.12,.35,x,2.2,z); box(mat.lamp,1.6,.01,.28,x,2.135,z); for(const a of [-.7,.7]) cyl(mat.black,.006,.006,UP-.2-2.25,x+a,(UP-.2+2.25)/2,z,6); }
for(let i=0;i<3;i++){ const x=14.45,z=2.2+i*1; box(mat.books[i],.75,1.8,.8,x,.95,z); box(mat.black,.02,.5,.62,x-.38,1.4,z); box(mat.screen,.01,.42,.55,x-.392,1.4,z); box(mat.black,.3,.06,.76,x-.45,1.02,z); cyl(balls0(i),.02,.02,.1,x-.5,1.09,z-.15,8); box(mat.led,.01,.14,.66,x-.385,1.74,z); block(.95,1.8,.85,x,0,z); shade(.75,.8,x,.05,z); }
function balls0(i){ return mat.books[(i+2)%5]; }
for(let x=-13;x<=14;x+=3) for(const z of [-6.6,-2.4,2.4,6.6]) spot(x,UP-.2,z);
/* quadros */
for(const [x,z,ry,w,h,c] of [[-13.3,-8.88,0,1,1.3,0],[4,-8.88,0,.8,1.1,1]]){ box(mat.black,w,h,.04,x,1.9,z); box(mat.white,w-.08,h-.08,.045,x,1.9,z+.003); box(mat.books[c],w*.45,h*.3,.05,x-.08,2,z+.004); add(mat.books[2],new THREE.CylinderGeometry(w*.17,w*.17,.05,28),x+.13,1.7,z+.006,0,Math.PI/2); }

for (const [m, list] of batch){ const mesh=new THREE.Mesh(mergeGeometries(list), m); const thin=m===glass||m===water||m===blob; mesh.castShadow=!thin&&!m.emissiveIntensity<1&&m!==mat.grass&&![mat.lamp,mat.led,mat.screen].includes(m); mesh.receiveShadow=m!==glass&&m!==blob; if(m===glass) mesh.renderOrder=3; if(m===blob) mesh.renderOrder=1; mesh.matrixAutoUpdate=false; scene.add(mesh); list.length=0; }

/* céu e luz de fim de tarde */
const sunDir=new THREE.Vector3(-.42,.36,.84).normalize();
scene.add(new THREE.Mesh(new THREE.SphereGeometry(220,32,20), new THREE.ShaderMaterial({side:THREE.BackSide, depthWrite:false, fog:false, uniforms:{s:{value:sunDir}},
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 s;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.93,.63,.42),vec3(.62,.62,.68),smoothstep(0.,.25,y));c=mix(c,vec3(.24,.38,.60),smoothstep(.2,.8,y));float k=max(dot(v,s),0.);c+=vec3(1.,.55,.25)*pow(k,8.)*.35+vec3(1.,.85,.6)*pow(k,900.)*3.;vec2 q=v.xz/(y+.12)*1.4;float w=n(q)*.5+n(q*2.1)*.28+n(q*4.3)*.15+n(q*9.)*.07;c=mix(c,vec3(1.,.80,.66),smoothstep(.5,.8,w)*.6*smoothstep(.02,.2,y));gl_FragColor=vec4(c,1.);}`})));
scene.add(new THREE.HemisphereLight(0xffe6cc, 0x7a5a40, .75));
const sun=new THREE.DirectionalLight(0xffc489, 3.6); sun.position.copy(sunDir).multiplyScalar(60); sun.castShadow=true; sun.shadow.mapSize.set(touch?2048:4096,touch?2048:4096); Object.assign(sun.shadow.camera,{left:-32,right:32,top:26,bottom:-26,near:10,far:120}); sun.shadow.bias=-.0004; sun.shadow.normalBias=.03; scene.add(sun);
for(const [x,y,z,i,r] of [[-9,4.4,0,24,14],[9,3.6,-5,16,11],[9,3,4.6,11,10],[0,ROOF-.6,0,9,13],[-11,ROOF-.6,0,7,10]]){ const l=new THREE.PointLight(0xffc68c,i,r,1.6); l.position.set(x,y,z); scene.add(l); }
const roomLight=new THREE.PointLight(0xffcf9c,9,8,1.6); scene.add(roomLight);
renderer.shadowMap.needsUpdate=true;

/* placa em cada porta */
function textPlane(w,h,px){ const c=document.createElement('canvas'); c.width=512; c.height=512*h/w|0; const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));
  mesh.write=(text,bg,fg)=>{ const g=c.getContext('2d'); g.clearRect(0,0,c.width,c.height); let s=px; do{ g.font=`700 ${s}px "Segoe UI",system-ui,sans-serif`; s-=4; }while(g.measureText(text).width>470&&s>16); const tw=bg==='fit'?g.measureText(text).width+44:512; g.fillStyle=bg==='fit'?'#120f0dc0':bg; g.beginPath(); g.roundRect((512-tw)/2,4,tw,c.height-8,18); g.fill(); g.fillStyle=fg; g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,256,c.height/2+3); t.needsUpdate=true; }; return mesh; }
const plates=rooms.map((r,n)=>{ const p=textPlane(.8,.2,62); p.position.set(r.x+1.15,UP+1.6,r.s*1.48); if(r.s>0) p.rotation.y=Math.PI; p.write('Quarto '+(n+1),'#1c1815','#f6efe6'); scene.add(p); return p; });

/* ================= TV ================= */
const tvHole=new THREE.Mesh(new THREE.PlaneGeometry(TVW,TVH), new THREE.MeshBasicMaterial({color:0,opacity:0,transparent:false,blending:THREE.NoBlending,fog:false,toneMapped:false})); tvHole.material.transparent=true;
tvHole.position.set(TVX,TVY,0); tvHole.rotation.y=Math.PI/2; tvHole.renderOrder=-1; tvHole.visible=false; tvHole.updateMatrixWorld(); scene.add(tvHole);
const tvIdle=(()=>{ const c=document.createElement('canvas'); c.width=1280; c.height=720; const g=c.getContext('2d'),q=g.createLinearGradient(0,0,1280,720); q.addColorStop(0,'#3a1f14'); q.addColorStop(1,'#0e1a22'); g.fillStyle=q; g.fillRect(0,0,1280,720); g.fillStyle='#ffb454'; g.textAlign='center'; g.font='800 150px "Segoe UI",system-ui,sans-serif'; g.fillText('SDB World',640,370); g.fillStyle='#f6efe6'; g.font='600 40px "Segoe UI",system-ui,sans-serif'; g.fillText('Aperte em TV pra colocar um vídeo',640,460); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const m=new THREE.Mesh(new THREE.PlaneGeometry(TVW,TVH),new THREE.MeshBasicMaterial({map:t,toneMapped:false})); m.position.copy(tvHole.position); m.rotation.copy(tvHole.rotation); scene.add(m); return m; })();
const toLocal=new THREE.Matrix4().set(TVW/1280,0,0,-TVW/2, 0,-TVH/720,0,TVH/2, 0,0,1,0, 0,0,0,1), mvp=new THREE.Matrix4(), vport=new THREE.Matrix4();
function placeTv(){
  if(tv.mode==='off'||$('tv').classList.contains('front')) return;
  const seen=camera.position.y<UP+.3&&camera.position.x>TVX+.1; $('tv').style.visibility=seen?'visible':'hidden'; if(!seen) return;
  const W=innerWidth,H=innerHeight; vport.set(W/2,0,0,W/2, 0,-H/2,0,H/2, 0,0,1,0, 0,0,0,1);
  mvp.copy(vport).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse).multiply(tvHole.matrixWorld).multiply(toLocal);
  const e=mvp.elements; e[2]=0;e[6]=0;e[10]=1;e[14]=0; $('tv').style.transform=`matrix3d(${e.map(v=>+v.toFixed(7)).join()})`;
}
let tv={mode:'off',rev:0}, yt=null, ytReady=false, ytLoading=null, tvStart=0; // tvStart: relógio local do vídeo
const tvTime=()=>tv.playing?(performance.now()-tvStart)/1000:tv.time||0;
const tvPacket=()=>({...tv,time:tvTime()});
function loadYt(){ return ytLoading ||= new Promise((ok,no)=>{ window.onYouTubeIframeAPIReady=ok; const s=document.createElement('script'); s.src='https://www.youtube.com/iframe_api'; s.onerror=()=>{ ytLoading=null; no(); }; document.head.append(s); }); }
async function applyTv(next){
  const sameVid=next.mode==='yt'&&tv.mode==='yt'&&tv.vid===next.vid; tv=next; tvStart=performance.now()-(next.time||0)*1000;
  const on=tv.mode!=='off'; tvHole.visible=on; tvIdle.visible=!on; $('fullTv').hidden=!on; $('ytPause').textContent=tv.playing===false&&tv.mode==='yt'?'Continuar':'Pausar';
  $('tvVideo').hidden=tv.mode!=='screen'; if(!on){ $('tv').style.visibility='hidden'; front(false); }
  if(share&&(tv.mode!=='screen'||tv.by!==peer.id)) stopShare(false);
  if(tv.mode==='screen') showScreen();
  if(tv.mode!=='yt'){ if(ytReady) yt.stopVideo(); $('tv').querySelector('iframe')?.style.setProperty('display','none'); return; }
  try{ await loadYt(); }catch{ return toast('O YouTube não abriu. Confira a internet.'); }
  if(tv.mode!=='yt') return;
  $('tv').querySelector('iframe')?.style.setProperty('display','block');
  if(!yt){ yt=new YT.Player('yt',{width:1280,height:720,videoId:tv.vid,playerVars:{autoplay:1,playsinline:1,rel:0,controls:0,disablekb:1,fs:0,iv_load_policy:3,modestbranding:1,start:Math.floor(tvTime()),origin:location.origin},events:{
      onReady(){ ytReady=true; ytVol=-1; ytMudo=null; syncYt(true); },
      onError(e){ toast([101,150].includes(e.data)?'O dono desse vídeo não deixa passar fora do YouTube. Tente outro.':'Esse vídeo não abriu. Tente outro link.'); } }}); }
  else if(ytReady) sameVid?syncYt(true):yt.loadVideoById(tv.vid,tvTime());
}
let pulo={v:'',n:0};
function syncYt(force){ if(!ytReady||tv.mode!=='yt') return; try{ const id=yt.getVideoData?.()?.video_id; if(id&&id!==tv.vid) yt.loadVideoById(tv.vid,tvTime()); const st=yt.getPlayerState(); if(st===0&&!force) return; /* em live não mexe no tempo: cada um já vê o ao vivo */ const vivo=yt.getVideoData?.()?.isLive, fora=Math.abs(yt.getCurrentTime()-tvTime()); if(pulo.v!==tv.vid) pulo={v:tv.vid,n:0}; if(fora<3) pulo.n=0; /* se pular não adianta, é live: para de tentar */ if(!vivo&&st!==3&&st!==-1&&pulo.n<2&&fora>(force?1.5:6)){ pulo.n++; yt.seekTo(tvTime(),true); } if(tv.playing&&st!==1&&st!==3) yt.playVideo(); if(!tv.playing&&st===1) yt.pauseVideo(); }catch{} }
function setTv(next){ next.rev=tv.rev+1; next.by=peer.id; applyTv(next); send({t:'tv',tv:tvPacket()}); }
function goodTv(d){ return d&&['off','yt','screen'].includes(d.mode)&&Number.isFinite(d.rev)&&(d.mode!=='yt'||/^[\w-]{11}$/.test(d.vid))&&(d.mode!=='screen'||validId(d.by)); }
function gotTv(d){ if(!goodTv(d)||d.rev<tv.rev||(d.rev===tv.rev&&!(String(d.by)<String(tv.by)))) return; applyTv({mode:d.mode,rev:d.rev,by:d.by,vid:d.vid,playing:!!d.playing,time:clamp(+d.time||0,0,1e6)}); }
const ytId=s=>{ const m=s.match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|live|embed)\/)([\w-]{11})/)||s.trim().match(/^([\w-]{11})$/); return m&&m[1]; };
const isFront=()=>$('tv').classList.contains('front'); let tvFull=false;
function front(on){ if(on===isFront()) return; $('tv').classList.toggle('front',on); $('tvBar').hidden=!on; if(on){ document.exitPointerLock?.(); if(!document.fullscreenElement) document.documentElement.requestFullscreen?.({navigationUI:'hide'}).then(()=>{ tvFull=!touch; if(touch) screen.orientation?.lock?.('landscape').catch(()=>{}); }).catch(()=>{}); } else if(tvFull){ tvFull=false; if(document.fullscreenElement) document.exitFullscreen().catch(()=>{}); } }
document.addEventListener('fullscreenchange',()=>{ if(!document.fullscreenElement&&tvFull) front(false); });

/* ================= PESSOAS =================
   Corpos e movimentos: Microsoft Rocketbox (licença MIT). */
const N_PESSOAS=12, MULHER=[10,11,12], DONO=[[/verd/,1],[/gab/,9],[/maria/,11],[/lore/,10]];
const loader=new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
let look; try{ look=JSON.parse(store.get('sdb-pessoa')); }catch{} const escolheu=!!look; look=cleanLook(look||{p:1});
function cleanLook(l){ return {p:Number.isInteger(l?.p)&&l.p>=1&&l.p<=N_PESSOAS?l.p:1}; }
const bodies=new Map(); const body=n=>{ if(!bodies.has(n)) bodies.set(n,loader.loadAsync(`pessoas/p${n}.glb`).then(g=>{ g.scene.traverse(o=>{ if(o.isMesh){ o.material.envMapIntensity=.9; if(o.material.name==='head'||o.material.name==='body') o.material.side=THREE.FrontSide; } }); return g.scene; }).catch(e=>{ bodies.delete(n); throw e; })); return bodies.get(n); };
/* cada movimento é dividido em pernas e tronco: dá pra andar e acenar ao mesmo tempo */
const LEGS=/^Bip01(_Pelvis|_Spine|_[LR]_(Thigh|Calf|Foot|Toe0))?\./;
const moves=loader.loadAsync('pessoas/movimentos.glb').then(g=>{ const m={}; for(const c of g.animations){ const t=c.tracks.filter(k=>!/Motion/.test(k.name)); m[c.name]=[new THREE.AnimationClip(c.name+'P',c.duration,t.filter(k=>LEGS.test(k.name))),new THREE.AnimationClip(c.name+'T',c.duration,t.filter(k=>!LEGS.test(k.name)))]; } return m; });
const LEG_ACTS=['parado','andar','correr','sentar','dancar','comemorar'], TOP_ACTS=[...LEG_ACTS,'acenar','palmas','segurar','beber','falar'];
const faceMask=(()=>{ const g=new THREE.SphereGeometry(1,28,24,Math.PI*.12,Math.PI*.76,Math.PI*.12,Math.PI*.76), p=g.attributes.position, uv=g.attributes.uv; for(let i=0;i<p.count;i++) uv.setXY(i,.5+p.getX(i)*.52,.5+p.getY(i)*.52); g.scale(.118,.158,.118); return g; })();
const faceAlpha=(()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.fillStyle='#000'; g.fillRect(0,0,128,128); g.filter='blur(5px)'; g.fillStyle='#fff'; g.beginPath(); g.ellipse(64,64,50,54,0,0,7); g.fill(); return new THREE.CanvasTexture(c); })();
function makeAvatar(l){
  const g=new THREE.Group(), n=cleanLook(l).p, f=MULHER.includes(n), av={g,n,f,ready:false,w:{},mouth:0,oh:0,blinkAt:1+Math.random()*3,seed:Math.random()*99,turn:0};
  av.tag=textPlane(.9,.17,60); av.tag.position.y=2.06; g.add(av.tag);
  av.blob=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.05),blob); av.blob.rotation.x=-Math.PI/2; av.blob.position.y=.07; av.blob.renderOrder=1; g.add(av.blob);
  Promise.all([body(n),moves]).then(([src,mv])=>{ if(av.dead) return; const m=cloneSkinned(src); m.rotation.y=Math.PI; av.model=m; av.faces=[]; const B=av.B={};
    m.traverse(o=>{ if(o.isBone||/^Bip01/.test(o.name)) B[o.name]=o; if(o.isMesh){ o.frustumCulled=false; o.castShadow=false; if(o.morphTargetDictionary&&'aa' in o.morphTargetDictionary) av.faces.push(o); } });
    m.updateMatrixWorld(true); const h=B.Bip01_Head.getWorldPosition(new THREE.Vector3()); m.worldToLocal(h); const s=m.scale.x; av.headY=h.y*s; /* suporte da câmera no rosto */
    av.face=new THREE.Group(); av.face.matrixAutoUpdate=false; const want=new THREE.Matrix4().makeTranslation(0,h.y*s+.085,h.z*s+.035); av.faceLocal=new THREE.Matrix4().copy(B.Bip01_Head.matrixWorld).invert().multiply(new THREE.Matrix4().makeRotationY(Math.PI)).multiply(want); g.add(av.face);
    av.mix=new THREE.AnimationMixer(m); av.act={}; const pick=k=>mv[f&&mv[k+'F']?k+'F':k]; for(const k of TOP_ACTS){ const c=pick(k); av.act[k]=[LEG_ACTS.includes(k)?av.mix.clipAction(c[0]):null,av.mix.clipAction(c[1])]; for(const x of av.act[k]) if(x){ x.play(); x.setEffectiveWeight(k==='parado'?1:0); x.time=k==='parado'?av.seed%2:0; } av.w[k]=[k==='parado'?1:0,k==='parado'?1:0]; }
    g.add(m); av.ready=true; av.onready?.(); }).catch(e=>console.warn('pessoa',e));
  return av;
}
const vh=new THREE.Vector3(), qa=new THREE.Quaternion(), qb=new THREE.Quaternion(), qr=new THREE.Quaternion(), vx=new THREE.Vector3(), UPV=new THREE.Vector3(0,1,0);
/* gira um osso em torno de um eixo do mundo */
function bend(b,axis,a){ if(Math.abs(a)<1e-4) return; b.parent.getWorldQuaternion(qa); qb.copy(qa).invert(); qr.setFromAxisAngle(axis,a); b.quaternion.premultiply(qa).premultiply(qr).premultiply(qb); b.updateMatrixWorld(true); }
const EMOTE={1:'acenar',2:'dancar',3:'palmas',4:'comemorar'};
function animate(av,dt,t,s){ // s:{speed,dir,emote,sit,pitch,level,hold,first}
  if(!av.ready) return; const sp=s.speed||0, A=av.act, em=EMOTE[s.emote]; let leg='parado', run=0;
  if(s.sit) leg='sentar'; else if(sp>.2){ run=clamp((sp-1.9)/1.6,0,1); leg='andar'; } else if(em==='dancar'||em==='comemorar') leg=em;
  let top=leg; if(em&&(leg==='parado'||leg==='sentar'||leg==='andar'||leg===em)) top=em; else if(s.hold) top=s.hold; else if((s.level||0)>.12&&(leg==='parado')) av.talk=t+1.6; if(top===leg&&leg==='parado'&&av.talk>t) top='falar';
  const k=1-Math.exp(-dt*(leg==='andar'?9:7));
  for(const n of TOP_ACTS){ const w=av.w[n], a=A[n]; let L=n===leg?1:0, U=n===top?1:0; if(leg==='andar'){ if(n==='andar') L=1-run; if(n==='correr') L=run; if(top==='andar'){ if(n==='andar') U=1-run; if(n==='correr') U=run; } }
    const was=w[1]; w[0]+=(L-w[0])*k; w[1]+=(U-w[1])*k; if(U&&was<.02&&n!=='andar'&&n!=='correr'&&n!=='parado'){ if(a[1]) a[1].time=0; if(a[0]) a[0].time=0; } if(a[0]) a[0].setEffectiveWeight(w[0]<.004?0:w[0]); a[1].setEffectiveWeight(w[1]<.004?0:w[1]); }
  const back=Math.abs(s.dir||0)>2?-1:1, wa=clamp(sp/(av.f?1.29:1.4),.5,1.75)*back, ru=clamp(sp/3.07,.7,1.6)*back; for(const x of A.andar) x.timeScale=wa; for(const x of A.correr) x.timeScale=ru;
  av.mix.update(dt);
  let side=sp>.2&&!s.sit?(s.dir||0):0; if(back<0) side-=Math.sign(side)*Math.PI; side=clamp(side,-1.1,1.1); av.turn+=(side-av.turn)*k; av.model.rotation.y=Math.PI+av.turn;
  av.model.position.set(0,0,0); av.g.updateMatrixWorld(true); { const h=av.B.Bip01_Head.getWorldPosition(vh); av.g.worldToLocal(h); av.hy=h.y; if(s.first){ /* o pescoço fica sempre atrás dos olhos, até correndo */ av.model.position.set(-h.x,0,.13-h.z); av.g.updateMatrixWorld(true); } } const B=av.B;
  if(Math.abs(av.turn)>.01) bend(B.Bip01_Spine1,UPV,-av.turn);
  vx.set(1,0,0).applyQuaternion(av.g.quaternion); const p=clamp(s.pitch||0,-1,1); bend(B.Bip01_Neck,vx,p*.3); bend(B.Bip01_Head,vx,p*.42);
  if(s.first&&!s.sit&&sp<.2&&!em){ const q=clamp((-(s.pitch||0)-.45)/.5,0,1); if(q>0) for(const S of ['L','R']){ bend(B[`Bip01_${S}_UpperArm`],vx,q*.55); bend(B[`Bip01_${S}_Forearm`],vx,q*.75); } } /* mostra as mãos ao olhar pra baixo */
  B.Bip01_Head.scale.setScalar(s.first?.001:1); if(s.first) B.Bip01_Head.updateMatrixWorld(true);
  /* boca com a voz e piscada */
  const lv=clamp((s.level||0)*1.25,0,1), n1=.55+.45*Math.sin(t*17+av.seed)*Math.sin(t*11.3); av.mouth+=(lv*n1-av.mouth)*(1-Math.exp(-dt*22)); av.oh+=(lv*(1-n1)*.8-av.oh)*(1-Math.exp(-dt*16)); if(t>av.blinkAt+.16) av.blinkAt=t+1.5+Math.random()*4; const bl=t>av.blinkAt?Math.sin((t-av.blinkAt)/.16*Math.PI):0;
  for(const o of av.faces){ const d=o.morphTargetDictionary, i=o.morphTargetInfluences; i[d.aa]=av.mouth; i[d.oh]=av.oh; i[d.blinkL]=i[d.blinkR]=clamp(bl,0,1); i[d.smile]=em?.6:.12; }
  if(av.cam){ av.face.visible=!s.first; av.face.matrix.copy(av.g.matrixWorld).invert().multiply(B.Bip01_Head.matrixWorld).multiply(av.faceLocal); av.face.matrixWorldNeedsUpdate=true; }
  av.blob.visible=!s.sit; av.tag.position.y=s.sit?1.62:av.headY+.42;
}
/* a câmera da pessoa vira o rosto do boneco */
function setFace(av,stream){ if(av.cam){ av.face?.remove(av.cam); av.cam.material.map.dispose(); av.cam.material.dispose(); av.cam=null; } if(!stream) return; const go=()=>{ const v=document.createElement('video'); v.muted=v.playsInline=true; v.srcObject=stream; v.play().catch(()=>{}); const tx=new THREE.VideoTexture(v); tx.colorSpace=THREE.SRGBColorSpace; const fit=()=>{ const a=(v.videoWidth||4)/(v.videoHeight||3), h=.86, w=h*.8/a; tx.repeat.set(w,h); tx.offset.set((1-w)/2,(1-h)/2+.02); }; v.onresize=fit; v.onloadedmetadata=fit; fit(); av.cam=new THREE.Mesh(faceMask,new THREE.MeshBasicMaterial({map:tx,alphaMap:faceAlpha,transparent:true,toneMapped:false,depthWrite:false})); av.cam.scale.setScalar(1.22); av.cam.renderOrder=2; av.face.add(av.cam); }; av.ready?go():av.onready=go; }

/* ================= ANDAR ================= */
const eye=1.62, me={x:-1,y:.05,z:3.5,yaw:Math.PI/2,pitch:0,vy:0,sit:false,emote:0,emoteAt:0,speed:0,dir:0,level:0}, keys={}, joy={x:0,y:0};
let third=false, inCall=false, myAv=null;
const inHouse=(x,z)=>x>X0&&x<X1&&z>Z0&&z<Z1;
function floorAt(x,z,y){ // piso mais alto que dá pra subir
  if(x>15&&x<X1&&z>SZ1&&z<SZ0) { const h=UP*(SZ0-z)/(SZ0-SZ1)+.03; return h<=y+.6?h:null; }
  if(inHouse(x,z)){ if(y+.6>=UP&&!(x>15&&z>=SZ1)) return UP; return .05; } return .02;
}
const R=.27;
function hits(x,z,y){ for(const s of solids){ if(s[3]<y+.35||s[2]>y+1.6) continue; const dx=x-clamp(x,s[0],s[1]), dz=z-clamp(z,s[4],s[5]); if(dx*dx+dz*dz<R*R) return true; } return false; }
function step(dt){
  let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y, r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x; const n=Math.hypot(f,r); if(n>1){ f/=n; r/=n; }
  if(n>.15&&me.sit) stand(); if(n>.15&&me.emote) me.emote=0;
  if(me.sit){ me.speed=0; return; }
  const sp=(keys.ShiftLeft||keys.ShiftRight||n>.97&&touch?4.6:2.2), dx=(-Math.sin(me.yaw)*f+Math.cos(me.yaw)*r)*sp*dt, dz=(-Math.cos(me.yaw)*f-Math.sin(me.yaw)*r)*sp*dt, ox=me.x, oz=me.z;
  if(dx&&!hits(me.x+dx,me.z,me.y)&&!esbarra(me.x+dx,me.z)&&floorAt(me.x+dx,me.z,me.y)!==null) me.x+=dx;
  if(dz&&!hits(me.x,me.z+dz,me.y)&&!esbarra(me.x,me.z+dz)&&floorAt(me.x,me.z+dz,me.y)!==null) me.z+=dz;
  me.speed=dt?Math.hypot(me.x-ox,me.z-oz)/dt:0; if(n>.15) me.dir=Math.atan2(-r,f);
  const fl=floorAt(me.x,me.z,me.y)??me.y; me.vy-=14*dt; me.y+=me.vy*dt;
  if(me.y<=fl||(me.vy<=0&&me.y-fl<.28)){ me.y=me.y<fl?Math.min(fl,me.y+Math.max(.02,dt*9)):fl; if(me.vy<0) me.vy=0; if(keys.Space){ me.vy=4.4; me.y+=.3*0; me.jump=true; } }
}
/* não atravessa as pessoas, mas sempre deixa sair de perto */
function esbarra(x,z){ for(const p of people.values()){ if(!p.placed||p.sit||Math.abs(p.to.y-me.y)>1.2) continue; const d=Math.hypot(p.to.x-x,p.to.z-z); if(d<.42&&d<Math.hypot(p.to.x-me.x,p.to.z-me.z)) return true; } return false; }
let back=null;
function stand(){ if(!me.sit) return; me.sit=false; if(back){ me.x=back[0]; me.y=back[1]; me.z=back[2]; } }
const taken=s=>[...people.values()].some(p=>p.av&&Math.hypot(p.to.x-s.x,p.to.z-s.z)<.35&&Math.abs(p.to.y-s.y)<1);
const nearSeat=()=>{ let b=null,d=1.35; for(const s of seats){ if(Math.abs(s.y-me.y)>1.2) continue; const q=Math.hypot(s.x-me.x,s.z-me.z); if(q<d&&!taken(s)){ d=q; b=s; } } return b; };
function toggleSit(){ if(me.sit) return stand(); const s=nearSeat(); if(!s) return; back=[me.x,me.y,me.z]; Object.assign(me,{x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:0,sit:true,vy:0}); }
function go(x,y,z,yaw){ me.sit=false; Object.assign(me,{x,y,z,yaw,pitch:0,vy:0}); }
const typing=()=>['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)&&document.activeElement.type!=='range'&&document.activeElement.type!=='checkbox';
addEventListener('keydown',e=>{ if(!inCall||typing()){ if(e.code==='Escape') document.activeElement.blur(); return; } if(e.ctrlKey||e.metaKey||e.altKey||document.activeElement?.id==='anexo') return; keys[e.code]=true; if(e.repeat) return; if(e.code==='Escape'&&!$('ver').hidden) return fechaMidia(); if(isFront()&&e.code==='Escape') return front(false);
  const a={KeyE:toggleSit,KeyM:()=>$('mic').click(),KeyT:()=>$('tvBtn').click(),KeyV:()=>$('third').click(),KeyF:()=>isFront()?front(false):$('bigTv').click(),Enter:openChat}[e.code]; if(document.activeElement?.tagName==='BUTTON'){ if(e.code==='Enter') return; document.activeElement.blur(); } if(a){ e.preventDefault(); a(); } if(/^Digit[1-4]$/.test(e.code)) emote(+e.code[5]); if(e.code==='Space'||e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup',e=>keys[e.code]=false); addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; });
let sens=1; const turn=(dx,dy,k)=>{ me.yaw-=clamp(dx,-120,120)*k*sens; me.pitch=clamp(me.pitch-clamp(dy,-120,120)*k*sens,-1.45,1.45); };
const view=$('view'); let lookId=null, joyId=null, last=[0,0], joyAt=[0,0];
view.addEventListener('pointerdown',e=>{ if(!inCall) return; document.activeElement?.blur(); closePops(); if(e.pointerType==='mouse'){ if(view.requestPointerLock){ const p=view.requestPointerLock(); p?.catch?.(()=>{}); } lookId=e.pointerId; last=[e.clientX,e.clientY]; return; }
  view.setPointerCapture(e.pointerId); if(e.clientX<innerWidth*.45&&joyId===null){ joyId=e.pointerId; joyAt=[e.clientX,e.clientY]; const s=$('stick'); s.hidden=false; s.style.left=joyAt[0]+'px'; s.style.top=joyAt[1]+'px'; } else if(lookId===null){ lookId=e.pointerId; last=[e.clientX,e.clientY]; } });
addEventListener('pointermove',e=>{ if(!inCall) return; if(document.pointerLockElement===view) return turn(e.movementX,e.movementY,.0022); if(e.pointerId===lookId){ turn(e.clientX-last[0],e.clientY-last[1],.0045); last=[e.clientX,e.clientY]; }
  if(e.pointerId===joyId){ let x=(e.clientX-joyAt[0])/50,y=(e.clientY-joyAt[1])/50; const n=Math.max(1,Math.hypot(x,y)); joy.x=x/n; joy.y=y/n; $('stick').firstChild.style.transform=`translate(${joy.x*40}px,${joy.y*40}px)`; } });
for(const ev of ['pointerup','pointercancel']) addEventListener(ev,e=>{ if(e.pointerId===lookId) lookId=null; if(e.pointerId===joyId){ joyId=null; joy.x=joy.y=0; $('stick').hidden=true; $('stick').firstChild.style.transform=''; } });

/* ================= CHAMADA ================= */
const people=new Map(); let peer,room,myName,mySlot,ctx,mixOut,micGain,micTrack,out,micOn=false,cam=null,share=null,tvSound=null;
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
const idFor=n=>`sdbworld-${room}-${n}`, slotOf=id=>+id.split('-').pop(), validId=id=>typeof id==='string'&&slotOf(id)>=1&&slotOf(id)<=MAX&&id===idFor(slotOf(id));
function status(t,err){ $('status').textContent=t; $('status').className=err?'err':''; }
let toastT; function toast(t){ $('toast').textContent=t; $('toast').hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>$('toast').hidden=true,4500); }
let hash=''; try{ hash=decodeURIComponent(location.hash.slice(1)); }catch{}
$('code').value=clean(hash)||'sdb'; $('name').value=store.get('sdb-nome')||'';
$('join').onsubmit=async e=>{ e.preventDefault(); myName=$('name').value.trim(); room=clean($('code').value); if(!myName||!room) return status('Preencha seu nome e o nome da casa.',true); if(!window.Peer) return status('Não carregou tudo. Recarregue a página.',true); if(!navigator.mediaDevices) return status('Abra o site por um endereço https pra usar o microfone.',true);
  $('enter').disabled=true; store.set('sdb-nome',myName); store.set('sdb-pessoa',JSON.stringify(look));
  try{ deitar(); await setupAudio(); status('Entrando…'); await claim(); start(); }catch(err){ console.warn(err); status(err.message==='cheia'?`A casa está cheia (${MAX} pessoas).`:'Não consegui conectar. Tente de novo daqui a pouco.',true); $('enter').disabled=false; } };
async function setupAudio(){ if(out) return; ctx=new AudioContext(); await ctx.resume(); mixOut=ctx.createMediaStreamDestination(); micGain=ctx.createGain(); micGain.connect(mixOut); out=mixOut.stream; status('Permita o microfone no aviso do navegador.'); await openMic(); }
async function openMic(){ try{ const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}); micTrack=s.getAudioTracks()[0]; ctx.createMediaStreamSource(s).connect(micGain); micOn=true; micTrack.onended=()=>{ micTrack=null; micOn=false; announce(); }; }catch{ micTrack=null; micOn=false; } }
/* 12 vagas com nome fixo: pego a primeira livre. A vaga também é o número do quarto. */
async function claim(){ for(let n=1;n<=MAX;n++){ const got=await new Promise((ok,no)=>{ const p=new Peer(idFor(n),PEER_OPTIONS), t=setTimeout(()=>{ p.destroy(); no(new Error('tempo')); },15000); p.once('open',()=>{ clearTimeout(t); peer=p; ok(true); }); p.on('error',er=>{ if(peer===p) return; clearTimeout(t); p.destroy(); er.type==='unavailable-id'?ok(false):no(er); }); p.on('connection',incoming); p.on('call',answer); }); if(got){ mySlot=n; return; } } throw new Error('cheia'); }
function start(){ inCall=true; history.replaceState(null,'','#'+room); $('home').hidden=true; $('game').hidden=false; preview.dead=true; scene.remove(preview.g); myAv=makeAvatar(look); myAv.tag.visible=false; scene.add(myAv.g);
  { const a=mySlot*2.618; go(Math.sin(a)*1.7,.05,4.8+Math.cos(a)*1.7,a); } plates[mySlot-1].write(myName,'#ffb454','#2a1700'); checkDeitar();
  peer.on('error',er=>{ if(er.type==='peer-unavailable'){ const id=(String(er.message).match(/sdbworld-[a-z0-9-]+/)||[])[0], p=people.get(id); if(p&&!p.open) drop(id); } });
  peer.on('disconnected',async()=>{ await wait(2000); if(inCall&&!peer.destroyed&&peer.disconnected) peer.reconnect(); });
  sweep(true); setInterval(tick,5000); setInterval(()=>sweep(false),20000); setInterval(sendPos,100);
  if(!micTrack) toast('Entrou sem microfone. Você consegue ouvir e escrever.'); else toast(touch?'Arraste na esquerda pra andar e na direita pra olhar.':'Clique na tela pra olhar em volta. WASD anda.');
  if(navigator.wakeLock){ const l=()=>navigator.wakeLock.request('screen').catch(()=>{}); l(); document.addEventListener('visibilitychange',()=>document.visibilityState==='visible'&&l()); } refresh(); }
/* Regra única: quem tem a vaga maior liga pra vaga menor. Vaga menor só "bate na porta". */
function sweep(first){ if(!inCall||peer.disconnected) return; for(let n=1;n<=MAX;n++){ if(n===mySlot||people.has(idFor(n))) continue; if(n<mySlot) dial(idFor(n)); else if(first) knock(idFor(n)); } }
function knock(id){ const c=peer.connect(id,{label:'knock'}); c?.on('open',()=>setTimeout(()=>c.close(),1500)); c?.on('error',()=>{}); }
function dial(id){ if(people.has(id)||peer.disconnected||slotOf(id)>=mySlot) return; const c=peer.connect(id,{reliable:true}); if(c) wire(id,c,true); }
function incoming(c){ const id=c.peer; if(!validId(id)) return c.close(); if(c.label==='knock') return inCall&&dial(id); if(slotOf(id)<mySlot) return c.close(); if(people.has(id)) drop(id,true); wire(id,c,false); }
function wire(id,conn,dialed){ const p={id,conn,dialed,open:false,born:Date.now(),seen:Date.now(),state:{},to:{x:0,y:0,z:0,yaw:0,pitch:0},emote:0,sit:false,speed:0,level:0,vol:1}; people.set(id,p); const live=()=>people.get(id)===p;
  conn.on('open',()=>{ p.open=true; p.seen=Date.now(); conn.send({t:'hi',name:myName,look,mic:micOn,tv:tvPacket()}); if(dialed) voice(p,peer.call(id,out,{metadata:{kind:'voz'}})); if(cam) video(p,'cam'); if(share) video(p,'tela'); });
  conn.on('data',d=>live()&&receive(p,d)); conn.on('close',()=>live()&&drop(id)); conn.on('error',()=>live()&&drop(id)); }
function answer(call){ const p=people.get(call.peer), kind=call.metadata?.kind; if(!p) return call.close(); if(kind==='voz'){ call.answer(out); return voice(p,call); } if(kind!=='cam'&&kind!=='tela') return call.close(); call.answer();
  call.on('stream',s=>{ if(people.get(p.id)!==p) return; if(kind==='tela'){ p.tela=s; if(tv.mode==='screen'&&tv.by===p.id) showScreen(); } else { p.camS=s; showCam(p); } }); }
function video(p,kind){ const s=kind==='cam'?cam:share; if(!s) return; p.out??={}; p.out[kind]?.close(); const c=peer.call(p.id,s,{metadata:{kind}}); if(!c) return; p.out[kind]=c;
  const lim=async()=>{ const se=c.peerConnection?.getSenders().find(x=>x.track?.kind==='video'); if(!se) return; try{ const q=se.getParameters(); if(q.encodings?.length){ q.encodings[0].maxBitrate=kind==='cam'?250000:1100000; await se.setParameters(q); } }catch{} }; setTimeout(lim,2500); }
/* voz: sai da posição do boneco; piso e parede abafam */
function voice(p,call){ p.call=call; p.callAt=Date.now(); call.on('stream',s=>{ if(p.stream===s||people.get(p.id)!==p) return; p.stream=s; p.node?.disconnect(); p.el??=new Audio(); p.el.muted=true; p.el.srcObject=s; p.el.play().catch(()=>{}); // o Chrome só libera o som com um elemento ligado
    const src=ctx.createMediaStreamSource(s); p.an=ctx.createAnalyser(); p.an.fftSize=256; p.buf=new Uint8Array(256); src.connect(p.an); p.low=ctx.createBiquadFilter(); p.low.frequency.value=18000; p.gain=ctx.createGain(); p.gain.gain.value=0; p.pan=ctx.createPanner(); p.pan.panningModel='equalpower'; p.pan.distanceModel='linear'; p.pan.refDistance=1.5; p.pan.maxDistance=VOICE_FAR; p.pan.rolloffFactor=0;
    src.connect(p.low).connect(p.gain).connect(p.pan).connect(ctx.destination); p.node=p.pan; }); }
const zone=(x,y,z)=>!inHouse(x,z)?'rua':y<UP-1?'baixo':(x<15&&Math.abs(z)>1.6)?'q'+(z>0?0:6)+Math.floor((x-X0)/5):'cima';
const falloff=(d,far)=>{ const k=clamp(1-(d-1.5)/(far-1.5),0,1); return k*k; };
function mixAudio(){ if(!ctx) return; const t=ctx.currentTime, z=zone(me.x,me.y,me.z), prox=$('prox').checked, l=ctx.listener, fx=-Math.sin(me.yaw), fz=-Math.cos(me.yaw);
  if(l.positionX){ l.positionX.value=me.x; l.positionY.value=me.y+1.6; l.positionZ.value=me.z; l.forwardX.value=fx; l.forwardY.value=0; l.forwardZ.value=fz; } else { l.setPosition(me.x,me.y+1.6,me.z); l.setOrientation(fx,0,fz,0,1,0); }
  for(const p of people.values()){ if(!p.gain) continue; const q=p.to, d=Math.hypot(q.x-me.x,(q.y-me.y)*1.5,q.z-me.z), same=!prox||zone(q.x,q.y,q.z)===z; p.gain.gain.setTargetAtTime((prox?falloff(d,VOICE_FAR):1)*(same?1:.4)*1.1,t,.08); p.low.frequency.setTargetAtTime(same?18000:900,t,.1);
    const P=p.pan, X=prox?q.x:me.x+fx, Z=prox?q.z:me.z+fz; if(P.positionX){ P.positionX.value=X; P.positionY.value=q.y+1.6; P.positionZ.value=Z; } else P.setPosition(X,q.y+1.6,Z);
    p.an.getByteTimeDomainData(p.buf); let m=0; for(const v of p.buf) m=Math.max(m,Math.abs(v-128)); p.level+=(clamp(m/40,0,1)-p.level)*.45; }
  const d=Math.hypot(me.x-TVX,me.z,(me.y-0)*2), v=$('tvVol').value/100*($('tv').classList.contains('front')?1:.12*(z==='baixo')+falloff(d,34)*(z==='baixo'?.88:.18)); tvSound?.gain.setTargetAtTime(v,t,.1);
  const yv=Math.round(v*100); if(ytReady&&Math.abs(yv-ytVol)>1){ ytVol=yv; try{ yt.setVolume(yv); const m=yv<2; if(m!==ytMudo){ ytMudo=m; m?yt.mute():yt.unMute(); } }catch{} } }
let ytVol=-1, ytMudo=null;
function showScreen(){ const mine=tv.by===peer.id, s=mine?share:people.get(tv.by)?.tela, v=$('tvVideo'); if(v.srcObject!==(s||null)){ v.srcObject=s||null; tvSound?.disconnect(); tvSound=null; if(s&&!mine&&s.getAudioTracks().length){ tvSound=ctx.createGain(); tvSound.gain.value=0; ctx.createMediaStreamSource(new MediaStream(s.getAudioTracks())).connect(tvSound).connect(ctx.destination); } } if(s) v.play().catch(()=>{}); }
function showCam(p){ if(p.av&&p.camS&&p.state.cam) setFace(p.av,p.camS); }
function hideCam(p){ if(p.av) setFace(p.av,null); }
const num=v=>Number.isFinite(v)?clamp(v,-200,200):0;
function receive(p,d){ if(!d||typeof d!=='object') return; p.seen=Date.now();
  if(d.t==='p'&&Array.isArray(d.a)){ const a=d.a.map(num); Object.assign(p.to,{x:a[0],y:a[1],z:a[2],yaw:a[3],pitch:a[4]}); p.speed=a[5]; p.sit=!!a[6]; p.emote=a[7]; p.dir=a[8]||0; if(p.av&&!p.placed){ p.placed=true; p.av.g.position.set(a[0],a[1],a[2]); p.av.g.visible=true; } }
  else if(d.t==='hi'&&!p.av){ p.name=String(d.name||'Alguém').slice(0,20); p.av=makeAvatar(cleanLook(d.look)); p.av.g.visible=false; scene.add(p.av.g); if(p.camS&&p.state.cam) showCam(p); p.state={mic:!!d.mic}; plates[slotOf(p.id)-1].write(p.name,'#1c1815','#f6efe6'); note(p.name+' entrou'); gotTv(d.tv); refresh(); }
  else if(d.t==='state'){ p.state={mic:!!d.mic,cam:!!d.cam}; p.state.cam?showCam(p):hideCam(p); refresh(); }
  else if(d.t==='tv') gotTv(d.tv);
  else if(d.t==='chat'&&p.name) chat(p.name,String(d.text).slice(0,400));
  else if(d.t==='mid'&&p.name) chegaMidia(p,d);
  else if(d.t==='mp') pedacoMidia(p,d);
  else if(d.t==='ping'&&Array.isArray(d.ids)) d.ids.slice(0,MAX).forEach(id=>validId(id)&&dial(id));
  else if(d.t==='bye') drop(p.id); }
function drop(id,quiet){ const p=people.get(id); if(!p) return; people.delete(id); if(p.av){ hideCam(p); p.av.dead=true; scene.remove(p.av.g); plates[slotOf(id)-1].write('Quarto '+slotOf(id),'#1c1815','#f6efe6'); if(!quiet) note(p.name+' saiu'); } p.node?.disconnect(); for(const c of [p.call,p.out?.cam,p.out?.tela,p.conn]) try{ c?.close(); }catch{} if(tv.mode==='screen'&&tv.by===id&&!quiet) applyTv({mode:'off',rev:tv.rev+1,by:id}); refresh(); }
const live=()=>[...people.values()].filter(p=>p.open), send=d=>live().forEach(p=>{ try{ p.conn.send(d); }catch{} });
function tick(){ send({t:'ping',ids:live().map(p=>p.id)}); syncYt(false); for(const p of [...people.values()]){ if(p.open?Date.now()-p.seen>30000:Date.now()-p.born>25000){ drop(p.id); continue; } const st=p.call?.peerConnection?.connectionState; if(p.open&&p.dialed&&Date.now()-p.callAt>12000&&(!p.call?.peerConnection||['failed','closed'].includes(st))){ try{ p.call?.close(); }catch{} voice(p,peer.call(p.id,out,{metadata:{kind:'voz'}})); } } }
let lastPos='',posN=0; function sendPos(){ const r=v=>Math.round(v*100)/100, a=[r(me.x),r(me.y),r(me.z),r(me.yaw),r(me.pitch),r(me.speed),me.sit?1:0,me.emote,r(me.dir)], k=a.join(); if(k===lastPos&&posN++%10) return; lastPos=k; send({t:'p',a}); }
function announce(){ send({t:'state',mic:micOn,cam:!!cam}); refresh(); }

/* ================= BOTÕES ================= */
function refresh(){ $('count').textContent=`${1+[...people.values()].filter(p=>p.av).length} de ${MAX}`; $('mic').className=micOn?'on':'off'; $('mic').textContent=micOn?'Microfone':'Mudo'; $('mic').dataset.l=micOn?'Microfone ligado':'Microfone mudo'; $('tvMic').className=micOn?'':'off'; $('tvMic').textContent=$('mic').textContent; $('cam').className=cam?'on':''; $('shareScreen').textContent=share?'Parar minha tela':'Mostrar minha tela'; for(const p of people.values()) p.av?.tag.write(p.name+(p.state.mic?'':' (mudo)'),'fit','#fff'); }
const pops={tvBtn:'popTv',gestBtn:'popGest',moreBtn:'popMore'}; function closePops(ex){ for(const b in pops) if(b!==ex){ $(pops[b]).hidden=true; $(b).className=''; } }
for(const b in pops) $(b).onclick=()=>{ closePops(b); const p=$(pops[b]); p.hidden=!p.hidden; $(b).className=p.hidden?'':'on'; if(!p.hidden) document.exitPointerLock?.(); };
$('mic').onclick=async()=>{ if(!micTrack){ await openMic(); if(!micTrack) return toast('O microfone está bloqueado. Libere no cadeado, ao lado do endereço.'); } else micOn=!micOn; micGain.gain.value=micOn?1:0; announce(); };
$('cam').onclick=async()=>{ if(cam){ cam.getTracks().forEach(t=>t.stop()); cam=null; $('myCam').hidden=true; $('myCam').srcObject=null; setFace(myAv,null); live().forEach(p=>{ p.out?.cam?.close(); }); return announce(); } try{ cam=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:480},height:{ideal:270},frameRate:{ideal:18,max:24}}}); live().forEach(p=>video(p,'cam')); $('myCam').srcObject=cam; $('myCam').hidden=false; $('myCam').play().catch(()=>{}); setFace(myAv,cam); announce(); toast('A galera vê seu rosto no rosto do seu boneco.'); }catch{ toast('Não consegui abrir a câmera. Veja se ela está liberada.'); } };
function stopShare(tell=true){ if(!share) return; share.getTracks().forEach(t=>{ t.onended=null; t.stop(); }); share=null; live().forEach(p=>p.out?.tela?.close()); if(tell) setTv({mode:'off'}); refresh(); }
$('shareScreen').onclick=async()=>{ if(share) return stopShare(); try{ share=await navigator.mediaDevices.getDisplayMedia({video:{width:{max:1280},height:{max:720},frameRate:{ideal:24,max:30}},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}); share.getVideoTracks()[0].onended=()=>stopShare(); live().forEach(p=>video(p,'tela')); setTv({mode:'screen'}); refresh(); closePops(); }catch(e){ if(e.name!=='NotAllowedError') toast('Não consegui mostrar a tela.'); } };
if(!navigator.mediaDevices?.getDisplayMedia) $('shareScreen').hidden=true;
$('ytForm').onsubmit=e=>{ e.preventDefault(); const id=ytId($('ytLink').value); if(!id) return toast('Esse link não é de um vídeo do YouTube.'); setTv({mode:'yt',vid:id,playing:true,time:0}); $('ytLink').value=''; $('ytLink').blur(); closePops(); };
$('ytPause').onclick=()=>tv.mode==='yt'&&setTv({...tv,time:tvTime(),playing:!tv.playing}); document.querySelectorAll('[data-seek]').forEach(b=>b.onclick=()=>tv.mode==='yt'&&setTv({...tv,time:Math.max(0,tvTime()+ +b.dataset.seek)}));
$('tvOff').onclick=()=>{ share?stopShare():setTv({mode:'off'}); }; $('bigTv').onclick=$('fullTv').onclick=()=>{ if(tv.mode==='off') return toast('A TV está desligada. Coloque um vídeo primeiro.'); closePops(); front(true); }; $('tvMic').onclick=()=>$('mic').click(); $('closeTv').onclick=()=>front(false);
let emT; function emote(n){ me.emote=me.emote===n?0:n; clearTimeout(emT); if(me.emote&&n!==2) emT=setTimeout(()=>me.emote=0,3500); } document.querySelectorAll('[data-emote]').forEach(b=>b.onclick=()=>emote(+b.dataset.emote));
$('goRoom').onclick=()=>{ const r=rooms[mySlot-1]; go(r.x,UP,r.s*2.4,r.s>0?Math.PI:0); closePops(); }; $('goTv').onclick=()=>{ go(-6.7,.05,0,Math.PI/2); closePops(); };
$('third').onclick=()=>{ third=!third; $('third').textContent=third?'Ver pelos olhos':'Ver meu boneco'; }; $('sens').oninput=()=>sens=$('sens').value/10;
$('light').checked=store.get('sdb-leve')==='1'; const quality=()=>{ ratio=$('light').checked?.8:Math.min(devicePixelRatio,touch?1.4:1.75); resize(); }; $('light').onchange=()=>{ store.set('sdb-leve',$('light').checked?'1':'0'); quality(); }; quality();
$('hint').onclick=toggleSit;
/* celular deitado: o Android vira sozinho, o iPhone pede pra pessoa virar */
let ficaEmPe=false; const emPe=matchMedia('(orientation:portrait)'), podeVirar=!!document.documentElement.requestFullscreen&&!!screen.orientation?.lock;
async function deitar(){ if(!touch) return; try{ if(!document.fullscreenElement) await document.documentElement.requestFullscreen({navigationUI:'hide'}); }catch{} try{ await screen.orientation.lock('landscape'); }catch{} checkDeitar(); }
function checkDeitar(){ const escrevendo=['msg','ytLink'].includes(document.activeElement?.id); $('deitar').hidden=!(touch&&inCall&&emPe.matches&&!ficaEmPe&&!escrevendo); }
$('deitarBtn').onclick=deitar; $('emPeBtn').onclick=()=>{ ficaEmPe=true; checkDeitar(); }; $('deitarBtn').hidden=!podeVirar; $('deitarTxt').textContent=podeVirar?'Deitado dá pra ver a casa e a galera bem melhor.':'Deitado dá pra ver bem melhor. Se a tela não virar, desligue o bloqueio de rotação do celular.';
emPe.addEventListener('change',checkDeitar); document.addEventListener('focusout',()=>setTimeout(checkDeitar,300));
const line=n=>{ $('log').append(n); while($('log').children.length>200){ const v=$('log').firstChild; if(v.dataset?.u) URL.revokeObjectURL(v.dataset.u); v.remove(); } $('log').scrollTop=1e9; }, mk=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; e.textContent=x; return e; };
const note=t=>line(mk('div','sys',t)); function chat(n,t){ const d=document.createElement('div'); d.append(mk('b','',n),' '+t); line(d); if($('chat').hidden) toast(n+': '+t.slice(0,80)); }
function toggleChat(s){ $('chat').hidden=!s; $('chatBtn').className=s?'on':''; } function openChat(){ document.exitPointerLock?.(); toggleChat(true); $('msg').focus(); }
/* fotos e vídeos no chat: vão direto de pessoa pra pessoa, em pedacinhos */
const FOTO=/^image\/(png|jpeg|webp|gif)$/, VID=/^video\/(mp4|webm|quicktime)$/, LIM=25e6, PED=15000; let midT;
const elMidia=(mime,u,ctl)=>{ const e=document.createElement(VID.test(mime)?'video':'img'); if(e.tagName==='VIDEO'){ e.playsInline=true; e.controls=!!ctl; e.muted=!ctl; e.loop=!ctl; e.autoplay=true; e.preload='metadata'; } else e.alt='Foto do chat'; e.src=u; return e; };
function abreMidia(mime,u){ document.exitPointerLock?.(); $('ver').querySelector('img,video')?.remove(); $('ver').append(elMidia(mime,u,true)); $('ver').hidden=false; $('verFecha').focus(); } const fechaMidia=()=>{ $('ver').hidden=true; $('ver').querySelector('img,video')?.remove(); }; $('verFecha').onclick=fechaMidia; $('ver').onclick=e=>e.target===$('ver')&&fechaMidia();
function mostraMidia(n,mime,blob,meu){ const u=URL.createObjectURL(blob), d=document.createElement('div'), b=document.createElement('button'); d.dataset.u=u; b.type='button'; b.className='mid'; b.setAttribute('aria-label',(VID.test(mime)?'Abrir vídeo':'Abrir foto')+' de '+n); const e=elMidia(mime,u); e.autoplay=false; e.onload=e.onloadeddata=()=>$('log').scrollTop=1e9; b.append(e); b.onclick=()=>abreMidia(mime,u); d.append(mk('b','',n),b); line(d);
  if(!meu&&$('chat').hidden){ const c=$('midia'); c.replaceChildren(mk('b','',n+(VID.test(mime)?' mandou um vídeo':' mandou uma foto')),elMidia(mime,u)); c.hidden=false; c.onclick=()=>{ c.hidden=true; abreMidia(mime,u); }; clearTimeout(midT); midT=setTimeout(()=>{ c.hidden=true; c.replaceChildren(); },VID.test(mime)?14000:9000); } }
async function encolhe(f){ if(f.type==='image/gif'&&f.size<6e6) return f; try{ const b=await createImageBitmap(f,{imageOrientation:'from-image'}), k=Math.min(1,1440/Math.max(b.width,b.height)), c=document.createElement('canvas'); c.width=Math.round(b.width*k); c.height=Math.round(b.height*k); c.getContext('2d').drawImage(b,0,0,c.width,c.height); b.close(); const o=await new Promise(r=>c.toBlob(r,'image/webp',.82)); return o&&FOTO.test(o.type)?o:await new Promise(r=>c.toBlob(r,'image/jpeg',.85)); }catch{ return FOTO.test(f.type)?f:null; } }
let fila=Promise.resolve(); const mandaArquivos=l=>{ for(const f of [...l].slice(0,6)) fila=fila.then(()=>mandaMidia(f)).catch(e=>console.warn('midia',e)); };
async function mandaMidia(f){ if(!inCall) return; let b=f; if(f.type.startsWith('image/')){ b=await encolhe(f); if(!b) return toast('Não consegui abrir essa foto.'); } else if(!VID.test(f.type)) return toast('Só dá pra mandar foto ou vídeo (MP4, MOV ou WebM).'); if(b.size>LIM) return toast('Esse vídeo é grande demais. O limite é 25 MB.');
  mostraMidia(myName,b.type,b,true); const para=live(); if(!para.length) return; const buf=new Uint8Array(await b.arrayBuffer()), id=Math.random().toString(36).slice(2,10), grande=b.size>4e5, feito=new Map(para.map(p=>[p,0])); const av=()=>{ if(grande) toast(`Mandando… ${Math.round([...feito.values()].reduce((a,v)=>a+v,0)/feito.size*100)}%`); };
  await Promise.all(para.map(async p=>{ try{ p.conn.send({t:'mid',id,m:b.type,s:buf.length}); for(let o=0,i=0;o<buf.length;o+=PED,i++){ const dc=p.conn.dataChannel; const t0=Date.now(); while(dc&&dc.bufferedAmount>60000){ if(!p.open||dc.readyState!=='open'||Date.now()-t0>20000) throw new Error('caiu'); await wait(25); } if(people.get(p.id)!==p) throw new Error('saiu'); p.conn.send({t:'mp',id,d:buf.slice(o,o+PED)}); feito.set(p,Math.min(1,(o+PED)/buf.length)); if(i%40===0) av(); } }catch(e){ feito.set(p,1); } })); if(grande) toast(VID.test(b.type)?'Vídeo mandado.':'Foto mandada.'); }
function chegaMidia(p,d){ if(typeof d.id!=='string'||!(FOTO.test(d.m)||VID.test(d.m))||!(d.s>0&&d.s<=LIM)) return; p.mid??=new Map(); if(p.mid.size>=4) p.mid.delete(p.mid.keys().next().value); p.mid.set(d.id,{m:d.m,s:d.s,n:0,l:[]}); }
function pedacoMidia(p,d){ const q=p.mid?.get(d.id); if(!q) return; const a=d.d instanceof ArrayBuffer?new Uint8Array(d.d):ArrayBuffer.isView(d.d)?new Uint8Array(d.d.buffer,d.d.byteOffset,d.d.byteLength):null; if(!a) return p.mid.delete(d.id); q.l.push(a.slice()); q.n+=a.length; if(q.n>q.s) return p.mid.delete(d.id); if(q.n===q.s){ p.mid.delete(d.id); mostraMidia(p.name,q.m,new Blob(q.l,{type:q.m})); } }
$('arquivo').onchange=e=>{ mandaArquivos(e.target.files); e.target.value=''; }; $('anexo').onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); $('arquivo').click(); } };
addEventListener('paste',e=>{ if(inCall&&e.clipboardData?.files.length){ e.preventDefault(); mandaArquivos(e.clipboardData.files); } });
addEventListener('dragover',e=>{ if(inCall&&[...e.dataTransfer.types].includes('Files')){ e.preventDefault(); document.body.classList.add('solta'); } }); addEventListener('dragleave',e=>{ if(!e.relatedTarget) document.body.classList.remove('solta'); }); addEventListener('drop',e=>{ if(!inCall) return; e.preventDefault(); document.body.classList.remove('solta'); if(e.dataTransfer.files.length) mandaArquivos(e.dataTransfer.files); });
$('chatBtn').onclick=()=>toggleChat($('chat').hidden); $('say').onsubmit=e=>{ e.preventDefault(); const t=$('msg').value.trim(); if(t){ send({t:'chat',text:t}); chat(myName,t); $('msg').value=''; } else $('msg').blur(); };
$('copy').onclick=async()=>{ try{ await navigator.clipboard.writeText(location.href); toast('Link copiado. Manda pra galera.'); }catch{ toast(location.href); } };
$('leave').onclick=async()=>{ inCall=false; send({t:'bye'}); await wait(200); peer.destroy(); location.reload(); }; addEventListener('pagehide',()=>{ if(inCall){ send({t:'bye'}); peer.destroy(); } });

/* escolha do boneco na entrada */
let preview, tocou=escolheu; function rebuild(){ if(preview){ preview.dead=true; scene.remove(preview.g); } preview=makeAvatar(look); preview.tag.visible=false; preview.g.position.set(-1.6,.05,3); preview.g.rotation.y=-1.98; scene.add(preview.g); [...$('pessoas').children].forEach((b,i)=>b.setAttribute('aria-pressed',i+1===look.p)); }
for(let i=1;i<=N_PESSOAS;i++){ const b=document.createElement('button'); b.type='button'; b.style.backgroundImage=`url(pessoas/p${i}.webp)`; b.setAttribute('aria-label','Personagem '+i); b.onclick=()=>{ look={p:i}; tocou=true; rebuild(); }; $('pessoas').append(b); } rebuild();
const sugere=()=>{ if(tocou) return; const n=$('name').value.toLowerCase(), d=DONO.find(([re])=>re.test(n)); if(d&&look.p!==d[1]){ look={p:d[1]}; rebuild(); } }; $('name').addEventListener('input',sugere); sugere();

/* ================= LAÇO ================= */
const frustum=new THREE.Frustum(), fm=new THREE.Matrix4(), ball=new THREE.Sphere(new THREE.Vector3(),1.3);
let micAn=null; const micBuf=new Uint8Array(256); function micLevel(){ if(!ctx||!micGain) return; if(!micAn){ micAn=ctx.createAnalyser(); micAn.fftSize=256; micGain.connect(micAn); } micAn.getByteTimeDomainData(micBuf); let m=0; for(const v of micBuf) m=Math.max(m,Math.abs(v-128)); me.level+=(clamp(m/40,0,1)-me.level)*.45; }
let prev=performance.now(), slow=0, seatT=0;
function frame(now){ const raw=(now-prev)/1000, dt=Math.min(.05,raw), t=now/1000; prev=now;
  if(!inCall){ camera.position.set(.35,1.55,3.55); const wide=innerWidth>700; camera.rotation.set(-.07,wide?1.62:1.25,0); if(wide) camera.setViewOffset(innerWidth+440,innerHeight,0,0,innerWidth,innerHeight); else camera.clearViewOffset(); animate(preview,dt,t,{speed:0,emote:Math.floor(t)%9<3?1:0}); }
  else { if(camera.view) camera.clearViewOffset();
    if(!isFront()) step(dt); const h=me.sit?clamp((myAv.hy||1.13)+.07,.9,1.4):clamp((myAv.headY||1.55)+.08,1.5,1.82); let ex=me.x, ey=me.y+h, ez=me.z;
    if(third){ const c=Math.cos(me.pitch), bx=Math.sin(me.yaw)*c, by=-Math.sin(me.pitch), bz=Math.cos(me.yaw)*c; let d=.3; for(;d<2.9;d+=.12){ const X=ex+bx*d,Y=ey+.15+by*d,Z=ez+bz*d; if(Y<me.y+.2||(me.y<UP-1&&inHouse(X,Z)&&Y>UP-.35)||Y>ROOF-.15&&inHouse(X,Z)||solids.some(s=>X>s[0]-.15&&X<s[1]+.15&&Y>s[2]&&Y<s[3]&&Z>s[4]-.15&&Z<s[5]+.15)) break; } d=Math.max(.3,d-.12); ex+=bx*d; ey+=.15+by*d; ez+=bz*d; }
    const k=1-Math.exp(-dt*22); camera.position.set(ex,Math.abs(ey-camera.position.y)>1?ey:camera.position.y+(ey-camera.position.y)*k,ez); camera.rotation.set(me.pitch,me.yaw,0);
    me.first=!third; myAv.g.position.set(me.x,me.y,me.z); myAv.g.rotation.y=me.yaw; micLevel(); animate(myAv,dt,t,me); frustum.setFromProjectionMatrix(fm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const p of people.values()){ if(!p.av) continue; const g=p.av.g, q=1-Math.exp(-dt*11); if(g.position.distanceToSquared(p.to)>25) g.position.copy(p.to); else g.position.lerp(p.to,q); let a=p.to.yaw-g.rotation.y; a=Math.atan2(Math.sin(a),Math.cos(a)); g.rotation.y+=a*q; { ball.center.set(g.position.x,g.position.y+1,g.position.z); const far=g.position.distanceTo(camera.position), vis=frustum.intersectsSphere(ball); if(p.placed) g.visible=vis; p.wait=(p.wait||0)+dt; if(vis&&(far<9||p.wait>(far<20?.045:.09))){ animate(p.av,p.wait,t,{speed:p.speed,dir:p.dir,emote:p.emote,sit:p.sit,pitch:p.to.pitch,level:p.level}); p.wait=0; } } const f=Math.atan2(camera.position.x-g.position.x,camera.position.z-g.position.z)-g.rotation.y; p.av.tag.rotation.y=f; }
    mixAudio(); if(now>seatT){ seatT=now+200; const s=!me.sit&&nearSeat(); $('hint').hidden=!s&&!me.sit; $('hint').textContent=(me.sit?'Levantar':'Sentar')+(touch?'':' (E)'); }
    if(me.y>UP-1){ const i=clamp(Math.floor((me.x-X0)/5),0,5); roomLight.position.set(X0+i*5+2.5,ROOF-.5,me.z>0?5:-5); } else roomLight.position.set(2,4.4,2); }
  /* se engasgar, baixa a resolução sozinho */
  if(document.visibilityState==='visible'&&raw<.5){ slow=slow*.98+raw*.02; if(slow>.036&&ratio>.65){ ratio*=.85; slow=.016; resize(); } }
  if(!isFront()){ camera.updateMatrixWorld(); placeTv(); renderer.render(scene,camera); } requestAnimationFrame(frame); }
requestAnimationFrame(frame); window.__ok=true;
Object.assign(window,{__sdb:{me,people,go,hits,floorAt,step,keys,rooms,seats,setTv,renderer,camera,get tv(){return tv},UP}});
