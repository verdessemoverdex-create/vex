/* ================= ROSTO: pele, olhos, cabelo, emoções e boca =================
   A pele deixa a luz entrar e sair avermelhada, o olho é molhado e o cabelo brilha no sentido do fio. */
const PELE_LUZ=`uniform vec3 uSH[4]; varying float vAO; vec3 luzSH(vec3 n){ return max(uSH[0]+2.*(uSH[1]*n.x+uSH[2]*n.y+uSH[3]*n.z),uSH[0]*.24)*1.28; }
float brilhoGGX(float nh,float a){ a*=a; float a2=a*a, d=nh*nh*(a2-1.)+1.; return a2/(3.14159*d*d); }
float poroR(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float poro(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(poroR(i),poroR(i+vec2(1.,0.)),f.x),mix(poroR(i+vec2(0.,1.)),poroR(i+1.),f.x),f.y); }`;
function pele(m,sh,tipo){ m.customProgramCacheKey=()=>'pele'+tipo; m.onBeforeCompile=s=>{ s.uniforms.uSH={value:sh};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float _ao; varying float vAO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAO=_ao;');
  let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+PELE_LUZ);
  if(tipo==='head') f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#if defined(USE_NORMALMAP_TANGENTSPACE) && defined(USE_ROUGHNESSMAP)
 { float pk=(1.-smoothstep(.45,1.5,length(vViewPosition)))*texture2D(roughnessMap,vRoughnessMapUv).b; if(pk>.02){ vec2 q=vMapUv*430.; float h=poro(q)+.6*poro(q*2.13); vec2 g=vec2(poro(q+vec2(.35,0.))+.6*poro((q+vec2(.35,0.))*2.13),poro(q+vec2(0.,.35))+.6*poro((q+vec2(0.,.35))*2.13))-h; normal=normalize(normal-(tbn[0]*g.x+tbn[1]*g.y)*.2*pk); } }
#endif`);
  if(tipo==='opacity'||tipo==='eye') f=f.replace('#include <map_fragment>','#include <map_fragment>\n'+(tipo==='eye'?'diffuseColor.rgb=pow(diffuseColor.rgb,vec3(.94))*1.12;':''));
  const G='inverseTransformDirection(nonPerturbedNormal,viewMatrix)';
  f=f.replace('#include <lights_fragment_maps>',`vec3 _w=inverseTransformDirection(normal,viewMatrix), _v=inverseTransformDirection(geometryViewDir,viewMatrix), _e; float nv=max(dot(_w,_v),.03);
 vec3 _l=vec3(dot(uSH[1],vec3(.3,.5,.2)),dot(uSH[2],vec3(.3,.5,.2)),dot(uSH[3],vec3(.3,.5,.2))); vec3 _d=normalize(_l+vec3(0.,.12,0.)+_v*.02); vec3 _k=max(luzSH(_d)-uSH[0]*.75,vec3(0.)); vec3 _h=normalize(_d+_v); float nl=max(dot(_w,_d),0.), nh=max(dot(_w,_h),0.), vh=max(dot(_v,_h),0.);
`+(tipo==='eye'?` float _a0=clamp(vAO,0.,1.), _ao=mix(.4,1.,sqrt(_a0)); _e=mix(luzSH(_w),uSH[0]*1.28,.35)*_ao; float fr=.03+.97*pow(1.-vh,5.); reflectedLight.directSpecular+=_k*3.1416*nl*min(brilhoGGX(nh,.26)*fr*.25/nv,6.)*_ao;
 /* pontinho de luz no olho: é o que dá vida */ vec3 cl=normalize(normalize(_v*.9+vec3(0.,.55,0.)+_d*.55)+_v); reflectedLight.directSpecular+=uSH[0]*smoothstep(.9962,.9988,dot(_w,cl))*3.4*smoothstep(.02,.2,_a0);`
:tipo==='opacity'?` float _ao=mix(.42,1.,clamp(vAO,0.,1.)); _e=mix(luzSH(_w),uSH[0]*1.28,.25)*_ao;
 vec3 p1=dFdx(vViewPosition),p2=dFdy(vViewPosition); vec2 u1=dFdx(vMapUv),u2=dFdy(vMapUv); vec3 T=inverseTransformDirection(normalize(p2*u1.x-p1*u2.x+vec3(1e-6)),viewMatrix); float ru=poro(vMapUv*vec2(260.,9.))-.5; vec3 T1=normalize(T+_w*(.12+ru*.35)), T2=normalize(T-_w*(.14-ru*.4)); float a1=dot(T1,_h),a2=dot(T2,_h), s1=pow(max(1.-a1*a1,0.),46.), s2=pow(max(1.-a2*a2,0.),13.);
 vec3 kz=_k+uSH[0]*.3; reflectedLight.directSpecular+=kz*(s1*.018+s2*diffuseColor.rgb*.34)*_ao*_ao*smoothstep(-.25,.35,dot(_w,_d));`
:` float sk=0.;
#ifdef USE_ROUGHNESSMAP
 sk=texelRoughness.b;
#endif
 float _ao=mix(${tipo==='head'?'.2':'.06'},1.,clamp(vAO,0.,1.)); vec3 _g=${G}; vec3 na=normalize(mix(_w,_g,.85)), nb=normalize(mix(_w,_g,.45)), eg=luzSH(nb); _e=mix(luzSH(_w),vec3(luzSH(na).r,eg.g,luzSH(_w).b),sk); _e=mix(_e,uSH[0]*vec3(1.42,1.2,1.12),.16*sk);
 _e=mix(_e,vec3(dot(_e,vec3(.3333))),.24*sk); _e+=_k*(nl*.5-.17); _e=max(_e,uSH[0]*.2); _e*=mix(vec3(_ao),pow(vec3(_ao),vec3(.70,1.05,1.18)),sk);
 _e+=uSH[0]*pow(1.-nv,3.5)*mix(.34,.20,sk)*_ao;
 { float r=clamp(material.roughness,.2,1.), fr=.03+.97*pow(1.-vh,5.); float sp=mix(brilhoGGX(nh,r),brilhoGGX(nh,r*.62)*.35+brilhoGGX(nh,r*1.15)*.65,sk)*fr*.25/mix(nv,1.,.4); reflectedLight.directSpecular+=_k*3.1416*nl*min(sp,3.)*_ao; }`)+`
 irradiance+=_e*PI;
#if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
 radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*clamp(dot(uSH[0],vec3(.4))*1.6,0.,1.)*_ao;
#endif`); s.fragmentShader=f; }; return m; }

