import json,sys,re
# seg.py lines.json -> prints segmentation json
P=json.load(open(sys.argv[1]))
# ภาษาจีนใช้จุดเต็มความกว้าง '．' และมีฉบับตัวเต็มต่อท้าย: argv[2] = หน้าที่เริ่มส่วนที่ไม่ใช้ (ไม่บังคับ)
for _p in P:
    for _l in _p['lines']: _l['t']=_l['t'].replace('．','. ')
QEND=int(sys.argv[2]) if len(sys.argv)>2 else None
HDR=re.compile(r'(รหัสวิชา|หน้าที|^วัน.*พ\.ศ|^เวลา\s*\d|^\d+\s*$)')
QRE=re.compile(r'^(?:ข้\s*อ\s*ที\S?\s*(\d{1,2})\b|(\d{1,2})\s*\.(?!\d))')
GRE=re.compile(r'(^(\d+)\s*[-–]\s*(\d+)\.?(?:\s|$)|Items?\s*(\d+)\s*[-–]\s*(\d+)|ข้\s*อ\s*(?:ที\S?\s*)?(\d+)\s*[-–]\s*(\d+)|ข้\s*อ\s*(?:ที\S?\s*)?(\d+)\s*(?:และ|ถึง)\s*(?:ข้\s*อ\s*(?:ที\S?\s*)?)?(\d+))')
# find answer page
ans=None
for i,p in enumerate(P):
    if any(re.match(r'^Problem(\s+Set.*)?$',l['t'].strip()) for l in p['lines']): ans=i;break
end=ans if ans is not None else len(P)
if QEND: end=min(end,QEND)
start=0
for i,p in enumerate(P[:end]):
    if any('รหัสวิชา' in l['t'] and l['y']<50 for l in p['lines']) and any(re.search(r'พ\.ศ',l['t']) and l['y']<75 for l in p['lines']): start=i;break
# collect candidate headers
cands=[]
for i in range(start,end):
    for l in P[i]['lines']:
        if l['y']<75 and HDR.search(l['t']): continue
        m=QRE.match(l['t'])
        if m: cands.append((i,l,int(m.group(1) or m.group(2))))
z=[c[1]['x'] for c in cands if c[2]==0]
qx=z[0] if z else min(c[1]['x'] for c in cands if c[2]>=1)
# sequential accept
heads=[];n=1
for i,l,k in cands:
    if k==n and abs(l['x']-qx)<6:
        heads.append((i,l['y'],n));n+=1
segs=[] # list of (owner, page, y0, y1) owner=('q',n) or ('g',(a,b))
def content_top(i):
    t=75
    for l in P[i]['lines']:
        if l['y']<80 and HDR.search(l['t']): t=max(t,l['y2'])
    return max(t+3,83.5)
events=[] # (page,y,kind,val)
for i,y,nn in heads: events.append((i,y,'q',nn))
for i in range(start,end):
    for l in P[i]['lines']:
        if abs(l['x']-qx)<6 and not QRE.match(l['t']):
            m=GRE.search(l['t'])
            if m:
                g=[x for x in m.groups()[1:] if x]
                a,b=int(g[0]),int(g[1])
                if b>a and b-a<15: events.append((i,l['y'],'g',(a,b)))
events.sort(key=lambda e:(e[0],e[1]))
# merge consecutive group events (keep earliest)
ev=[]
for e in events:
    if e[2]=='g' and ev and ev[-1][2]=='g': continue
    ev.append(e)
cur=None
first=ev[0]
for idx,e in enumerate(ev):
    nxt=ev[idx+1] if idx+1<len(ev) else (end,0,'end',None)
    owner=(e[2],e[3])
    i,y=e[0],e[1]-5
    while True:
        h=P[i]['h']
        if nxt[0]==i:
            segs.append(dict(o=owner,p=i,y0=y,y1=nxt[1]-4));break
        segs.append(dict(o=owner,p=i,y0=y,y1=h-28))
        i+=1
        if i>=end: break
        y=content_top(i)
# drop question 0 / pre-q1 segs? first event is q1 or group
out=dict(start=start,end=end,qx=qx,nq=n-1,segs=segs)
json.dump(out,sys.stdout,ensure_ascii=False)
