/* a roda em 3D: um disco de vinil inclinado, com a capa no meio. O som nasce na capa e corre até a borda em ondas:
   em volta do disco estão os graves e agudos, da capa pra borda está o tempo. Sem música, ele fica quase liso */
import * as T from '../react/lib/three.module.min.js';
import {RoomEnvironment} from '../react/lib/RoomEnvironment.js';
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches, N=12, n=N/2+1;
/* mesma conta do oklch() do CSS, porque o three não lê essa cor */
const oklch=(L,C,h,c=new T.Color())=>{ const a=C*Math.cos(h*Math.PI/180), b=C*Math.sin(h*Math.PI/180), l=(L+.3963*a+.2158*b)**3, m=(L-.1056*a-.0639*b)**3, s=(L-.0895*a-1.2915*b)**3, f=x=>Math.min(1,Math.max(0,x)); return c.setRGB(f(4.0767*l-3.3077*m+.231*s),f(-1.2685*l+2.6098*m-.3413*s),f(-.0042*l-.7034*m+1.7076*s),T.LinearSRGBColorSpace); };
function palco(tela){
  const r=new T.WebGLRenderer({canvas:tela,alpha:true,antialias:true,powerPreference:'low-power'}); r.setPixelRatio(Math.min(devicePixelRatio||1,1.75)); r.shadowMap.enabled=true; r.shadowMap.type=T.PCFShadowMap;
  const c=new T.Scene(), cam=new T.PerspectiveCamera(30,1,1,40); cam.position.z=12.7; const pm=new T.PMREMGenerator(r); c.environment=pm.fromScene(new RoomEnvironment(),.04).texture; c.environmentIntensity=.5;
  const sol=new T.DirectionalLight('#fff',1.7); sol.position.set(-2.6,4.2,8.5); sol.castShadow=true; sol.shadow.mapSize.set(1024,1024); sol.shadow.radius=14; sol.shadow.bias=-.0008; Object.assign(sol.shadow.camera,{left:-4.5,right:4.5,top:4.5,bottom:-4.5,near:2,far:18}); c.add(sol);
  const chao=new T.Mesh(new T.PlaneGeometry(9,9),new T.ShadowMaterial({opacity:.13})); chao.position.z=-1.35; chao.receiveShadow=true; c.add(chao);
  const g=new T.Group(); c.add(g); const barro=()=>new T.MeshPhysicalMaterial({roughness:.38,clearcoat:.35,clearcoatRoughness:.3});
  const RC=1.16, RB=2.82, A=176, B=54, W=(A+1)*(B+1), pos=new Float32Array(W*3), cor=new Float32Array(W*3), uv=new Float32Array(W*2), idx=[]; chao.position.z=-1; g.add(chao);
  for(let i=0;i<A;i++) for(let j=0;j<B;j++){ const q=i*(B+1)+j, w=q+B+1; idx.push(q,w,q+1,w,w+1,q+1); }
  const R=j=>j===B?RB-.02:RC-.12+(RB-RC+.12)*Math.min(1,j/(B-1)); for(let i=0;i<=A;i++) for(let j=0;j<=B;j++){ const o=i*(B+1)+j, a=i/A*Math.PI*2, r=R(j); pos[o*3]=Math.sin(a)*r; pos[o*3+1]=Math.cos(a)*r; uv[o*2]=.5+Math.sin(a)*r/RB/2; uv[o*2+1]=.5+Math.cos(a)*r/RB/2; }
  const desenho=f=>{ const c=document.createElement('canvas'); c.width=c.height=1024; const x=c.getContext('2d'); x.translate(512,512); f(x); const t=new T.CanvasTexture(c); t.anisotropy=8; return t; };
  const sulcos=desenho(x=>{ x.fillStyle='#808080'; x.fillRect(-512,-512,1024,1024); for(let r=214;r<500;r+=9){ x.strokeStyle='#303030'; x.lineWidth=2.6; x.beginPath(); x.arc(0,0,r,0,7); x.stroke(); } });
  const brilho=desenho(x=>{ x.fillStyle='#000'; x.fillRect(-512,-512,1024,1024); const k=x.createConicGradient(-.62,0,0); for(const m of [0,.5]) for(const [d,v] of [[0,0],[.06,.05],[.1,.5],[.14,.05],[.2,0]]) k.addColorStop(m+d,`rgba(255,255,255,${v})`); x.fillStyle=k; x.fillRect(-512,-512,1024,1024); });
  const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('color',new T.BufferAttribute(cor,3)); geo.setAttribute('uv',new T.BufferAttribute(uv,2)); geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(W*3),3)); geo.setIndex(idx);
  const vinil=new T.Mesh(geo,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:.8,clearcoatRoughness:.16,bumpMap:sulcos,bumpScale:1.4,emissiveMap:brilho,emissive:'#fff',emissiveIntensity:.5,side:T.DoubleSide})); vinil.castShadow=vinil.receiveShadow=true; vinil.frustumCulled=false; g.add(vinil);
  const p=[[0,-.1]]; for(let i=0;i<=16;i++){ const a=-Math.PI/2+i/16*Math.PI; p.push([RC-.02+.07*Math.cos(a),.09*Math.sin(a)]); } p.push([0,.09]);
  const moeda=new T.Mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),96).rotateX(Math.PI/2),barro()); moeda.position.z=.13; moeda.castShadow=true; g.add(moeda);
  const capa=new T.Mesh(new T.CircleGeometry(RC-.01,96),new T.MeshBasicMaterial({toneMapped:false})); capa.position.z=.225; capa.visible=false; g.add(capa);
  /* cada anel guarda o som de um instante; a cada 1/60 s tudo anda um anel pra fora */
  const H=Array.from({length:B},()=>new Float32Array(n)), suave=new Float32Array(n), antes=new Float32Array(n); let resto=0, ultT=0; const fundo=new T.Color(), vivo=new T.Color();
  const angulo=Array.from({length:A+1},(_,i)=>{ const x=i%A/A*N, k0=Math.floor(x), f=x-k0, q=k=>{ k%=N; return k<=N/2?k:N-k; }; return [q(k0),q(k0+1),f*f*(3-2*f)]; });
  const molda=E=>{ resto=Math.min(.1,resto+E.t-ultT); ultT=E.t; const P=Math.floor(resto*60); antes.set(suave); for(let k=0;k<n;k++){ const a=E.v[Math.max(0,k-1)], b=E.v[k], c=E.v[Math.min(n-1,k+1)], alvo=(a+2*b+c)/4; suave[k]+=(alvo-suave[k])*Math.min(1,P*.24); } for(let q=1;q<=P;q++){ const u=H.pop(); for(let k=0;k<n;k++) u[k]=antes[k]+(suave[k]-antes[k])*q/P; H.unshift(u); } resto-=P/60;
    const f0=resto*60; for(let i=0;i<=A;i++){ const [k,l,m]=angulo[i]; for(let j=0;j<=B;j++){ const o=(i*(B+1)+j)*3, jj=Math.min(j,B-1), h=H[jj], hh=H[Math.max(0,jj-1)], x=h[k]+(h[l]-h[k])*m, y=hh[k]+(hh[l]-hh[k])*m, u=jj/(B-1), c=x+(y-x)*f0, e=Math.max(0,c-.12), z=e*Math.sqrt(e)*Math.min(1,u*4)*(1-.45*u); pos[o+2]=z*1.05-(j===B?.09:0); const q=Math.min(1,z*2.1); cor[o]=fundo.r+(vivo.r-fundo.r)*q; cor[o+1]=fundo.g+(vivo.g-fundo.g)*q; cor[o+2]=fundo.b+(vivo.b-fundo.b)*q; } }
    geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true; geo.computeVertexNormals(); const M=geo.attributes.normal.array; for(let j=0;j<=B;j++){ const o=j*3, e=(A*(B+1)+j)*3, x=M[o]+M[e],y=M[o+1]+M[e+1],z=M[o+2]+M[e+2],h=Math.hypot(x,y,z)||1; M[o]=M[e]=x/h; M[o+1]=M[e+1]=y/h; M[o+2]=M[e+2]=z/h; } };
  let ultCor=-1, lado=0;
  return { mede(){ const w=tela.clientWidth; if(w&&w!==lado){ lado=w; r.setSize(w,w,false); return true; } },
    capa(i){ capa.material.map?.dispose(); capa.material.map=null; capa.visible=!!i; if(i){ const t=new T.Texture(i), k=i.naturalWidth/i.naturalHeight; t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; if(k>1){ t.repeat.x=1/k; t.offset.x=(1-1/k)/2; }else{ t.repeat.y=k; t.offset.y=(1-k)/2; } t.needsUpdate=true; capa.material.map=t; } capa.material.needsUpdate=true; },
    pinta(E){ if(!lado) return; const chave=E.h+(E.escuro?1000:0); if(Math.abs(chave-ultCor)>.2){ ultCor=chave; oklch(.27,.06,E.h,fundo); oklch(.76,.16,E.h,vivo); E.escuro?oklch(.5,.12,E.h,moeda.material.color):oklch(.93,.035,E.h,moeda.material.color); }
      molda(E); g.rotation.set(-.66+E.solta*.13*Math.sin(E.t*.8),E.solta*.34*Math.sin(E.t*.55),E.solta*.06*Math.sin(E.t*.43)); capa.rotation.z=-E.disco-E.pulo; g.scale.setScalar(1.02+E.grave*.05); moeda.position.z=.13+E.grave*.12; capa.position.z=.225+E.grave*.12; r.render(c,cam); } };
}
/* aparelho sem 3D: a mesma ideia desenhada no plano */
function plano(tela){ const g=tela.getContext('2d'); let W=0; return { mede(){ const w=Math.round(tela.clientWidth*Math.min(devicePixelRatio||1,2)); if(w&&w!==W){ tela.width=tela.height=W=w; return true; } }, capa:null,
  pinta(E){ g.clearRect(0,0,W,W); g.save(); g.translate(W/2,W/2); g.fillStyle=`oklch(${E.escuro?.3:.95} .05 ${E.h})`; g.beginPath(); g.arc(0,0,W*.25,0,7); g.fill(); g.rotate(E.giro); g.lineCap='round'; g.lineWidth=W*.03; g.strokeStyle=`oklch(.72 .15 ${E.h})`; g.beginPath(); for(let i=0;i<N;i++){ const k=i<=N/2?i:N-i, a=i/N*Math.PI*2, s=Math.sin(a), q=-Math.cos(a), R=W*.275, L=W*.17*E.v[k]+.1; g.moveTo(s*R,q*R); g.lineTo(s*(R+L),q*(R+L)); } g.stroke(); g.restore(); } }; }