/* ---------- emoções ---------- */
/* cada uma é uma mistura de músculos do rosto, mais a postura: cabeça pra frente (c), de lado (l) e ombros (o) */
const EMO=[{n:'Normal',m:{smileL:.05,smileR:.05}},
 {n:'Feliz',m:{smileL:1,smileR:1,ee:.3,squint:.34,browUp:.22},c:.05,fala:'falarE'},
 {n:'Triste',m:{browIn:.95,frown:.85,squint:.12,blinkL:.18,blinkR:.18,press:.2},c:-.2,l:.05,o:-.1,leg:'tristeP',fala:'falarT',olho:-.16},
 {n:'Bravo',m:{browDown:1,squint:.45,sneer:.38,press:.6,frown:.35},c:-.09,o:.05,leg:'bravoP',fala:'falarE'},
 {n:'Surpreso',m:{browUp:1,wide:.95,jaw:.36,oh:.25},c:.08,o:.12,fala:'falarE'},
 {n:'Com medo',m:{browIn:.9,browUp:.35,wide:.8,stretch:.75,jaw:.12},c:-.04,o:.2,leg:'medoP',treme:1},
 {n:'Com nojo',m:{sneer:1,browDown:.55,squint:.5,frown:.45,tongue:.12},c:.06,l:-.08},
 {n:'Convencido',m:{smileR:.85,browL:.85,squint:.22,blinkL:.12,blinkR:.12},c:.1,l:.07,fala:'falarE'},
 {n:'Desconfiado',m:{squint:.75,browDown:.45,browL:.55,press:.35,smileL:.05},c:-.05,l:-.12},
 {n:'Com sono',m:{blinkL:.52,blinkR:.52,browUp:.22,jaw:.05,frown:.12},c:-.15,l:.06,o:-.12,sono:1},
 {n:'Apaixonado',m:{smileL:.6,smileR:.6,browIn:.6,squint:.15,blinkL:.12,blinkR:.12},c:.04,l:.13},
 {n:'Piscadinha',m:{blinkL:1,smileL:.75,smileR:.45,browDown:.12},l:.09,t:1.1},
 {n:'Beijo',m:{pucker:1,blinkL:.55,blinkR:.55,browUp:.2},c:-.05,t:1.5},
 {n:'Língua',m:{tongue:1.0,jaw:.5,smileL:.5,smileR:.5,squint:.35,browUp:.3},t:2.2}], VIS=['aa','ee','ih','oh','ou','pp','ff','ss','ch','dd'], NOBOCA={frown:.35,press:0,pucker:.2,jaw:.35,stretch:.4,oh:0,tongue:.1,smileL:.6,smileR:.6,sneer:.6};
