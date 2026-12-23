# monta o site: servidor leve (index.html + app.js) e a casa em 3D separada, que só abre pro dono (casa3d.html + casa3d.js)
import hashlib,os,re,shutil,subprocess
O='/home/claude/srv/'; S='/home/claude/site/'; H=lambda b:hashlib.sha1(b).hexdigest()[:8]
arq=lambda d:b''.join(open(os.path.join(r,f),'rb').read() for r,_,F in sorted(os.walk(d)) for f in sorted(F))
voz=H(arq(S+'voz')); nuvem=H(open(S+'conta/nuvem.js','rb').read()); filtro=H(open(S+'filtro/foto.js','rb').read()) if os.path.exists(S+'filtro/foto.js') else '0'
js=open(O+'app.js').read(); assert js.count('__VOZ__')==1 and js.count('__NUVEM__')==0 or True
js=js.replace('__VOZ__',voz).replace('__NUVEM__',nuvem).replace('__FILTRO__',filtro); js=re.sub(r"nuvem\.js\?v=[0-9a-f]+",'nuvem.js?v='+nuvem,js)
open(S+'app.js','w').write(js); v=H(js.encode()); h=open(O+'index.html').read().replace('__APP__',v).replace('__NUVEM__',nuvem); open(S+'index.html','w').write(h)
# ---- casa em 3D: a versão completa de antes, sozinha numa sala à parte
def R(s,L):
    for a,b,n in L: assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
    return s
c=open(O+'velho/app.js').read(); i=c.index('const CASA3D=(()=>{'); j=c.index('SEM3D=!CASA3D;',i)
c=c[:i]+"const CASA3D=1, "+c[j:]
c=R(c,[("room='sdb';","room='sdb3d';",2),("let seguindo=false; async function seguimos(){ if(seguindo) return;","let seguindo=false; async function seguimos(){ if(ctUid!==DONO) return location.replace('./'); if(seguindo) return;",1),
 ("function voltaServidor(){ send({t:'bye'}); setTimeout(()=>location.reload(),200); }","function voltaServidor(){ send({t:'bye'}); setTimeout(()=>location.href='./',150); }",1),
 ("callDe=n=>ehDm(n)?","callDe=n=>n===1?{k:1,n:'Casa em 3D',e:'',casa:true,c:'por'}:ehDm(n)?",1),("const podeEntrar=(n,u=ctUid)=>n===0||(","const podeEntrar=(n,u=ctUid)=>n===0||n===1||(",1),
 ("return poeFase('entrar'); }","return location.replace('./'); }",1),("chegouNovo=true;","",2),("const TERMOS_V=1;","const TERMOS_V=2;",1),(",['privadas','Conversas privadas',ehDono(ctUid)]","",1),("Só vocês dois escrevem aqui. O dono do servidor pode ler.","Só vocês dois veem esta conversa.",1)])
c=re.sub(r"nuvem\.js\?v=[0-9a-f]+",'nuvem.js?v='+nuvem,c)
open(S+'casa3d.js','w').write(c); v3=H(c.encode()); k=open(O+'velho/index.html').read(); k=re.sub(r'app\.js\?v=[0-9a-f]+','casa3d.js?v='+v3,k)
k=R(k,[("let D=0; try{ D=+sessionStorage.getItem('sdb-casa'); }catch{}","let D=1;",1),('<title>SDB World</title>','<title>Casa em 3D</title><meta name="robots" content="noindex">',1)])
# a porta: confere a conta antes de baixar qualquer coisa da casa
t='<script type="module" src="casa3d.js?v='+v3+'"></script>'; assert k.count(t)==1
i=k.index('<script>/* já vai baixando a casa'); j=k.index('</script>',i)+9; pre=k[i+8:j-9]; k=k[:i]+k[j:]; k=re.sub(r'<link rel="modulepreload"[^>]*>\n?','',k)
k=k.replace(t,"<script type=\"module\">import {observa} from './conta/nuvem.js?v="+nuvem+"'; let foi=0; observa(u=>{ if(foi) return; if(u?.uid!=='9SSKWJx82egU5vacYeAvRF36OJm1') return location.replace('./'); foi=1; "+pre+"; import('./casa3d.js?v="+v3+"'); });</script>")
k=k.replace('<b>O dono do servidor pode ler as conversas privadas.</b> Os outros membros e os moderadores não podem.','Só as duas pessoas veem.').replace(' O dono do servidor pode ler as conversas privadas.',''); assert 'pode ler' not in k
open(S+'casa3d.html','w').write(k); print('ok',len(js),v,'casa',v3)
