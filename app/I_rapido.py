import hashlib,glob,os,json,re
S='/home/claude/site/'
def H(b): return hashlib.sha1(b).hexdigest()[:6]
def versoes():
    v={}
    for f in sorted(glob.glob(S+'mundo/**',recursive=True)+glob.glob(S+'pessoas/**',recursive=True)):
        if os.path.isfile(f): v[f[len(S):]]=H(open(f,'rb').read())
    voz=H(b''.join(open(f,'rb').read() for f in sorted(glob.glob(S+'voz/**',recursive=True)) if os.path.isfile(f)))
    return v,voz
def aplica(js,R):
    v,voz=versoes()
    i=js.index("const VER='__VER__', vq="); k=js.index("THREE.DefaultLoadingManager.setURLModifier(vq);",i)
    js=js[:i]+"/* cada arquivo tem a própria versão: publicar o site não faz ninguém baixar a casa de novo */\nconst VER='"+voz+"', HV="+json.dumps(v,separators=(',',':'))+", vq=u=>{ if(!/^(mundo|pessoas)\\//.test(u)) return u; if(SEM3D){ if(/^mundo\\/.*webp$/.test(u)) return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; u=u.replace(/^mundo\\/(\\w+\\.glb)$/,'mundo/nada/$1'); } else if(SL&&(/^mundo\\/[\\w-]+\\.(webp|glb)$/.test(u)&&!/caustica/.test(u)||/^pessoas\\/p\\d+\\.glb$/.test(u))) u=u.replace('/','/leve/'); return u+'?v='+(HV[u]||VER); }; "+js[k:]
    js=js.replace("`pessoas/p${l.n||1}.webp?v=${VER}`","vq(`pessoas/p${l.n||1}.webp`)")
    assert '?v=${VER}' not in js
    i=js.index("async function claim(){"); k=js.index("\n",i)
    js=js[:i]+"""async function claim(){ /* pede 4 vagas de uma vez e fica com a menor livre: entra bem mais rápido quando já tem gente */
  const pede=n=>new Promise((ok,no)=>{ const p=new Peer(idFor(n),OPLIGA), t=setTimeout(()=>{ p.destroy(); no(new Error('tempo')); },15000); p.once('open',()=>{ clearTimeout(t); ok(p); }); p.on('error',er=>{ if(peer===p) return; clearTimeout(t); p.destroy(); er.type==='unavailable-id'?ok(null):no(er); }); }); let ruim=null;
  for(let a=1;a<=MAX;a+=4){ const L=[]; for(let n=a;n<a+4&&n<=MAX;n++) L.push(pede(n)); L.forEach(x=>x.catch(()=>{})); for(let i=0;i<L.length;i++){ let p=null; try{ p=await L[i]; }catch(e){ ruim=e; } if(!p) continue; peer=p; mySlot=a+i; p.on('connection',incoming); p.on('call',answer); L.slice(i+1).forEach(x=>x.then(o=>o?.destroy()).catch(()=>{})); return; } if(ruim) throw ruim; }
  throw new Error('cheia'); }"""+js[k:]
    js=R(js,
 ("b.style.backgroundImage=`url(pessoas/p${i}.webp)`","b.style.backgroundImage=`url(${vq(`pessoas/p${i}.webp`)})`"),
 ("await setupAudio(); status('Entrando…'); await Promise.race([casa.abre(room),wait(2500)]); await Promise.race([jaLiga,wait(liga2.pontes.length?0:3500)]);","const rele=Promise.race([jaLiga,wait(liga2.pontes.length?0:3000)]); await setupAudio(); status('Entrando…'); await Promise.race([abreCasa(),wait(2500)]); await rele;"),
 ("chegouPerfil(p,d); p.eu=typeof","chegouPerfil(p,d); viu(cleanLook(d.look).p); p.eu=typeof"),
 ("const u=n=>new URL('voz/df/'+n,location.href).href,","await calma(); const u=n=>new URL('voz/df/'+n+'?v='+VER,location.href).href,"),
 ("const bodies=new Map();","""/* versão pequena do corpo: aparece na hora, e a completa entra no lugar quando termina de baixar */
const rasc=new Map(), rascunho=n=>{ if(!rasc.has(n)) rasc.set(n,loader.loadAsync(`pessoas/leve/p${n}.glb`).then(g=>{ g.scene.traverse(o=>{ if(o.isMesh){ if(o.material.name!=='opacity') o.material.side=THREE.FrontSide; else bordaSuave(o.material); } }); return g.scene; }).catch(e=>{ rasc.delete(n); throw e; })); return rasc.get(n); };
const bodies=new Map(), temCorpo=new Set();"""),
 ("return g.scene; }).catch(e=>{ bodies.delete(n); throw e; }))","temCorpo.add(n); return g.scene; }).catch(e=>{ bodies.delete(n); throw e; }))"),
 ("Promise.all([body(n),moves]).then(([src,mv])=>{ if(av.dead) return; const m=cloneSkinned(src);","""const monta=([src,mv])=>{ if(av.dead) return; const era=av.ready?{act:av.act,w:av.w}:null; if(era){ av.mix.stopAllAction(); av.model.traverse(o=>{ if(o.isMesh){ dinMats.delete(o.material); o.material.dispose(); } }); g.remove(av.piv,av.face); } const m=cloneSkinned(src);"""),
 ("av.w[k]=[k==='parado'?1:0,k==='parado'?1:0]; }","if(era){ av.w[k]=era.w[k]; av.act[k].forEach((x,i)=>{ const y=era.act[k][i]; if(x&&y){ x.time=y.time; x.timeScale=y.timeScale; x.setEffectiveWeight(y.getEffectiveWeight()); } }); } else av.w[k]=[k==='parado'?1:0,k==='parado'?1:0]; }"),
 ("av.ready=true; av.onready?.(); }).catch(e=>console.warn('pessoa',e));","""av.ready=true; if(era){ if(av.cam) av.face.add(av.cam); } else av.onready?.(); };
  if(SEM3D) return av; if(SL||temCorpo.has(n)) Promise.all([body(n),moves]).then(monta).catch(e=>console.warn('pessoa',e));
  else Promise.all([rascunho(n),moves]).then(monta).catch(()=>{}).then(()=>Promise.all([body(n),moves])).then(monta).catch(e=>console.warn('pessoa',e));"""),
    )
    return R(js,('__NUVEM__',H(open(S+'conta/nuvem.js','rb').read())))
