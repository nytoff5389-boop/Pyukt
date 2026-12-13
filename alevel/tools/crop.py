import json,sys,os,subprocess
from PIL import Image, ImageChops
y,s,outdir=sys.argv[1],sys.argv[2],sys.argv[3]
base=f'/home/claude/src{y}/{s}'
d=json.load(open(base+'.seg.json'))
DPI=144;k=DPI/72
pages=sorted(set(g['p'] for g in d['segs']))
tmp=f'/tmp/pg/{y}{s}';os.makedirs(tmp,exist_ok=True)
for p in pages:
    f=f'{tmp}/p{p}.png'
    if not os.path.exists(f):
        subprocess.run(['pdftoppm','-r',str(DPI),'-f',str(p+1),'-l',str(p+1),'-png','-singlefile',base+'.pdf',f[:-4]],check=True)
os.makedirs(outdir,exist_ok=True)
items={}
cnt={}
for g in d['segs']:
    o=g['o'];key=('q%d'%o[1]) if o[0]=='q' else ('g%d-%d'%tuple(o[1]))
    im=Image.open(f"{tmp}/p{g['p']}.png").convert('RGB')
    W=im.width
    box=(int(38*k),int(max(0,g['y0'])*k),W-int(28*k),int(g['y1']*k))
    if box[3]-box[1]<8: continue
    c=im.crop(box)
    bg=Image.new('RGB',c.size,(255,255,255))
    dark=c.convert('L').point(lambda v:255 if v<150 else 0)
    bb=dark.getbbox()
    if not bb: continue
    c=c.crop((max(0,bb[0]-10),max(0,bb[1]-8),min(c.width,bb[2]+12),min(c.height,bb[3]+10)))
    i=cnt.get(key,0);cnt[key]=i+1
    name=f'{key}_{i}.webp'
    c.save(os.path.join(outdir,name),'WEBP',quality=72,method=6)
    items.setdefault(key,[]).append(name)
json.dump(items,open(os.path.join(outdir,'crops.json'),'w'))
print(y,s,len(items),sum(len(v) for v in items.values()))
