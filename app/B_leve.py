import re
def aplica(js,R):
    # todo material iluminado passa pelo MPad (no super leve ele vira um material simples); as árvores ficam no completo porque só são fotografadas
    a="const m=new THREE.MeshStandardMaterial({map:folha?leafTx[i]:barkTx[i]"; assert js.count(a)==1
    js=js.replace(a,"const m=new ARVORE({map:folha?leafTx[i]:barkTx[i]"); js=js.replace("new THREE.MeshStandardMaterial(","new MPad("); js=js.replace("new ARVORE(","new THREE.MeshStandardMaterial(")
    return R(js,
 ("const leve = () => store.get('sdb-leve')==='1';","""/* gráfico: 0 normal, 1 leve, 2 super leve. O link com ?leve já entra no super leve */
const GQ=/[?&]leve\\b/.test(location.search)?(store.set('sdb-leve','2'),history.replaceState(null,'',location.pathname),'2'):['1','2'].includes(store.get('sdb-leve'))?store.get('sdb-leve'):'0', leve=()=>GQ!=='0', SL=GQ==='2'; if(SL) document.documentElement.classList.add('sl');
document.querySelectorAll('[data-graf]').forEach(b=>{ const nome=b.textContent; let t=0; b.className=b.dataset.graf===GQ?'on':''; b.onclick=()=>{ if(b.dataset.graf===GQ) return; if(!$('game').hidden&&Date.now()-t>4000){ t=Date.now(); b.textContent='Toque de novo pra recarregar'; setTimeout(()=>b.textContent=nome,4000); return; } store.set('sdb-leve',b.dataset.graf); if($('name').value.trim()) store.set('sdb-nome',$('name').value.trim()); try{ store.set('sdb-pessoa',JSON.stringify(look)); }catch{} location.reload(); }; });
const MPad=SL?class extends THREE.MeshBasicMaterial{ constructor(o={}){ const {roughness,metalness,normalMap,roughnessMap,metalnessMap,envMapIntensity,...r}=o; super(r); this.defines={}; this.normalScale=new THREE.Vector2(1,1); this.roughness=roughness??.6; this.metalness=metalness||0; } }:THREE.MeshStandardMaterial;"""),
 ("antialias:true, alpha:true","antialias:!SL, alpha:true"),
 ("const idealRatio = () => leve() ? .8 :","const idealRatio = () => SL ? Math.min(devicePixelRatio,1) : leve() ? .8 :"),
 ("vq=u=>/^(mundo|pessoas)\\//.test(u)?u+'?v='+VER:u;","vq=u=>{ if(!/^(mundo|pessoas)\\//.test(u)) return u; if(SL&&(/^mundo\\/[\\w-]+\\.(webp|glb)$/.test(u)&&!/caustica/.test(u)||/^pessoas\\/p\\d+\\.glb$/.test(u))) u=u.replace('/','/leve/'); return u+'?v='+VER; };"),
 ("t.anisotropy = touch ? 4 : 8;","t.anisotropy = SL ? 1 : touch ? 4 : 8;"),
 ("const cine=(()=>{ const gl=renderer.getContext(), pode=","const cine=(()=>{ const gl=renderer.getContext(), pode=!SL&&"),
 ("function patch(m, o){ const teto","function patch(m, o){ if(SL&&!m.isMeshStandardMaterial) return patchSL(m,o); const teto"),
 ("function vivo(m, sh, skin=false){","function vivo(m, sh, skin=false){ if(SL&&!m.isMeshStandardMaterial) return barato(m,sh,0);"),
 ("function pele(m,sh,tipo){","function pele(m,sh,tipo){ if(SL) return barato(new MPad({map:m.map,name:m.name,side:m.side,alphaTest:tipo==='opacity'?.42:0}),sh,1);"),
 ("const bordaSuave=m=>{","const bordaSuave=m=>{ if(SL) return m;"),
 ("if(touch||bodies.size>6) for(","if(!SL&&(touch||bodies.size>6)) for("),
 ("I.frustumCulled=false; scene.add(I); soltasA.push(I); podas.push(","I.frustumCulled=false; if(SL) continue; scene.add(I); soltasA.push(I); podas.push("),
 ("const IMP=256,","const IMP=SL?384:256,"),
 ("{ const far=D.trees.filter(t=>t[6]),","{ const far=SL?[...D.trees.filter(t=>!t[6]).map(t=>t[0]===4?[3,t[1],t[2]-.92*t[4],t[3],.42*t[4]]:t),...D.trees.filter((t,i)=>t[6]&&i%3===0).map(t=>[t[0],t[1],t[2],t[3],t[4]*1.3])]:D.trees.filter(t=>t[6]),"),
 ("function some(){ const p=camera.position, z=zonaDe(p.x,p.y-.3,p.z), fora=z==='rua', alto=p.y>UP;","function some(){ const p=camera.position, z=zonaDe(p.x,p.y-.3,p.z), fora=z==='rua', alto=p.y>UP; if(fundoSL&&fundoSL.visible!==fora){ fundoSL.visible=fora; for(const m of dentroSL) m.visible=!fora; }"),
 ("function reflexo(ch){","function reflexo(ch){ if(SL) return;"),
 ("const pedeReflexos=()=>{","const pedeReflexos=()=>{ if(SL) return;"),
 ("fotoArvores(); fotoGrama(); pedeReflexos();","fotoArvores(); fotoGrama(); assaCeu(); pedeReflexos();"),
 ("const chuva=(()=>{ const n=touch?900:1800,","const chuva=(()=>{ const n=SL?320:touch?900:1800,"),
 ("const TAMS=touch?1024:2048,","const TAMS=SL?4:touch?1024:2048,"),
 ("new THREE.WebGLRenderTarget(touch?768:1280,touch?576:960,","new THREE.WebGLRenderTarget(leve()?4:touch?768:1280,leve()?4:touch?576:960,"),
 ("const sol=clima==='por'||clima==='dia'; if(!sol){","const sol=clima==='por'||clima==='dia'; if(!sol||SL){"),
 ("if(share&&now-ultQ<30)","if((share||SL)&&now-ultQ<30)"),
 ("slow>.036&&ratio>.65&&now>ajusta","slow>(SL?.042:.036)&&ratio>(SL?.45:.65)&&now>ajusta"),
 ("resize(); } } pesado=refaz.size>0;","resize(); } if(!SL&&!avisaLeve&&slow>.05&&now>ajusta&&ratio<=.65){ avisaLeve=true; toast('Está travando? Em Mais, Gráfico, escolha o Super leve.'); } } pesado=refaz.size>0;"),
 ("let ultQ=0;","let ultQ=0, avisaLeve=false;"),
 ("if(vis&&(far<16||p.wait>(far<28?.03:.06)))","if(vis&&(far<(SL?6:16)||p.wait>(SL?(far<14?.07:.14):far<28?.03:.06)))"),
 ("an:far<11?p.anB:null","an:far<(SL?5:11)?p.anB:null"),
 ("quer=(de,c,h)=>{","quer=(de,c,h)=>{ if(SL&&touch) h=Math.min(h,720);"),
 ("passo=f?(slow>.03?62:31):(slow>.028?140:75);","passo=SL?(f?95:240):f?(slow>.03?62:31):(slow>.028?140:75);"),
 ("$('light').checked=store.get('sdb-leve')==='1'; const quality=()=>{ ratio=$('light').checked?.8:Math.min(devicePixelRatio,touch?1.4:1.75); resize(); }; $('light').onchange=()=>{ store.set('sdb-leve',$('light').checked?'1':'0'); quality(); toast('Recarregue a página pra aplicar tudo.'); }; quality();","const quality=()=>{ ratio=idealRatio(); resize(); }; quality();"),
 ("const base=pm.fromCubemap(cuboRT.texture).texture;","const base=SL?null:pm.fromCubemap(cuboRT.texture).texture;"),
 ("const nivel=filtroVoz(), pode=nivel!=='nao'&&","const nivel=filtroVoz(), pode=(!SL||!!store.get('sdb-filtro'))&&nivel!=='nao'&&"),
 ("podeForte=q==='forte'&&","podeForte=q==='forte'&&(!SL||!!store.get('sdb-filtro'))&&"),
)
def pagina(h,R):
    b='<div class="row graf"><button type="button" data-graf="0">Normal</button><button type="button" data-graf="1">Leve</button><button type="button" data-graf="2">Super leve</button></div>'
    return R(h,
 ('<label class="check"><input type="checkbox" id="light">Gráfico leve</label>','<div class="field">Gráfico'+b+'</div>'),
 ('<button class="primary" id="enter" disabled>','<div class="field gr">Gráfico'+b+'</div>\n  <button class="primary" id="enter" disabled>'),
 ('#leitor{position:fixed;','''.graf button.on{background:var(--accent);color:var(--ink)}#home .graf{gap:7px}#home .graf button{padding:8px 10px;font-size:14px}
@media(max-height:480px) and (min-width:600px){#home form>*{order:5}#home h1{order:1}#home form>label{order:2}#home .gr{order:3}#home .graf button{padding:7px 8px;font-size:13px}}
.sl *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:none!important;transition:none!important}.sl #bar,.sl #top,.sl .pop,.sl #chat,.sl #hint{background:#17130fee}
#leitor{position:fixed;'''))
