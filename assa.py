import numpy as np,json,subprocess,sys,os,xatlas,time
from PIL import Image
S=int(sys.argv[1]);R1=int(sys.argv[2]);R2=int(sys.argv[3]);O='/tmp/w/out/';SITE='/home/claude/site/mundo/'
t0=time.time();J=json.load(open(O+'world.json'));B=np.fromfile(O+'world.bin','f4');mats=J['mats']
SUN=np.array([-.42,.52,.74]);SUN/=np.linalg.norm(SUN);AT={'casa':0,'cima':0,'estudio':0,'fora':2};AT.update({f'q{i}':1 for i in range(1,13)})
avg={}
def alb(m):
    if m in avg:return avg[m]
    if m.startswith('casca'):return np.array([.2,.15,.11])
    if m.startswith('folhas'):return np.array([.10,.17,.05])
    o=mats[m];c=np.array([int(o['c'][i:i+2],16)/255 for i in(1,3,5)])**2.2
    if o.get('t'):
        a=np.asarray(Image.open(SITE+o['t']+'.webp').convert('RGB').resize((64,64)))/255.;c=c*(a**2.2).mean((0,1))
    if o.get('art'):c=np.array([.25,.22,.2])
    if o.get('far'):c=np.array([.10,.14,.06])
    if o.get('plant'):c=np.array([.10,.18,.06])
    if o.get('m'):c=c*.6
    avg[m]=np.clip(c,0,.85);return avg[m]
# junta peças
G={};off=0
for ch,mat,mode,n in J['pieces']:
    p=B[off:off+n*3].reshape(-1,3);off+=n*3;q=B[off:off+n*3].reshape(-1,3);off+=n*3;u=B[off:off+n*2].reshape(-1,2);off+=n*2
    if mode=='L' and not mat.startswith('tin_') and not mat in('piso','teto','parede','fora','escuro','grama'):pass
    G.setdefault((ch,mat,mode),[]).append((p,q,u))
def weld(p,q,u):
    k=np.concatenate([np.round(p*2e4),np.round(q*200),np.round(u*4e3)],1).astype(np.int64);_,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);return p[i],q[i],u[i],inv.reshape(-1,3)
M={}
for k,l in G.items():
    p,q,u=[np.concatenate([a[i] for a in l]) for i in range(3)];p,q,u,t=weld(p,q,u);t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])];M[k]=dict(p=p,n=q,u=u,t=t)
# tira faces que ninguém vê (dentro de parede, embaixo de móvel, topo do telhado)
def cull():
    from embreex import rtcore_scene as rs;from embreex.mesh_construction import TriangleMesh
    ks=[k for k in M if not k[0].startswith('arv')];occ=[k for k in ks if not any(mats.get(k[1],{}).get(x) for x in('glass','e','glow','net','plant'))]
    tri=np.concatenate([M[k]['p'][M[k]['t']] for k in occ]).astype('f4');sc=rs.EmbreeScene();TriangleMesh(sc,tri);gn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);rg=np.random.default_rng(1);cut=0
    for k in occ:
        if k[1]=='longe':continue
        m=M[k];e=m['p'][m['t']];nf=np.cross(e[:,1]-e[:,0],e[:,2]-e[:,0]);nf/=np.linalg.norm(nf,axis=1,keepdims=True)+1e-12;vis=np.zeros(len(e),bool)
        for w in([.34,.33,.33],[.9,.05,.05],[.05,.9,.05],[.05,.05,.9],[.48,.48,.04],[.04,.48,.48],[.48,.04,.48]):
            i=np.nonzero(~vis)[0]
            if not len(i):break
            c=(e[i]*np.array(w)[None,:,None]).sum(1)+nf[i]*1.5e-3
            for q in range(8):
                d=rg.normal(size=(len(i),3));d/=np.linalg.norm(d,axis=1,keepdims=True);d=d+nf[i]*1.02;d/=np.linalg.norm(d,axis=1,keepdims=True)
                r=sc.run(c.astype('f4'),d.astype('f4'),query='INTERSECT',output=1);h=r['primID'];ok=h>=0;back=np.zeros(len(i),bool);back[ok]=(gn[h[ok]]*d[ok]).sum(1)>0
                good=np.where(ok,(~back)&(r['tfar']>.11),(d[:,1]>-.05)|(c[:,1]>.02));vis[i]|=good
        if k[0]=='fora':vis&=~((nf[:,1]>.9)&(e[:,:,1].mean(1)>8.6))
        cut+=(~vis).sum();m['t']=m['t'][vis]
    print('faces escondidas tiradas',cut,'de',len(tri),flush=True)
