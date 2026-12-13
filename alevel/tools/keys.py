import json,re
K={}
for y in ('68','69'):
  for s in 'chem phy math1 math2 sci bio soc thai eng'.split():
    d=json.load(open(f'src{y}/{s}.seg.json'));P=json.load(open(f'src{y}/{s}.lines.json'))
    toks=[l['t'].strip() for l in P[d['end']]['lines']]
    toks=[t for t in toks if not re.search(r'(รหัสวิชา|หน้าที|พ\.ศ|เวลา|Problem|^Set|สำหรับ|ต"อง|^\*)',t)]
    keys={};i=0
    while i<len(toks)-1:
        a=toks[i]
        if re.fullmatch(r'\d{1,2}(\.\d)?',a):
            keys[a]=toks[i+1];i+=2
        else: i+=1
    K[f'{y}-{s}']=keys
json.dump(K,open('keys.json','w'),ensure_ascii=False,indent=0)
for k,v in K.items(): print(k,len(v),[x for x in v.items() if not re.fullmatch(r'[1-5]',x[1])])
