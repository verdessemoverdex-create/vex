# refaz só as árvores e arbustos (a luz da casa fica como está)
import json,numpy as np,sys
sys.argv=['x','64','64','64'];src=open('/home/claude/build/assa.py').read();exec(src[:src.index("extra=[]\n")])
enc=lambda x:np.clip(np.maximum(x,0)/np.array([7,7,7,1.3,1.35]),0,1)**.5
old=json.load(open('/tmp/mesh_ok.json'));B0=open('/tmp/mesh_ok.bin','rb').read();old.sort(key=lambda m:m['at']);meta=[];F=open(O+'mesh.bin','wb');pos=0
for i,m in enumerate(old):
    if m['ch'].startswith('arv'):continue
    e=old[i+1]['at'] if i+1<len(old) else len(B0);b=B0[m['at']:e];F.write(b);meta.append({**m,'at':pos});pos+=len(b)
for k in trees:
    m=M[k];n=len(m['p']);meta.append(dict(ch=k[0],mat=k[1],mode=k[2],n=n,i=len(m['t'])*3,at=pos))
    for x in[m['p'].astype('f4'),m['n'].astype('f4'),m['u'].astype('f4'),np.stack([enc(m['v'])[:,4],np.zeros(n)],1).astype('f4'),enc(m['v'])[:,:4].astype('f4'),m['t'].astype('u4')]:F.write(x.tobytes());pos+=x.nbytes
F.close();json.dump(meta,open(O+'mesh.json','w'));print('ok',len(meta),len(old))
