import random, json, math
def fmt(x,d=None):
    if d is None:
        s=('%.3g'%x)
        if 'e' in s:
            m,e=s.split('e');return f"{m} × 10<sup>{int(e)}</sup>"
        return s
    return f"{x:.{d}f}"
def mc(text,correct,wrongs,exp,seed,extra=None):
    """สร้างข้อปรนัย: สุ่มตำแหน่งคำตอบ"""
    r=random.Random(seed)
    uw=[];[uw.append(w) for w in wrongs if w!=correct and w not in uw]
    opts=[correct]+uw[:4]
    # unique
    seen=[];[seen.append(o) for o in opts if o not in seen];opts=seen
    import re
    m=re.match(r'^(-?\d+(?:\.\d+)?)(.*)$',correct)
    f=1.25
    while len(opts)<5 and m and f<6:
        num_s,rest=m.group(1),m.group(2);dec=len(num_s.split('.')[1]) if '.' in num_s else 0
        for fac in (f,1/f):
            cand=f"{float(num_s)*fac:.{dec}f}{rest}"
            if cand not in opts and len(opts)<5: opts.append(cand)
        f+=0.35
    opts=opts[:5]
    r.shuffle(opts)
    k=opts.index(correct)+1
    q={'text':text,'ch':opts,'t':'mc','key':[str(k)],'exp':exp.replace('{K}',str(k))}
    if extra: q.update(extra)
    return q
def num(text,ans,exp,alts=None):
    return {'text':text,'t':'num','key':[ans]+(alts or []),'exp':exp}
def SUB(s):
    import re
    return re.sub(r'([A-Za-z\)])(\d+)',lambda m:m.group(1)+'<sub>'+m.group(2)+'</sub>',s)