/* ---------- boca pelo som: acha as vogais pela ressonância da voz, e os sons de S, F, P e M ---------- */
const boX=new Float32Array(1024), boY=new Float32Array(256), boR=new Float64Array(13), boA=new Float64Array(13), boT=new Float64Array(13), boW=Float32Array.from({length:256},(_,i)=>.54-.46*Math.cos(6.2832*i/255)), BOF=Array.from({length:62},(_,i)=>200+i*50), boC=BOF.map(f=>Float32Array.from({length:13},(_,k)=>Math.cos(6.28318*f/12000*k))), boS=BOF.map(f=>Float32Array.from({length:13},(_,k)=>Math.sin(6.28318*f/12000*k)));
const VOGAL=[['aa',750,1280],['ee',500,1880],['ih',310,2300],['oh',500,920],['ou',330,760]].map(([n,a,b])=>[n,Math.log(a),Math.log(b)]);
function ouveBoca(an,o,fem,dt){ an.getFloatTimeDomainData(boX); let e=0, h=0; for(let i=1;i<1024;i++){ const v=boX[i], d=v-boX[i-1]; e+=v*v; h+=d*d; } const rms=Math.sqrt(e/1024), hf=e>1e-7?h/e:0; const R=o.r??={}; o.pico=Math.max((o.pico||.02)*Math.exp(-dt*.12),rms,.012); o.medio=(o.medio||0)+(rms-(o.medio||0))*(1-Math.exp(-dt*7));
  for(const k of VIS) R[k]=0; const q=rms/o.pico, ab=clamp((q-.055)/.5,0,1)**.65; o.ab=ab; if(ab<=0) return R;
  if(hf>.24){ const s=clamp((hf-.24)/.22,0,1); R.ss=ab*.55+.4*s; if(q<.2) R.ff=.8*(1-s*.5); } else if(hf>.11) R.ch=clamp((hf-.11)/.08,0,1)*.8;
  const voz=clamp(1-(hf-.08)/.2,0,1); if(voz>0){ for(let i=0,p=0;i<256;i++){ const j=i*4, v=(boX[j]+boX[j+1]+boX[j+2]+boX[j+3])*.25; boY[i]=(v-.93*p)*boW[i]; p=v; } for(let k=0;k<13;k++){ let s=0; for(let i=k;i<256;i++) s+=boY[i]*boY[i-k]; boR[k]=s; } let E=boR[0]*1.0002+1e-12; boA.fill(0); boA[0]=1; for(let i=1;i<13;i++){ let a=boR[i]; for(let j=1;j<i;j++) a+=boA[j]*boR[i-j]; const r=-a/E; boT.set(boA); for(let j=1;j<i;j++) boA[j]=boT[j]+r*boT[i-j]; boA[i]=r; E*=1-r*r; if(E<=0) break; }
    const S=o.s??=new Float32Array(62); for(let f=0;f<62;f++){ let x=0,y=0; for(let k=0;k<13;k++){ x+=boA[k]*boC[f][k]; y+=boA[k]*boS[f][k]; } S[f]=-Math.log(x*x+y*y+1e-9); }
    const es=fem?1.16:1; let f1=0,f2=0; for(let f=1;f<61;f++) if(S[f]>=S[f-1]&&S[f]>S[f+1]){ const z=BOF[f]/es; if(!f1){ if(z>210&&z<1050) f1=z; } else if(!f2&&z>f1+230&&z<2900) f2=z; } if(f1){ if(!f2) f2=f1<450?800:1100; const k=1-Math.exp(-dt*26); o.f1=(o.f1||500)+(f1-(o.f1||500))*k; o.f2=(o.f2||1400)+(f2-(o.f2||1400))*k; }
    if(o.f1){ const a=Math.log(o.f1), b=Math.log(o.f2); let t=0; const W=VOGAL.map(([n,x,y])=>{ const w=Math.exp(-((a-x)**2*1.1+(b-y)**2*1.5)/.075); t+=w; return w; }); VOGAL.forEach(([n],i)=>R[n]=W[i]/(t+.02)*ab*voz*(n==='aa'?1:.95)); } }
  /* boca fecha no P, B e M: o som cai de repente ou fica só o grave */ if(o.medio>o.pico*.16&&rms<o.medio*.5) R.pp=clamp(1.15-rms/(o.medio*.5),0,1)*.95; else if(voz>.8&&q<.42&&hf<.006) R.pp=.7; if(R.pp>.3) for(const [n] of VOGAL) R[n]*=1-R.pp*.8; else if(rms>o.medio*1.5&&q>.25) R.dd=.35; return R; }