def cabeca(h,R):
    v,voz=versoes(); u=lambda f:f+'?v='+v[f]
    N=[u(f) for f in ['mundo/mundo.json','mundo/sondas.bin']+['mundo/nada/%s.glb'%n for n in('terreo','quartos','fora','arvores')]]
    P=['mundo/mundo.json','mundo/terreo.glb','mundo/quartos.glb','mundo/fora.glb','mundo/arvores.glb','pessoas/movimentos.glb']+['mundo/%s%s.webp'%(k,n) for n in('terreo','quartos','fora') for k in('luz_','ceu_','sol_')]+['mundo/sondas.bin']+['mundo/%s.webp'%n for n in('arte','planta','piso','grama')]
    lv=lambda f:f.replace('mundo/','mundo/leve/') if f.replace('mundo/','mundo/leve/') in v and f.startswith('mundo/') else f
    A=[u(f) for f in P]; B=[u(lv(f)) for f in P]; C=[u('pessoas/leve/p%d.glb'%n) for n in range(1,13)]
    T='https://cdn.jsdelivr.net/npm/three@0.180.0/'
    mods=['build/three.module.min.js','build/three.core.min.js','examples/jsm/geometries/RoundedBoxGeometry.js','examples/jsm/utils/BufferGeometryUtils.js','examples/jsm/loaders/GLTFLoader.js','examples/jsm/libs/meshopt_decoder.module.js','examples/jsm/utils/SkeletonUtils.js']
    i=h.index('<script type="importmap">'); j=h.index('</script>',i)+9
    x='\n<link rel="modulepreload" href="app.js?v=__APP__">\n'+''.join('<link rel="modulepreload" crossorigin href="%s">\n'%(T+m) for m in mods)
    x+="<script>/* já vai baixando a casa enquanto o resto abre */(()=>{ let L='0',p=1; try{ L=localStorage.getItem('sdb-leve')||'0'; p=JSON.parse(localStorage.getItem('sdb-pessoa')||'{}').p||1; }catch{} if(/[?&]leve\\b/.test(location.search)) L='2'; let D=0; try{ D=+sessionStorage.getItem('sdb-casa'); }catch{} const C=%s; for(const f of D?[...(L==='2'?%s:%s),C[p-1]||C[0]]:%s){ const e=document.createElement('link'); e.rel='preload'; e.as=/webp/.test(f)?'image':'fetch'; e.crossOrigin='anonymous'; e.href=f; document.head.append(e); } })()</script>"%tuple(json.dumps(z,separators=(',',':')) for z in (C,B,A,N))
    h=h[:j]+x+h[j:]
    h=R(h,('<script src="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"></script>','<link rel="preconnect" href="https://0.peerjs.com" crossorigin>\n<script defer crossorigin src="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"></script>'))
    return h
