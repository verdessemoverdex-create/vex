
/* ================= SUPER LEVE =================
   Pra celular fraco: a luz já vem pronta nas texturas, então dá pra pintar tudo sem reflexo, sem relevo e sem sombra ao vivo.
   Usa também uma versão da casa e das pessoas com bem menos triângulos (pasta "leve"). */
const GL_SL=`vec3 _E; {
#ifdef LMAPA
 vec3 lp=texture2D(tLuz,vL).rgb; vec2 cs=texture2D(tCS,vL).rg;
#else
 vec3 lp=vLuz.rgb; vec2 cs=vec2(vLuz.a,vL.x);
#endif
 lp=lp*lp*7.; cs=cs*cs*vec2(1.3,1.35);
#ifdef GIROS
 mat3 _g=uGiro; if(abs(vWp.z)>1.62&&vWp.x>-15.&&vWp.x<15.) _g=uGiros[int(clamp(floor((vWp.x+15.)/5.),0.,5.))+(vWp.z>0.?0:6)]; _E=max(_g*lp,0.)*uLamp;
#else
 _E=max(uGiro*lp,0.)*uLamp;
#endif
 _E+=cs.x*uCeu+cs.y*uSolC; } reflectedLight.indirectDiffuse=diffuseColor.rgb*_E;`, MULT='reflectedLight.indirectDiffuse *= diffuseColor.rgb;';
function patchSL(m,o){ if(o.k==='vd'){ m.opacity=.075; return m; } const teto=o.ch==='cima'; if(teto) (m.defines??={}).GIROS=1; m.customProgramCacheKey=()=>'sl'+(o.k==='longe'?'g':'')+(teto?'t':''); m.onBeforeCompile=s=>{ Object.assign(s.uniforms,{uLamp:U.uLamp,uCeu:U.uCeu,uSolC:U.uSolC,uGiro:GIRO[o.ch]||RETO},teto?{uGiros:GIROS}:{},o.u||{});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 uv1;varying vec2 vL;varying vec3 vWp;\n#ifndef LMAPA\nattribute vec4 _luz;varying vec4 vLuz;\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=uv1;vWp=(modelMatrix*vec4(position,1.)).xyz;\n#ifndef LMAPA\nvLuz=_luz;\n#endif');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vL;varying vec3 vWp;uniform vec3 uLamp,uCeu,uSolC;uniform mat3 uGiro;uniform sampler2D tLuz,tCS;\n#ifdef GIROS\nuniform mat3 uGiros[12];\n#endif\n#ifndef LMAPA\nvarying vec4 vLuz;\n#endif').replace(MULT,GL_SL);
  if(o.k==='longe') s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`float R=length(vWp.xz-vec2(8.,7.)); vec3 _c=mix(vec3(.05,.085,.03),vec3(.035,.068,.02),smoothstep(45.,90.,R))*(.92+.2*sin(vWp.x*.34+sin(vWp.z*.21)*1.7)*sin(vWp.z*.37+sin(vWp.x*.26)*1.9)); _c=mix(_c,vec3(.075,.10,.035),smoothstep(-6.,-1.,vWp.y)*step(vWp.y,1.)*step(R,75.)); diffuseColor.rgb=mix(vec3(.55,.45,.31),_c,smoothstep(-20.6,-18.2,vWp.y));`); }; return m; }