cull();M={k:m for k,m in M.items() if len(m['t'])}
print('peças',len(J['pieces']),'malhas',len(M),'vértices',sum(len(m['p']) for m in M.values()),f'{time.time()-t0:.0f}s',flush=True)
# mapas de luz
for a in range(3):
    ks=[k for k in M if k[2]=='L' and AT.get(k[0])==a];at=xatlas.Atlas()
    for k in ks:at.add_mesh(M[k]['p'].astype('f4'),M[k]['t'].astype('u4'),M[k]['n'].astype('f4'))
    co=xatlas.ChartOptions();co.max_iterations=1;po=xatlas.PackOptions();po.resolution=S;po.padding=2 if S>1500 else 1;po.bilinear=True;po.rotate_charts=True
    lo,hi,best=2.,60.,None
    area=0
    for k in ks:
        m=M[k];e=m['p'][m['t']];area+=np.linalg.norm(np.cross(e[:,1]-e[:,0],e[:,2]-e[:,0]),axis=1).sum()/2
    tpu=np.sqrt(S*S*.62/area)
    for it in range(7):
        po.texels_per_unit=float(tpu);at.generate(co,po)
        if at.atlas_count<=1:break
        tpu*=.93
    W,H=at.width,at.height;print('atlas',a,'área',round(area),'m²',f'{tpu:.1f} px/m',W,H,'ilhas',at.chart_count,'uso',round(at.utilization,2),f'{time.time()-t0:.0f}s',flush=True)
    for i,k in enumerate(ks):
        vm,ix,uv=at[i];m=M[k];sc=np.array([W/S,H/S]);M[k]=dict(p=m['p'][vm],n=m['n'][vm],u=m['u'][vm],t=ix.reshape(-1,3).astype(int),l=uv*sc,a=a)
SKIP=lambda m:any(mats.get(m,{}).get(x) for x in('glass','e','glow','net'))
def bake(keys,lights,probes,extra=(),na=0,tag='a',r1=R1,r2=R2):
    P,N,L,VM,T,TA,TF,A=[],[],[],[],[],[],[],[];o=0;rng={}
    for k in keys:
        m=M[k];n=len(m['p']);P.append(m['p']);N.append(m['n']);L.append(m.get('l',np.zeros((n,2))));leaf=k[1].startswith('folhas') or k[1]=='planta';VM.append(np.full(n,0 if 'l' in m else(2 if leaf else 1)));T.append(m['t']+o);nt=len(m['t']);TA.append(np.full(nt,m.get('a',-1)));TF.append(np.full(nt,-1 if SKIP(k[1]) else(1 if leaf else 0)));A.append(np.tile(alb(k[1]),(nt,1)));rng[k]=(o,n);o+=n
    for(p,q,t,f,c) in extra:
        n=len(p);P.append(p);N.append(q);L.append(np.zeros((n,2)));VM.append(np.zeros(n));T.append(t+o);nt=len(t);TA.append(np.full(nt,-1));TF.append(np.full(nt,f));A.append(np.tile(c,(nt,1)));o+=n
    c=lambda l,d:np.concatenate(l).astype(d).tobytes();P0=np.concatenate(P);nt=sum(len(t) for t in T);fn=f'/tmp/w/{tag}'
    with open(fn+'.in','wb') as f:
        f.write(np.array([len(P0),nt,len(lights),na,S,len(probes),r1,r2],'i4').tobytes());f.write(SUN.astype('f4').tobytes());f.write(P0.astype('f4').tobytes());f.write(c(N,'f4'));f.write(c(L,'f4'));f.write(c(VM,'i4'));f.write(c(T,'i4'));f.write(c(TA,'i4'));f.write(c(TF,'i4'));f.write(c(A,'f4'));f.write(np.asarray(lights,'f4').reshape(-1,7).tobytes());f.write(np.asarray(probes,'f4').reshape(-1,3).tobytes())
    subprocess.run(['./bake',fn+'.in',fn+'.out'],check=True);D=np.fromfile(fn+'.out','f4');q=na*S*S*5;at=D[:q].reshape(na,S,S,5);v=D[q:q+len(P0)*5].reshape(-1,5);pr=D[q+len(P0)*5:].reshape(-1,20);print(tag,f'{time.time()-t0:.0f}s',flush=True);return at,{k:v[a:a+n] for k,(a,n) in rng.items()},pr
