# mede cada assento: altura do estofado (h), distância até o encosto (b) e chão nos pés (c)
import numpy as np,json
from embreex import rtcore_scene as rs;from embreex.mesh_construction import TriangleMesh
O='/tmp/w/out/';SITE='/home/claude/site/mundo/mundo.json'
J=json.load(open(O+'world.json'));B=np.fromfile(O+'world.bin','f4');T=[];off=0
for ch,mat,mode,n in J['pieces']:
    p=B[off:off+n*3].reshape(-1,3);off+=n*8
    if ch.startswith('arv') or ch=='longe' or any(J['mats'].get(mat,{}).get(x) for x in('glass','glow','net','plant')):continue
    T.append(p.reshape(-1,3,3))
sc=rs.EmbreeScene();TriangleMesh(sc,np.concatenate(T).astype('f4'))
def ray(o,d):
    r=sc.run(np.array([o],'f4'),np.array([d],'f4'),query='DISTANCE');return float(r[0])
D=json.load(open(SITE))
for S in(J,D):
    for i,s in enumerate(S['seats']):
        x,y,z=s['x'],s['y'],s['z'];f=np.array([-np.sin(s['yaw']),0,-np.cos(s['yaw'])]);P=np.array([x,0,z])
        H=[y+1.05-ray(P+f*k+[0,y+1.05,0],[0,-1,0]) for k in(-.12,-.04,.04,.12)];h=float(np.median(H))
        c=[(y+1.05-ray(P+f*k+[0,y+1.05,0],[0,-1,0])) for k in(.46,.54,.62)]
        o=P+f*.12+[0,h+.34,0];b=ray(o,-f)-.12;b=min(b,ray(P+f*.12+[0,h+.22,0],-f)-.12)
        s['h']=round(h,3);s['b']=round(min(max(b,-.1),1.2),3);s['c']=round(min(c),3)
        if S is J:print(i,round(y,2),'h',round(h-y,2),'b',s['b'],'c',[round(q-y,2) for q in c],end=' | ' if i%3<2 else '\n')
json.dump(D,open(SITE,'w'),separators=(',',':'),ensure_ascii=False);json.dump(J,open(O+'world.json','w'))
