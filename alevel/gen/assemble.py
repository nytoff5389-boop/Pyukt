import json,sys,os
# usage: assemble.py ID  [subs.json]  -> writes pyukt/alevel/content/ID.json
id=sys.argv[1]
O='/home/claude/gen/out/'
exp=json.load(open(O+id+'_exp.json')) if os.path.exists(O+id+'_exp.json') else {}
var=json.load(open(O+id+'_var.json')) if os.path.exists(O+id+'_var.json') else {}
subs=json.load(open(O+id+'_subs.json')) if os.path.exists(O+id+'_subs.json') else {}
# subs: {"6":[{"ref":"68-chem","n":5}, ...]} real-image questions from other exams, one per set index
y,s=id.split('-')
crops={}
def crop_of(ref):
    yy,ss=ref.split('-')
    if ref not in crops: crops[ref]=json.load(open(f'/home/claude/pyukt/alevel/img/{yy}/{ss}/crops.json'))
    return crops[ref]
keys=json.load(open('/home/claude/pyukt/alevel/keys.json'))
def keyobj(ref,n):
    v=keys[ref][str(n)]
    if v=='FREE': return 'mc','FREE'
    import re
    if re.search(r'\d{4}\.\d{2}',v): return 'num',[float(x) for x in re.findall(r'\d{4}\.\d{2}',v)]
    return 'mc',[x.strip() for x in v.split(',')]
allq=sorted(set(int(k) for k in var)|set(int(k) for k in subs))
sets=[]
for si in range(4):
    qs=[]
    for n in allq:
        q=None
        if str(n) in var and si<len(var[str(n)]): q=dict(var[str(n)][si])
        elif str(n) in subs and si<len(subs[str(n)]):
            r=subs[str(n)][si]; ref=r['ref']; m=r['n']; yy,ss=ref.split('-')
            t,k=keyobj(ref,m)
            if k=='FREE': continue
            other=json.load(open(O+ref+'_exp.json')) if os.path.exists(O+ref+'_exp.json') else {}
            q={'img':[f'img/{yy}/{ss}/{x}' for x in crop_of(ref)[f'q{m}']],'t':t,'key':k,'exp':other.get(str(m),''),
               'imgsrc':f'ข้อสอบจริง A-Level 25{yy} ข้อ {m} (ทปอ.)'}
        if q is None: continue
        q['from']=n
        qs.append(q)
    for i,q in enumerate(qs): q['n']=i+1
    if qs: sets.append({'n':si+2,'desc':'ดัดแปลงจากชุดต้นฉบับ','q':qs})
out={'exp':exp,'sets':sets}
import patches; out=patches.apply(id,out)
for l in patches.LOG: print("PATCHLOG",l)
import figq; out=figq.apply(id,out)
for l in figq.LOG: print('FIGLOG',l)
json.dump(out,open(f'/home/claude/pyukt/alevel/content/{id}.json','w'),ensure_ascii=False)
print(id,'exp',len(exp),'sets',[len(s['q']) for s in sets])