/* risada contagia quem está perto */
function rindoPerto(av){ const p=av.g.position; for(const q of people.values()) if(q.av&&q.av!==av&&q.emote===7&&q.av.g.position.distanceToSquared(p)<14) return true; return myAv&&myAv!==av&&me.emote===7&&myAv.g.position.distanceToSquared(p)<14; }
const olhoA=new THREE.Vector3(), olhoB=new THREE.Vector3();
/* contato visual: o olho procura o rosto mais perto, sem girar a cabeça que é da pessoa */
function miraOlho(av,s,t){ /* com a câmera perto e ligada, olha pra lente */ if((cam3.liga||cam3.self)&&!(cam3.by&&!cam3.self)&&(t%7)<5.6){ av.B.Bip01_Head.getWorldPosition(olhoA); olhoB.copy(cam3.P).sub(olhoA); if(olhoB.lengthSq()<7){ const d=Math.hypot(olhoB.x,olhoB.z)||1e-3, y=volta(Math.atan2(-olhoB.x,-olhoB.z)-av.g.rotation.y), p=Math.atan2(olhoB.y-.07,d)-clamp(s.pitch||0,-1,1)*.72; if(Math.abs(y)<.7&&Math.abs(p)<.6) return [clamp(y,-.44,.44),clamp(p,-.3,.28)]; } }
  if(t>(av.miT||0)){ av.miT=t+.5+Math.random()*2.2; av.mi=null; if(Math.random()<.82){ let b=9; const tenta=o=>{ if(!o?.ready||o===av) return; const d=o.g.position.distanceToSquared(av.g.position)*(o===falante?.35:1); if(d<b){ b=d; av.mi=o; } }; for(const q of people.values()) tenta(q.av); if(inCall) tenta(myAv); } }
  if(!av.mi||av.mi.dead||!av.mi.B) return null; av.B.Bip01_Head.getWorldPosition(olhoA); av.mi.B.Bip01_Head.getWorldPosition(olhoB); olhoB.sub(olhoA); const d=Math.hypot(olhoB.x,olhoB.z)||1e-3; const y=volta(Math.atan2(-olhoB.x,-olhoB.z)-av.g.rotation.y), p=Math.atan2(olhoB.y,d)-clamp(s.pitch||0,-1,1)*.72; return Math.abs(y)<.62&&Math.abs(p)<.5?[clamp(y,-.42,.42),clamp(p,-.25,.25)]:null; }