/* coisas e pessoas que se mexem: a luz é calculada por ponto, não por pixel */
function barato(m,sh,ao){ m.customProgramCacheKey=()=>'barato'+ao; m.onBeforeCompile=s=>{ s.uniforms.uSH={value:sh}; s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uSH[4];varying vec3 vE;'+(ao?'attribute float _ao;':'')).replace('#include <project_vertex>',`#include <project_vertex>
#ifdef USE_SKINNING
 vec3 _n=inverseTransformDirection(normalize(transformedNormal),viewMatrix);
#else
 vec3 _n=normalize(mat3(modelMatrix)*normal);
#endif
 vE=max(uSH[0]+2.*(uSH[1]*_n.x+uSH[2]*_n.y+uSH[3]*_n.z),uSH[0]*.24)*1.35${ao?'*mix(.34,1.,_ao)':''};`); s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vE;').replace(MULT,'reflectedLight.indirectDiffuse *= diffuseColor.rgb*vE;'); }; return m; }
let assaCeu=()=>{}, fundoSL=null; const dentroSL=[];
/* de fora, o quarto vira só a claridade atrás da janela */
if(SL){ fundoSL=new THREE.Group(); for(const r of rooms){ const a=new THREE.PlaneGeometry(4.7,ROOF-UP-.1), cor=['#7fae86','#a8866a','#8fa3bd','#b58a78','#9a8fc4','#c49a70','#b87f8c','#b99c84','#b3a6cf','#a69aa6','#c2b49c','#6d6496'][r.n-1]; const m=new THREE.Mesh(a,new THREE.MeshBasicMaterial({color:cor})); m.position.set(r.cx,(UP+ROOF)/2,r.s*8.62); if(r.s<0) m.rotation.y=Math.PI; fundoSL.add(m); } scene.add(fundoSL); fundoSL.traverse(o=>{ o.updateMatrix(); }); /* móveis dos quartos: só existem pra quem está lá dentro. Parede de fora, janela e vidro continuam */ const cx=new THREE.Box3(); for(const r of rooms) partes['q'+r.n].traverse(o=>{ if(!o.isMesh) return; o.geometry.computeBoundingBox(); cx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld.equals(o.matrix)?o.matrixWorld:o.matrix); if(Math.max(Math.abs(cx.min.z),Math.abs(cx.max.z))<8.93) dentroSL.push(o); }); fundoSL.visible=false; }
if(SL){ /* o céu é pintado uma vez por clima; mar e piscina ficam com uma onda só */
  const rt=new THREE.WebGLRenderTarget(1024,384,{type:THREE.HalfFloatType,depthBuffer:false,minFilter:THREE.LinearFilter,generateMipmaps:false}); rt.texture.wrapS=THREE.RepeatWrapping; const mt=new THREE.ShaderMaterial({uniforms:UC,depthTest:false,toneMapped:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+GL_CEU+'void main(){float a=(u.x-.5)*6.28318,e=u.y*u.y*1.5708;gl_FragColor=vec4(ceu(vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e)),1.),1.);}'});
  assaCeu=()=>{ const tm=renderer.toneMapping; renderer.toneMapping=THREE.NoToneMapping; quad.material=mt; renderer.setRenderTarget(rt); renderer.render(qScene,qCam); renderer.setRenderTarget(null); renderer.toneMapping=tm; };
  ceu.material=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:rt.texture}},vertexShader:ceu.material.vertexShader,fragmentShader:'varying vec3 d;uniform sampler2D t;void main(){vec3 v=normalize(d);gl_FragColor=vec4(texture2D(t,vec2(atan(v.x,v.z)/6.28318+.5,sqrt(asin(clamp(v.y,0.,1.))/1.5708))).rgb,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const cab='varying vec3 w;uniform sampler2D n;uniform vec3 topo,meio,base,astro,uSolD;uniform float uT;', fim='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
  mar.material.fragmentShader=cab+'uniform vec3 mar,fc;void main(){vec2 p=w.xz;vec3 a=texture2D(n,p*.021+uT*vec2(.006,.004)).xyz-.5;vec3 V=normalize(cameraPosition-w);float D=length(w-cameraPosition),F=.05+.85*pow(1.-clamp(V.y+a.x*.16,0.,1.),4.);vec3 c=mix(mar*.62*(1.+a.y*.5),mix(base,meio,.5),clamp(F,0.,.9));c+=astro*pow(max(dot(reflect(-V,normalize(vec3(a.x*.34,1.,a.y*.34))),uSolD),0.),80.)*1.6*step(.01,dot(astro,vec3(1.)));c=mix(c,fc,smoothstep(500.,1900.,D)*.85);gl_FragColor=vec4(c,1.);'+fim;
  piscina.material.fragmentShader=cab+'uniform vec3 uCeu,uLamp;void main(){vec2 p=w.xz;vec2 a=texture2D(n,p*.19+uT*vec2(.021,.013)).xy-.5;vec3 V=normalize(cameraPosition-w);float F=.04+.8*pow(1.-clamp(V.y+a.x*.2,0.,1.),4.);vec3 c=mix(vec3(.03,.40,.47)*(uCeu+uLamp*.5)*(.75+a.y*.9),mix(base,meio,.6)*.9,clamp(F,0.,.9));gl_FragColor=vec4(c,clamp(.42+F,0.,.92));'+fim; }