const imagem=async u=>{ const i=new Image(); if(!u.startsWith('data:')) i.crossOrigin='anonymous'; i.src=u; await i.decode(); return i; };
export function roda(tela){
  let pal; try{ pal=palco(tela); }catch(e){ console.warn('sem 3D',e); const c=tela.cloneNode(); tela.replaceWith(c); tela=c; pal=plano(c); }
  const alvo=new Float32Array(n), E={v:new Float32Array(n),h:155,t:0,giro:0,disco:0,grave:0,escuro:true,solta:.45,pulo:0}; let an=null, D=null, toca=false, h=155, ult=0, id=0, teto=.35, vez=0;
  const mede=()=>{ if(pal.mede()) pal.pinta(E); }; new ResizeObserver(mede).observe(tela);
  /* de 50 Hz a 9 kHz em passos musicais; um lado é o espelho do outro, pra argola fechar sem emenda */
  function le(){ if(!an) return false; D??=new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(D); const hz=an.context.sampleRate/an.fftSize; let tot=0,pico=0; for(let i=0;i<n;i++){ const x=Math.floor(50*Math.pow(180,i/n)/hz), y=Math.max(x+1,Math.ceil(50*Math.pow(180,(i+1)/n)/hz)); let m=0; for(let k=x;k<y&&k<D.length;k++) m=Math.max(m,D[k]); alvo[i]=Math.pow(m/255,1.9)*(1+i/n*.9); pico=Math.max(pico,alvo[i]); tot+=m; } teto=Math.max(.25,pico,teto*.995); for(let i=0;i<n;i++) alvo[i]/=teto; return tot>0; }
  function passo(t){ const dt=Math.min(.05,(t-ult)/1000||0); ult=t; E.t+=dt; const som=toca&&le(); E.h+=(((h-E.h+540)%360)-180)*Math.min(1,dt*3); E.solta+=((toca?1:.45)-E.solta)*Math.min(1,dt*1.5); E.pulo*=Math.exp(-dt*3.2); if(E.pulo<.002) E.pulo=0; E.giro+=dt*(toca?.16:.05); if(toca) E.disco+=dt*.45;
    for(let i=0;i<n;i++){ const a=som?alvo[i]:toca?.34+.3*Math.sin(E.t*5.2+i*.5)+.16*Math.sin(E.t*3.1-i*1.1):.05+.045*Math.sin(E.t*1.6+i*.8); E.v[i]+=(a-E.v[i])*Math.min(1,dt*(a>E.v[i]?30:13)); }
    E.grave+=((som?(alvo[0]+alvo[1]+alvo[2])/3:0)-E.grave)*Math.min(1,dt*18); pal.pinta(E); }
  const laco=t=>{ id=requestAnimationFrame(laco); passo(t); }; E.v.fill(.05); mede(); if(!calmo) laco(performance.now());
  return { som(a){ if(a===an) return; an=a; D=null; teto=.35; }, toca(v){ if(v===toca) return; toca=v; if(calmo){ cancelAnimationFrame(id); id=0; if(v) laco(performance.now()); } }, cor(x){ h=x; document.documentElement.style.setProperty('--h',x); if(!id){ E.h=x; pal.pinta(E); } },
    /* devolve false quando a imagem não pode ir pro 3D; aí a página mostra ela por cima, plana */
    async capa(u){ const v=++vez; if(!u||!pal.capa){ pal.capa?.(null); E.escuro=!u; if(!id) pal.pinta(E); return !u; } try{ const i=await imagem(u); if(v!==vez) return true; pal.capa(i); E.escuro=false; if(!calmo) E.pulo=Math.PI*4; if(!id) pal.pinta(E); return true; }catch{ if(v===vez) pal.capa(null); return false; } } };
}
/* a cor mais viva da capa vira a cor da página; capa cinza fica no verde */
export async function corDaCapa(url){ if(!url) return 155; try{ const i=new Image(); i.crossOrigin='anonymous'; i.src=url; await i.decode(); const c=document.createElement('canvas'); c.width=c.height=36; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(i,0,0,36,36); const d=g.getImageData(0,0,36,36).data, B=new Float64Array(36); let tot=0;
  for(let p=0;p<d.length;p+=4){ const L=x=>{ x/=255; return x<=.04045?x/12.92:((x+.055)/1.055)**2.4; }, r=L(d[p]),v=L(d[p+1]),b=L(d[p+2]), l=Math.cbrt(.4122*r+.5363*v+.0515*b),m=Math.cbrt(.2119*r+.6807*v+.1074*b),s=Math.cbrt(.0883*r+.2817*v+.63*b), A=1.978*l-2.4286*m+.4506*s, Z=.0259*l+.7828*m-.8087*s, C=Math.hypot(A,Z); if(C<.035) continue; const h=(Math.atan2(Z,A)*180/Math.PI+360)%360; B[Math.floor(h/10)]+=C*C; tot+=C; }
  if(tot<6) return 155; let m=0; for(let k=0;k<36;k++) if(B[k]+B[(k+1)%36]*.5+B[(k+35)%36]*.5>B[m]+B[(m+1)%36]*.5+B[(m+35)%36]*.5) m=k; return m*10+5; }catch{ return 155; } }
