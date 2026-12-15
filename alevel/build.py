#!/usr/bin/env python3
"""สร้าง data/*.json จากภาพโจทย์ (img/*/*/crops.json), เฉลยทางการ (keys.json) และเนื้อหา (content/*.json)
รัน: python3 alevel/build.py"""
import json,os,re,glob,hashlib
D=os.path.dirname(os.path.abspath(__file__))
K=json.load(open(os.path.join(D,'keys.json')))
NAMES={'math1':'คณิตศาสตร์ประยุกต์ 1','math2':'คณิตศาสตร์ประยุกต์ 2','sci':'วิทยาศาสตร์ประยุกต์','phy':'ฟิสิกส์','chem':'เคมี','bio':'ชีววิทยา','soc':'สังคมศึกษา','thai':'ภาษาไทย','eng':'ภาษาอังกฤษ','chn':'ภาษาจีน'}
def parse_key(v):
    v=v.strip()
    if v=='FREE': return None,'FREE'
    if re.search(r'\d{4}\.\d{2}',v):
        return 'num',[float(x) for x in re.findall(r'\d{4}\.\d{2}',v)]
    return 'mc',[x.strip() for x in v.split(',')]
cat={}
for y in ('68','69'):
  for s in NAMES:
    id=f'{y}-{s}'
    crops=json.load(open(os.path.join(D,f'img/{y}/{s}/crops.json')))
    keys=K[id]
    cpath=os.path.join(D,f'content/{id}.json')
    C=json.load(open(cpath)) if os.path.exists(cpath) else {}
    if y=='68': C['sets']=[]  # ผู้ใช้กำหนด: ปี 68 มีเฉพาะชุดที่ 1 (ต้นฉบับ)
    exp=C.get('exp',{})
    groups={};gmap={}
    for k,v in crops.items():
        if k.startswith('g'):
            a,b=map(int,k[1:].split('-'));groups[k]=[f'img/{y}/{s}/{x}' for x in v]
            for n in range(a,b+1): gmap.setdefault(n,k)
    nq=max(int(k[1:]) for k in crops if k.startswith('q'))
    qs=[]
    for n in range(1,nq+1):
        q={'n':n,'img':[f'img/{y}/{s}/{x}' for x in crops.get(f'q{n}',[])]}
        if n in gmap: q['g']=gmap[n]
        subs=sorted([k for k in keys if k.startswith(f'{n}.')],key=lambda k:int(k.split('.')[1]))
        if subs:
            q['t']='sub';q['nsub']=len(subs)
            q['key']=['FREE' if keys[k]=='FREE' else [x.strip() for x in keys[k].split(',')] for k in subs]
        else:
            t,k=parse_key(keys[str(n)])
            if k=='FREE':
                q['key']='FREE'; q['t']='mc' if s not in ('sci',) or n<27 else 'free'
            else: q['t']=t;q['key']=k
        if str(n) in exp: q['exp']=exp[str(n)]
        qs.append(q)
    sets=[{'n':1,'desc':'ต้นฉบับ ทปอ.','q':qs}]
    for st in C.get('sets',[]): sets.append(st)
    src={'name':f'ข้อสอบ A-Level 25{y} วิชา{NAMES[s]} พร้อมเฉลย (ทปอ. / mytcas.com)',
         'url':f'https://assets.mytcas.com/69/answer/tcas69-{s}-a-level.pdf' if y=='69' else 'https://www.mytcas.com/'}
    out={'id':id,'y':y,'s':s,'name':NAMES[s],'time':90,'nopt':4 if s in ('eng','chn') else 5,'src':src,'groups':groups,'sets':sets}
    if s=='chem': out['pt']=f'img/{y}/chem/periodic.webp'
    if C.get('note'): out['note']=C['note']
    txt=json.dumps(out,ensure_ascii=False,separators=(',',':'))
    open(os.path.join(D,f'data/{id}.json'),'w').write(txt)
    cat[id]={'nq':len(qs),'sets':len(sets),'v':hashlib.md5(txt.encode()).hexdigest()[:8],'exp':sum(1 for q in qs if q.get('exp'))}
json.dump(cat,open(os.path.join(D,'data/catalog.json'),'w'),ensure_ascii=False)
for k,v in cat.items(): print(k,v)

# โจทย์ + ตัวเลือกของชุดดัดแปลงเป็นรูป JPG พื้นขาว (แบบหน้ากระดาษ ทปอ.) แล้วอัปเดต hash ของ catalog
import subprocess
subprocess.run(['node', os.path.join(D, 'tools/render_jpg.js')], check=True)
for k in cat:
    cat[k]['v'] = hashlib.md5(open(os.path.join(D, f'data/{k}.json'), 'rb').read()).hexdigest()[:8]
json.dump(cat, open(os.path.join(D, 'data/catalog.json'), 'w'), ensure_ascii=False)