function rosto(av,dt,t,s,em){ const V=av.v??={}, E=EMO[s.face|0]||EMO[0], rir=em==='rir', B=av.B, k6=1-Math.exp(-dt*6); let R=null, fala=0;
  /* fala */ const O=av.ov??={}; if(s.an&&(s.level||0)>.01){ R=ouveBoca(s.an,O,av.f,dt); fala=O.ab||0; } else if((s.level||0)>.04&&!s.an){ const lv=clamp(s.level*1.3,0,1); if(t>(av.visT||0)){ av.visT=t+.07+Math.random()*.09; av.vi=VIS[Math.random()*8|0]; } R=O.r2??={}; for(const k of VIS) R[k]=k===av.vi?lv*.9:0; fala=lv; }
  av.falaS=(av.falaS||0)+(clamp(fala*1.6,0,1)-(av.falaS||0))*(1-Math.exp(-dt*(fala>(av.falaS||0)?14:3)));
  const F=av.alvoV??={}; for(const k in F) F[k]=0; const poe=(m,q)=>{ for(const k in m) F[k]=(F[k]||0)+m[k]*q*(k in NOBOCA?1-(1-NOBOCA[k])*av.falaS:1); };
  /* a emoção entra e sai devagar */ const W=av.emW??=new Float32Array(EMO.length); let c=0,l=0,o=0,treme=0,sono=0,olho=0; const ei=rir?1:em==='comemorar'||em==='dancar'||em==='palmas'?1:s.face|0; const kE=1-Math.exp(-dt*5); for(let i=0;i<W.length;i++){ W[i]+=((i===ei?1:0)-W[i])*kE; const w=W[i]; if(w<.004) continue; const e=EMO[i]; poe(e.m,w); c+=(e.c||0)*w; l+=(e.l||0)*w; o+=(e.o||0)*w; treme+=(e.treme||0)*w; sono+=(e.sono||0)*w; olho+=(e.olho||0)*w; }
  av.emC=c+(sono>.1?-.1*sono*Math.max(0,Math.sin(t*.6+av.seed)):0); av.emL=l+Math.sin(t*.37+av.seed)*.02; av.emO=o; av.emTr=treme;
  /* pequenas expressões que aparecem sozinhas */ if(t>(av.meT||0)){ av.meT=t+1.6+Math.random()*5; const q=Math.random(); av.me2=q<.3?{smileL:.22,smileR:.3}:q<.5?{browUp:.35}:q<.62?{browL:.4}:q<.74?{press:.3}:q<.84?{squint:.25}:q<.9?{browDown:.22}:{}; av.meF=t+.6+Math.random()*1.4; } av.meW=(av.meW||0)+((t<av.meF?1:0)-(av.meW||0))*(1-Math.exp(-dt*5)); if(av.me2) poe(av.me2,av.meW*(1-fala*.5));
  if(t>(av.riT||0)){ av.riT=t+.4; av.ri=!rir&&!(s.face>1&&s.face<7)&&rindoPerto(av); } av.riW=(av.riW||0)+((av.ri?1:0)-(av.riW||0))*(1-Math.exp(-dt*2.5)); poe({smileL:.7,smileR:.7,squint:.25},av.riW);
  /* a sobrancelha acompanha a força da voz */ av.enf=(av.enf||0)+(fala*(s.level||0)-(av.enf||0))*(1-Math.exp(-dt*5)); const fo=clamp((fala*(s.level||0)-av.enf)*2.2,0,1); av.brw=(av.brw||0)+(fo-(av.brw||0))*(1-Math.exp(-dt*(fo>av.brw?13:4))); F.browUp=(F.browUp||0)+av.brw*.75; if((s.level||0)>.85&&fala>.7) F.wide=(F.wide||0)+.4;
  if(rir){ const h=.5+.5*Math.sin(t*15+Math.sin(t*2.3)*2); F.aa=.12+.4*h; F.ee=.55; F.squint=.75; F.smileL=F.smileR=1; F.browUp=.3; } if(em==='comemorar'){ F.aa=.45+.3*Math.sin(t*6); F.browUp=.6; }
  if(em==='beber'||em==='comer') F.dd=.3+.3*Math.sin(t*9);
  if(R) for(const k of VIS) F[k]=(F[k]||0)+R[k]*(k==='aa'?.92:k==='pp'?1:.98); if(R&&fala>.5) F.jaw=(F.jaw||0)+clamp((R.aa+R.oh*.6)*((s.level||0)-.45),0,.35);
  for(const k in F){ const v=V[k]||0, boca=VIS.includes(k)||k==='jaw', a=clamp(F[k],0,1); V[k]=v+(a-v)*(1-Math.exp(-dt*(boca?(a>v?34:19):14))); }
  /* piscar: rápido pra fechar, mais lento pra abrir */ const dur=.19+sono*.35; if(t>av.blinkAt+dur) av.blinkAt=t+(Math.random()<.16?.1:(1.5+Math.random()*4.4)*(sono>.3?.6:1)*(s.face===4||s.face===5?1.7:1)); let bl=0; if(t>av.blinkAt){ const x=(t-av.blinkAt)/dur; bl=x<.35?x/.35:1-(x-.35)/.65; bl=clamp(bl,0,1); bl=bl*bl*(3-2*bl); }
  if((!s.first||filmando())&&B.Bip01_LEye){ const m=miraOlho(av,s,t); if(t>(av.olT||0)){ av.olT=t+(m?.25+Math.random()*1.1:.4+Math.random()*2.1); const g=m?.07:Math.random()<.35?.03:1; av.olX=(Math.random()-.5)*.36*g; av.olY=(Math.random()-.5)*.14*g; } const X=(m?m[0]:0)+av.olX, Y=(m?m[1]:0)+av.olY+olho, ks=1-Math.exp(-dt*42); av.ox=(av.ox||0)+(X-(av.ox||0))*ks; av.oy=(av.oy||0)+(Y-(av.oy||0))*ks; vx.set(1,0,0).applyQuaternion(av.g.quaternion); for(const e of[B.Bip01_LEye,B.Bip01_REye]){ e.quaternion.copy(e.userData.q??=e.quaternion.clone()); bend(e,UPV,clamp(av.ox,-.5,.5)); bend(e,vx,av.oy); } /* a pálpebra segue o olho */ bl=Math.max(bl,clamp(-av.oy*1.1,0,.35)); }
  for(const f of av.faces){ const d=f.morphTargetDictionary, i=f.morphTargetInfluences; for(const k in V) if(k in d) i[d[k]]=V[k]<.003?0:V[k]; i[d.blinkL]=clamp((V.blinkL||0)+bl*(1-(V.blinkL||0)),0,1); i[d.blinkR]=clamp((V.blinkR||0)+bl*(1-(V.blinkR||0)),0,1); } }
