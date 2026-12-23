import os,glob
from PIL import Image
S='/home/claude/site/mundo/';T={'arte':1024,'planta':512,'agua_n':256,'grama':512,'piso':512,'tijolo':512}
for f in sorted(glob.glob(S+'*.webp')):
    n=os.path.basename(f)[:-5]
    if n.endswith('_n') and n!='agua_n' or n=='caustica': continue
    im=Image.open(f);m=1024 if n[:4] in('luz_','ceu_','sol_') else T.get(n,384);s=min(m,max(im.size));w,h=im.size;k=s/max(w,h)
    if k<1:im=im.resize((round(w*k),round(h*k)),Image.BOX if m==1024 and n!='arte' else Image.LANCZOS)
    im.save(S+'leve/'+n+'.webp',quality=84 if m==1024 else 78,method=5,exact=True)
print(sum(os.path.getsize(f) for f in glob.glob(S+'leve/*'))/1e6,'MB no leve;',sum(os.path.getsize(f) for f in glob.glob(S+'*') if os.path.isfile(f))/1e6,'MB no normal')