trees=[k for k in M if k[0].startswith('arv')]
for i in range(5):
    ks=[k for k in trees if k[0]==f'arv{i}'];gp=np.array([[-60,-.02,-60],[60,-.02,-60],[60,-.02,60],[-60,-.02,60]],'f4');_,v,_=bake(ks,[],[],[(gp,np.tile([0,1,0],(4,1)),np.array([[0,2,1],[0,3,2]]),0,[.1,.14,.05])],tag=f't{i}',r1=64,r2=48)
    for k in ks:M[k]['v']=v[k]
extra=[]
for k,x,y,z,s,r,far in J['trees']:
    if far:continue
    c,sn=np.cos(r),np.sin(r);R=np.array([[c,0,sn],[0,1,0],[-sn,0,c]])
    for q in trees:
        if q[0]==f'arv{k}':
            m=M[q];extra.append((m['p']@R.T*s+[x,y,z],m['n']@R.T,m['t'],1 if q[1].startswith('folhas') else 0,alb(q[1])))
# sondas: uma grade por zona
Z={};pr=[]
def grid(n,x0,x1,nx,y,z0,z1,nz):
    Z[n]=[len(pr),x0,x1,nx,z0,z1,nz]
    for j in range(nz):
        for i in range(nx):pr.append([x0+(x1-x0)*i/(nx-1),y,z0+(z1-z0)*j/(nz-1)])
UP=J['UP'];grid('baixo',-14,17,16,1.15,-7.9,8.2,9);grid('cima',-14,16.6,15,UP+1.2,-.8,.8,2);grid('canto',15.7,17.3,2,UP+1.2,-8,-1.2,4);grid('escada',15.6,17.4,2,UP*.55+1,1.6,8.4,4);grid('rua',-28,44,19,1.15,-18,32,14);grid('estudio',-6.2,3.2,6,1.25,-14.3,-9.8,4)
for r in J['rooms']:
    a,b=(2.3,8.3) if r['s']>0 else(-8.3,-2.3);grid(f"q{r['n']}",r['cx']-1.6,r['cx']+1.6,3,UP+1.25,a,b,5)
main=[k for k in M if not k[0].startswith('arv')];at,v,PR=bake(main,J['lights'],pr,extra,3)
for k in main:
    if k[2]=='V':M[k]['v']=v[k]
MX=np.array([7,7,7,1.3,1.35]);enc=lambda x:np.clip(np.maximum(x,0)/MX,0,1)**.5
names=['terreo','quartos','fora']
for a in range(3):
    e=(enc(at[a])*255+.5).astype('uint8');Image.fromarray(e[...,:3]).save(SITE+f'luz_{names[a]}.webp',quality=88,method=5);Image.fromarray(e[...,3]).save(SITE+f'ceu_{names[a]}.webp',quality=86,method=5);Image.fromarray(e[...,4]).save(SITE+f'sol_{names[a]}.webp',quality=88,method=5)
np.clip(PR*2048,-32000,32000).astype('i2').tofile(SITE+'sondas.bin')
# malhas para o empacotador
meta=[];F=open(O+'mesh.bin','wb');pos=0
for k,m in M.items():
    n=len(m['p']);it=dict(ch=k[0],mat=k[1],mode=k[2],n=n,i=len(m['t'])*3,at=pos)
    arr=[m['p'].astype('f4'),m['n'].astype('f4'),m['u'].astype('f4'),(m['l'] if 'l' in m else np.stack([enc(m['v'])[:,4],np.zeros(n)],1)).astype('f4')]
    if 'l' not in m:arr.append(enc(m['v'])[:,:4].astype('f4'))
    arr.append(m['t'].astype('u4'))
    for x in arr:F.write(x.tobytes());pos+=x.nbytes
    meta.append(it)
F.close();json.dump(meta,open(O+'mesh.json','w'));W=dict(solids=J['solids'],seats=J['seats'],uses=J['uses'],rooms=J['rooms'],screens=J['screens'],trees=J['trees'],treeInfo=J['treeInfo'],UP=UP,ROOF=J['ROOF'],POOL=J['POOL'],COURT=J['COURT'],mats=mats,zonas=Z,sol=[round(float(x),4) for x in SUN]);json.dump(W,open(SITE+'mundo.json','w'),separators=(',',':'),ensure_ascii=False);print('pronto',f'{time.time()-t0:.0f}s',{f:os.path.getsize(SITE+f)//1000 for f in sorted(os.listdir(SITE)) if f[:3] in('luz','ceu','sol','son','mun')})
