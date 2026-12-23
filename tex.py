from PIL import Image,ImageFilter,ImageDraw
import numpy as np,os
rng=np.random.default_rng(4);O='/home/claude/site/mundo/';T='/tmp/three/repo/examples/textures/'
def save(n,a,q=82): Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(O+n+'.webp',quality=q,method=6)
def load(f,s): return np.asarray(Image.open(f).convert('RGB').resize(s,Image.LANCZOS)).astype(float)/255
def normal(h,k):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k
    n=np.stack([-dx,dy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return n*.5+.5
def noise(s,f,oct=4):
    o=np.zeros((s,s));a=1;t=0
    for i in range(oct):
        g=rng.random((f,f));g=np.pad(g,((0,1),(0,1)),'wrap');x=np.linspace(0,f,s,endpoint=False);i0=x.astype(int);fr=x-i0;fr=fr*fr*(3-2*fr)
        a0=g[np.ix_(i0,i0)];a1=g[np.ix_(i0,i0+1)];b0=g[np.ix_(i0+1,i0)];b1=g[np.ix_(i0+1,i0+1)];fx=fr[None];fy=fr[:,None]
        o+=a*((a0*(1-fx)+a1*fx)*(1-fy)+(b0*(1-fx)+b1*fx)*fy);t+=a;a*=.5;f*=2
    return o/t
def tone(a,mul,sat=1,gam=1,con=1):
    l=a.mean(-1,keepdims=True);a=l+(a-l)*sat;m=a.mean((0,1),keepdims=True);a=m+(a-m)*con;return np.clip(a,0,1)**gam*np.array(mul)
wd=load(T+'hardwood2_diffuse.jpg',(1024,1024));bm=load(T+'hardwood2_bump.jpg',(1024,1024)).mean(-1)
save('piso',tone(wd,[.76,.675,.575],.52,1.2,.72),84);h=bm*.7+wd.mean(-1)*.25;save('piso_n',normal(h,1.6),80)
# madeira sem emenda: uma tábua só
src=np.asarray(Image.open(T+'hardwood2_diffuse.jpg').convert('RGB')).astype(float)/255
pl=src[262:372,980:1560];pl=np.asarray(Image.fromarray((pl*255).astype('uint8')).resize((512,256),Image.LANCZOS)).astype(float)/255
pl=np.concatenate([pl,pl[::-1]],0);pl=np.concatenate([pl,pl[:,::-1]],1);pl=np.asarray(Image.fromarray((pl*255).astype('uint8')).resize((512,512),Image.LANCZOS)).astype(float)/255
save('nogueira',tone(pl,[.41,.295,.215],.55,1.3,.85));save('carvalho',tone(pl,[.80,.70,.565],.48,1.05,.62));save('madeira_n',normal(pl.mean(-1),1.2),76)
n=noise(512,8,5);save('reboco',np.repeat((.965+n*.035)[...,None],3,-1),70);save('reboco_n',normal(noise(512,24,5),2.2),70)
s=512;y,x=np.mgrid[0:s,0:s];c=((x//16+y//16)%2);th=np.where(c,np.abs(np.sin(x*np.pi/8))*.5+np.abs(np.sin(y*np.pi/16)),np.abs(np.sin(y*np.pi/8))*.5+np.abs(np.sin(x*np.pi/16)));th=th/1.5+noise(s,64,2)*.25
save('tecido',np.repeat((.74+th*.22+noise(s,6,3)*.06)[...,None],3,-1),72);save('tecido_n',normal(th,1.7),70)
v=noise(1024,3,6);w=np.abs(np.sin((x.repeat(2,0).repeat(2,1)/1024*2+v*3.2)*np.pi*2))**.35;m=.80+.16*w;mm=np.stack([m,m*.985,m*.965],-1);save('marmore',mm,80)
g=load([T+'terrain/grasslight-big.jpg'][0],(1024,1024));save('grama',tone(g,[1.0,.98,.86],.8,1.0,.9),74);save('grama_n',normal(g.mean(-1),2.5),60)
b=load(T+'brick_diffuse.jpg',(1024,1024));save('tijolo',tone(b,[.92,.92,.92],.75),76);save('tijolo_n',normal(load(T+'brick_bump.jpg',(1024,1024)).mean(-1),2.4),74)
# pedra do deck: placas grandes
S=1024;P=np.ones((S,S,3));hh=np.ones((S,S));N=noise(S,10,6);k=S//2
for j in range(2):
    for i in range(2):
        t=.60+rng.random()*.07;P[j*k:(j+1)*k,i*k:(i+1)*k]=[t,t*.965,t*.91]
        hh[j*k:(j+1)*k,i*k:(i+1)*k]=.8+rng.random()*.1
P*=(.8+N*.4)[...,None];e=(np.minimum(x.repeat(2,0).repeat(2,1)*0+np.arange(S)[None]%k,k-1-np.arange(S)[None]%k)<4)|(np.minimum(np.arange(S)[:,None]%k,k-1-np.arange(S)[:,None]%k)<4);P[e]*=.45;hh[e]=0
save('pedra',P,78);save('pedra_n',normal(hh*.6+N*.6,2),72)
# pastilha da piscina
S=512;k=32;P=np.zeros((S,S,3));hh=np.ones((S,S))
for j in range(S//k):
    for i in range(S//k):
        t=rng.random();P[j*k:(j+1)*k,i*k:(i+1)*k]=[.18+.14*t,.52+.16*t,.62+.14*t]
a=np.arange(S)%k;e=(a[None]<2)|(a[:,None]<2);P[e]=[.78,.86,.86];hh[e]=0;save('pastilha',P,80);save('pastilha_n',normal(hh,1.5),70)
# folhagem da cerca
im=Image.new('RGB',(512*2,512*2),(20,34,12));d=ImageDraw.Draw(im)
for i in range(9000):
    X,Y=rng.random(2)*1024;l=i/9000;r=rng.random();col=(int(28+62*l*r+20*l),int(52+88*l*(.5+r*.5)),int(16+30*l*r));A=rng.random()*6.28;L=9+rng.random()*12;W=L*.45
    pts=[(X+np.cos(A)*L,Y+np.sin(A)*L),(X-np.sin(A)*W,Y+np.cos(A)*W),(X-np.cos(A)*L,Y-np.sin(A)*L),(X+np.sin(A)*W,Y-np.cos(A)*W)]
    for ox in(-1024,0,1024):
        for oy in(-1024,0,1024):
            if -30<X+ox<1054 and -30<Y+oy<1054:d.polygon([(p+ox,q+oy) for p,q in pts],fill=col)
a=np.asarray(im.resize((512,512),Image.LANCZOS)).astype(float)/255;save('folhagem',a,76);save('folhagem_n',normal(a.mean(-1),5),66)
a=np.asarray(Image.open(T+'waternormals.jpg').convert('RGB').resize((512,512),Image.LANCZOS)).astype(float)/255;save('agua_n',a,82)
wv=load(T+'water.jpg',(512,512)).mean(-1);save('caustica',np.repeat((np.clip(wv-.45,0,1)*1.8)[...,None]**1.6,3,-1),72)
print(sum(os.path.getsize(O+f) for f in os.listdir(O))/1e3,'KB')