/* postura da emoção: cabeça, pescoço e ombros */
function postura(av,s,t){ const B=av.B, f=s.first?0:1, c=(av.emC||0)*f, l=(av.emL||0)*f; vx.set(1,0,0).applyQuaternion(av.g.quaternion); if(c){ bend(B.Bip01_Neck,vx,c*.45); bend(B.Bip01_Head,vx,c*.55); } if(l){ vx.set(0,0,1).applyQuaternion(av.g.quaternion); bend(B.Bip01_Neck,vx,l*.4); bend(B.Bip01_Head,vx,l*.6+(av.emTr>.05?Math.sin(t*31)*.012*av.emTr:0)); }
  /* acena de leve com a cabeça no ritmo da fala */ if(f&&av.falaS>.02){ vx.set(1,0,0).applyQuaternion(av.g.quaternion); bend(B.Bip01_Head,vx,((av.brw||0)*.09-Math.sin(t*2.1+av.seed)*.025)*av.falaS); bend(B.Bip01_Head,UPV,Math.sin(t*1.3+av.seed*2)*.05*av.falaS); }
  if(av.emO&&f){ vx.set(0,0,1).applyQuaternion(av.g.quaternion); if(B.Bip01_L_Clavicle){ bend(B.Bip01_L_Clavicle,vx,av.emO*.55); bend(B.Bip01_R_Clavicle,vx,-av.emO*.55); } } }
