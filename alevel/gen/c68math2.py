import sys,json,math,itertools,statistics;sys.path.insert(0,'/home/claude/gen')
from common import *
from fractions import Fraction as Fr
V={}
V[1]=[]
for i,(N,a,b,none,ask) in enumerate([(20,12,10,4,'aonly'),(30,18,15,5,'bonly'),(25,14,16,3,'both'),(40,22,25,6,'aonly')]):
    U=N-none; both=a+b-U; val={'aonly':a-both,'bonly':b-both,'both':both}[ask]
    q={'aonly':'ชอบกีฬาแต่ไม่ชอบดนตรี','bonly':'ชอบดนตรีแต่ไม่ชอบกีฬา','both':'ชอบทั้งสองอย่าง'}[ask]
    V[1].append(mc(f'กลุ่มหนึ่งมี {N} คน มี {a} คนชอบกีฬา {b} คนชอบดนตรี และ {none} คนไม่ชอบทั้งสองอย่าง มีกี่คนที่{q}',f'{val} คน',[f'{val+k} คน' for k in (-2,-1,1,2,3) if val+k>=0],
      f'<ol><li>ชอบอย่างน้อยหนึ่งอย่าง = {N} – {none} = {U}</li><li>ชอบทั้งสอง = {a} + {b} – {U} = {both}</li><li>{q} = <b>{val} คน</b></li></ol>',1700+i))
V[2]=[
 mc('ให้ A = {x ∈ ℝ : x(x – 2) &lt; 0}, B = {x ∈ ℤ : x² – 4 = 0}, C = {x ∈ ℤ : x² &lt; 2} ข้อใดเป็นจริง','A ∩ C ⊂ B ∪ C',['B ⊂ A ∪ C','A ⊂ C','B ∩ C ≠ ∅','C ⊂ A'],'<ol><li>A = (0, 2), B = {–2, 2}, C = {–1, 0, 1}</li><li>A ∩ C = {1} ⊂ C ⊂ B ∪ C ✔</li><li>B ⊄ A ∪ C (–2, 2 ไม่อยู่); C ⊄ A (0 ∉ A)</li></ol>',1710),
 mc('ให้ A = {x ∈ ℝ : x² &gt; 4}, B = {x ∈ ℤ : x² = 9}, C = {x ∈ ℤ : |x| ≤ 1} ข้อใดเป็นจริง','B ⊂ A',['C ⊂ A','A ∩ C ≠ ∅','B ∩ C ≠ ∅','A ⊂ B ∪ C'],'<ol><li>A = (–∞, –2) ∪ (2, ∞), B = {–3, 3}, C = {–1, 0, 1}</li><li>±3 ∈ A → B ⊂ A ✔</li><li>C ∩ A = ∅</li></ol>',1711),
 mc('ให้ A = {x ∈ ℝ : (x – 1)(x – 4) ≤ 0}, B = {x ∈ ℤ : x² – 5x = 0}, C = {x ∈ ℕ : x &lt; 4} ข้อใดเป็นจริง','C ⊂ A ∪ B',['B ⊂ A','A ⊂ C','B ∩ C ≠ ∅','A ∩ B = ∅ และ B ⊂ C'],'<ol><li>A = [1, 4], B = {0, 5}, C = {1, 2, 3}</li><li>C ⊂ A ⊂ A ∪ B ✔</li><li>B ⊄ A (0, 5 ∉ A)</li></ol>',1712),
 mc('ให้ A = {x ∈ ℝ : x² – x – 2 &gt; 0}, B = {x ∈ ℤ : x³ = x}, C = {x ∈ ℤ : 0 ≤ x ≤ 3} ข้อใดเป็นจริง','B ∩ C ⊂ C – A',['B ⊂ A','C ⊂ A','A ∩ B ≠ ∅','C – A = ∅'],'<ol><li>A = (–∞, –1) ∪ (2, ∞), B = {–1, 0, 1}, C = {0, 1, 2, 3}</li><li>C – A = {0, 1, 2}; B ∩ C = {0, 1} ⊂ {0, 1, 2} ✔</li><li>A ∩ B = ∅ (–1 ไม่อยู่ใน A เพราะเป็นอสมการแท้)</li></ol>',1713)]
imp=lambda a,b:(not a) or b
V[3]=[]
cfgs=[('(p ∧ q) ∧ ~r',[('p → r',lambda p,q,r:imp(p,r)),('q ∧ r',lambda p,q,r:q and r),('~p ∨ r',lambda p,q,r:(not p) or r),('p ↔ r',lambda p,q,r:p==r),('q → ~r',lambda p,q,r:imp(q,not r))]),
 ('(p → q) ∧ (~q ∧ r)',[('p ∨ q',lambda p,q,r:p or q),('q ∧ r',lambda p,q,r:q and r),('p ∧ r',lambda p,q,r:p and r),('r → q',lambda p,q,r:imp(r,q)),('p ∨ r',lambda p,q,r:p or r)]),
 ('~(p ∨ q) ∧ r',[('p ∨ q',lambda p,q,r:p or q),('q ∧ r',lambda p,q,r:q and r),('p ↔ q',lambda p,q,r:p==q),('r → p',lambda p,q,r:imp(r,p)),('p ∧ r',lambda p,q,r:p and r)]),
 ('(q → p) ∧ (q ∧ ~r)',[('r ∨ ~p',lambda p,q,r:r or not p),('p ∧ r',lambda p,q,r:p and r),('q → r',lambda p,q,r:imp(q,r)),('p ∧ q',lambda p,q,r:p and q),('~q ∨ r',lambda p,q,r:(not q) or r)])]
for i,(cond,opts) in enumerate(cfgs):
    sols=[(p,q,r) for p,q,r in itertools.product([0,1],repeat=3) if eval(cond.replace('∧',' and ').replace('∨',' or ').replace('~','not ').replace('→','<=').replace('p','P').replace('q','Q').replace('r','R'),{'P':p,'Q':q,'R':r}) ] if False else None
    # solve manually
    found=None
    for p,q,r in itertools.product([0,1],repeat=3):
        ok={'(p ∧ q) ∧ ~r':p and q and not r,'(p → q) ∧ (~q ∧ r)':imp(p,q) and (not q) and r,'~(p ∨ q) ∧ r':(not(p or q)) and r,'(q → p) ∧ (q ∧ ~r)':imp(q,p) and q and not r}[cond]
        if ok: found=(p,q,r)
    p,q,r=found
    vals=[bool(f(p,q,r)) for _,f in opts]
    odd=[o for o,v in zip(opts,vals) if vals.count(v)==1]; assert len(odd)==1,(i,vals)
    V[3].append(mc(f'ให้ p, q, r เป็นประพจน์ ถ้า {cond} มีค่าความจริงเป็นจริง ประพจน์ในข้อใดมีค่าความจริงต่างจากข้ออื่น',odd[0][0],[o[0] for o in opts if o is not odd[0]],
      f'<ol><li>จากเงื่อนไข: p = {"T" if p else "F"}, q = {"T" if q else "F"}, r = {"T" if r else "F"}</li><li>'+'; '.join(f'{o[0]} = {"T" if v else "F"}' for o,v in zip(opts,vals))+f'</li><li>ข้อที่ต่างคือ <b>{odd[0][0]}</b></li></ol>',1720+i))
V[4]=[]
taut=[('(p ∧ q) → p',lambda p,q:imp(p and q,p)),('p → (p ∨ q)',lambda p,q:imp(p,p or q)),('(p ∧ (p → q)) → q',lambda p,q:imp(p and imp(p,q),q)),('~(p ∧ ~p)',lambda p,q:True)]
non=[('p → (p ∧ q)',lambda p,q:imp(p,p and q)),('(p ∨ q) → p',lambda p,q:imp(p or q,p)),('(p → q) → q',lambda p,q:imp(imp(p,q),q)),('q → (p ∧ q)',lambda p,q:imp(q,p and q)),('(p → q) → (q → p)',lambda p,q:imp(imp(p,q),imp(q,p))),('p ↔ (p ∨ q)',lambda p,q:p==(p or q))]
import random
for i,(t,f) in enumerate(taut):
    rr=random.Random(1730+i); w=rr.sample(non,4)
    V[4].append(mc('ประพจน์ใดต่อไปนี้เป็นสัจนิรันดร์',t,[x[0] for x in w],f'<ol><li>ตรวจกรณีที่จะทำให้ประพจน์เป็นเท็จ: {t} ไม่มีกรณีใดเป็นเท็จ</li><li>ตัวเลือกอื่นมีกรณีเท็จ เช่น '+'; '.join(f'{x[0]} เท็จเมื่อ '+next(f"p = {'T' if p else 'F'}, q = {'T' if q else 'F'}" for p,q in itertools.product([1,0],repeat=2) if not x[1](p,q)) for x in w[:2])+f'</li><li>คำตอบ <b>{t}</b></li></ol>',1730+i))
V[5]=[]
for i,(a,ea,b,eb,base) in enumerate([(16,3,32,2,2),(27,2,9,4,3),(125,2,25,3,5),(64,2,16,3,2)]):
    la=round(math.log(a,base)); lb=round(math.log(b,base)); e=la*ea+lb*eb
    V[5].append(mc(f'ข้อใดมีค่าเท่ากับ {a}<sup>{ea}</sup> × {b}<sup>{eb}</sup>',f'{base}<sup>{e}</sup>',[f'{base}<sup>{e+k}</sup>' for k in (-6,-4,-2,2)],
      f'<ol><li>{a} = {base}<sup>{la}</sup>, {b} = {base}<sup>{lb}</sup></li><li>{base}<sup>{la*ea}</sup> × {base}<sup>{lb*eb}</sup></li><li>= <b>{base}<sup>{e}</sup></b></li></ol>',1740+i))
V[6]=[]
for i,(b,p) in enumerate([(27,Fr(5,6)),(32,Fr(4,7)),(81,Fr(5,8)),(16,Fr(7,5))]):
    v=b**float(p); n=math.floor(v) if v!=int(v) else int(v)-1
    V[6].append(mc(f'จำนวนเต็มที่มากที่สุดที่น้อยกว่า {b}<sup>{p}</sup> เท่ากับเท่าใด',str(n),[str(n+k) for k in (-2,-1,1,2)],
      f'<ol><li>{b}<sup>{p}</sup> ≈ {v:.3f}</li><li>(ตรวจด้วยการยกกำลัง: {n}<sup>{p.denominator}</sup> กับ {b}<sup>{p.numerator}</sup>)</li><li>คำตอบ <b>{n}</b></li></ol>',1750+i))
V[7]=[]
for i,(r1,r2,s) in enumerate([(1,4,1),(-2,3,-1),(2,7,-1),(-5,-1,1)]):
    B=-(r1+r2)*s; C=r1*r2*s
    poly=f'{"–" if s<0 else ""}x² {"+" if B>=0 else "–"} {abs(B)}x {"+" if C>=0 else "–"} {abs(C)}'
    V[7].append(mc(f'ให้ f(x) = {poly} ถ้า (a, 0) และ (b, 0) เป็นจุดตัดแกน X โดย a &lt; b แล้ว b – a เท่ากับเท่าใด',str(r2-r1),[str(r2-r1+k) for k in (-2,-1,1,2) if r2-r1+k>0]+[str(r1+r2)],
      f'<ol><li>แยกตัวประกอบ: รากคือ {r1} และ {r2}</li><li>a = {r1}, b = {r2}</li><li>b – a = <b>{r2-r1}</b></li></ol>',1760+i))
V[8]=[]
for i,(lo,hi,fn) in enumerate([(-3,4,'floor'),(-1.5,3.5,'floor'),(0,6,'floor2'),(-4,2,'ceil')]):
    xs=[lo+k*0.01 for k in range(1,int((hi-lo)*100))]
    if fn=='floor': S={math.floor(x) for x in xs}; d='⌊x⌋'; ex='⌊x⌋ = จำนวนเต็มมากสุดที่ ≤ x'
    elif fn=='floor2': S={math.floor(x/2) for x in xs}; d='⌊x/2⌋'; ex='x/2 อยู่ในช่วง (0, 3)'
    else: S={math.ceil(x) for x in xs}; d='⌈x⌉'; ex='⌈x⌉ = จำนวนเต็มน้อยสุดที่ ≥ x'
    n=len(S)
    V[8].append(mc(f'ให้ ⌊x⌋ แทนจำนวนเต็มมากสุดที่ ≤ x และ ⌈x⌉ แทนจำนวนเต็มน้อยสุดที่ ≥ x ถ้า A = {{{d} | {lo:g} &lt; x &lt; {hi:g}}} จำนวนสมาชิกของ A เท่ากับเท่าใด',str(n),[str(n+k) for k in (-2,-1,1,2)],
      f'<ol><li>{ex}</li><li>ค่าที่เป็นไปได้: {", ".join(map(str,sorted(S)))}</li><li>n(A) = <b>{n}</b></li></ol>',1770+i))
V[9]=[]
for i,(a1,b1,p,a2,b2,q) in enumerate([(2,1,10,50,-1,20),(4,0,5,40,-2,15),(1,3,8,30,-1,20),(5,-2,6,60,-3,18)]):
    r1=(b1,a1*p+b1); r2=(a2*q+b2*q- a2*q + b2*q, 0)
    lo1,hi1=b1,a1*p+b1; lo2,hi2=a2+b2*q,a2+b2*p  # second on (p,q]: values from a2+b2*q (inclusive) to a2+b2*p (exclusive)
    pieces=[(lo1,hi1,True,True),(lo2,hi2,True,False)]
    if hi1<lo2: ans=f'[{lo1}, {hi1}] ∪ [{lo2}, {hi2})'
    else: 
        lo=min(lo1,lo2); hi=max(hi1,hi2); closed_hi=(hi==hi1)
        ans=f'[{lo}, {hi}{"]" if closed_hi else ")"}'
    f1=f'{a1}x {"+" if b1>=0 else "–"} {abs(b1)}' if b1 else f'{a1}x'
    V[9].append(mc(f'ให้ f(x) = {f1} เมื่อ 0 ≤ x ≤ {p} และ f(x) = {a2} – {abs(b2) if abs(b2)!=1 else ""}x เมื่อ {p} &lt; x ≤ {q} เรนจ์ของ f คือข้อใด',ans,[f'[{lo1}, {hi1}]',f'[{lo2}, {hi2})',f'({lo1}, {max(hi1,hi2)})',f'[{min(lo1,lo2)}, {max(hi1,hi2)}]' if ans!=f'[{min(lo1,lo2)}, {max(hi1,hi2)}]' else f'[{min(lo1,lo2)}, {max(hi1,hi2)})'],
      f'<ol><li>ช่วงแรก: f เพิ่มจาก {lo1} ถึง {hi1}</li><li>ช่วงหลัง: f ลดจาก (ใกล้) {hi2} ลงถึง {lo2} → [{lo2}, {hi2})</li><li>รวม <b>{ans}</b></li></ol>',1780+i))
V[10]=[]
for i,(k,prod) in enumerate([(2,1),(4,1),(3,4),(2,9)]):
    # AP: a + 2b, a + 5b, 2a + 5b -> a = 3b fixed; generalize: a = k b via different AP: (a + b, a + (k+1)b/?) keep simple with given relation text
    b2=Fr(prod,k); a2=k*k*b2; s=a2+b2
    V[10].append(mc(f'ให้ a, b เป็นจำนวนจริงบวก ถ้า b, a – {k-1 if k>2 else ""}b{"" if k>2 else ""} ... ' if False else f'ให้ a, b เป็นจำนวนจริงบวก ถ้า a – {k}b = 0 และ ab = {prod} แล้ว a² + b² มีค่าเท่าใด',str(s),[str(s+1),str(a2),str(b2),str(s*2)],
      f'<ol><li>a = {k}b → {k}b² = {prod} → b² = {b2}</li><li>a² = {k*k}b² = {a2}</li><li>a² + b² = <b>{s}</b></li></ol>',1790+i))
V[10][0]=mc('ให้ a, b เป็นจำนวนจริงบวก ถ้า a + b, a + 3b, 2a + 3b เรียงเป็นลำดับเลขคณิต และ a, ab, b เรียงเป็นลำดับเรขาคณิต แล้ว a² + b² มีค่าเท่าใด','5/2',['2','1/2','3/2','5'],'<ol><li>2(a + 3b) = (a + b) + (2a + 3b) → 2a + 6b = 3a + 4b → a = 2b</li><li>(ab)² = ab → ab = 1 → 2b² = 1 → b² = 1/2, a² = 2</li><li>a² + b² = <b>5/2</b></li></ol>',1790)
V[11]=[]
for i,(m,am,n,an) in enumerate([(100,250,250,100),(10,50,30,10),(2020,7,2025,22),(15,-3,40,72)]):
    d=Fr(an-am,n-m)
    V[11].append(mc(f'ถ้า aₙ เป็นลำดับเลขคณิต ซึ่ง a<sub>{m}</sub> = {am} และ a<sub>{n}</sub> = {an} ผลต่างร่วมเท่ากับเท่าใด',str(d),[str(-d),str(d*2),str(d+1),'0'],
      f'<ol><li>a<sub>{n}</sub> – a<sub>{m}</sub> = ({n} – {m})d</li><li>{an-am} = {n-m}d</li><li>d = <b>{d}</b></li></ol>',1800+i))
V[12]=[]
for i,(FV,yrs,rate) in enumerate([(10_000_000,30,12),(5_000_000,20,6),(2_000_000,10,12),(1_000_000,25,24)]):
    i_=rate/1200; n=yrs*12; R=FV*i_/((1+i_)*((1+i_)**n-1)); ii=Fr(rate,1200)
    base=f'{1+i_:g}'
    a=f'({FV:,})({base} – 1)/[({base})(({base})<sup>{n}</sup> – 1)] ≈ {R:,.2f} บาท'
    R2=FV*i_/((1+i_)**n-1); R3=FV*rate/100/((1+rate/100)**yrs-1)
    V[12].append(mc(f'ต้องการเงินเก็บ {FV:,} บาท โดยซื้อกองทุนทุกต้นเดือนเป็นเวลา {yrs} ปี ผลตอบแทน {rate}% ต่อปี ทบต้นทุกเดือน ต้องลงทุนเดือนละเท่าใด',a,[f'({FV:,})({base} – 1)/(({base})<sup>{n}</sup> – 1) ≈ {R2:,.2f} บาท',f'({FV:,})({1+rate/100:g} – 1)/(({1+rate/100:g})<sup>{yrs}</sup> – 1) ≈ {R3:,.2f} บาท',f'({FV:,})/({1+rate/100:g})<sup>{yrs}</sup> ≈ {FV/(1+rate/100)**yrs:,.2f} บาท'],
      f'<ol><li>i = {rate}%/12 = {i_:g}, n = {n} งวด (ต้นงวด)</li><li>FV = R(1 + i)[(1 + i)ⁿ – 1]/i</li><li>R = <b>{a}</b></li></ol>',1810+i))
V[13]=[]
for i,(ra,rb,k,kname) in enumerate([(13,12,4,'ทุก 3 เดือน'),(10,9.6,12,'ทุกเดือน'),(8,8,2,'ทุก 6 เดือน'),(16,15,4,'ทุก 3 เดือน')]):
    ea=1+ra/100; eb=(1+rb/100/k)**k
    best='A' if ea<eb else 'B'
    opts=['กู้ธนาคาร A ทั้งหมด','กู้ธนาคาร A ครึ่งหนึ่ง และธนาคาร B ครึ่งหนึ่ง','กู้ธนาคาร B ทั้งหมด','กู้ธนาคาร A 70% และธนาคาร B 30%','กู้ธนาคาร A 30% และธนาคาร B 70%']
    ans=opts[0] if best=='A' else opts[2]
    V[13].append(mc(f'ธนาคาร A คิดดอกเบี้ยเงินกู้ {ra}% ต่อปี ทบต้นทุกปี ธนาคาร B คิด {rb}% ต่อปี ทบต้น{kname} ถ้าต้องการกู้เงินและชำระคืนในอีก 4 ปีข้างหน้า โดยให้ยอดชำระน้อยที่สุด ควรกู้อย่างไร',ans,[o for o in opts if o!=ans],
      f'<ol><li>A: อัตราที่แท้จริงต่อปี = {ea:.4f}</li><li>B: (1 + {rb/100/k:.4g})<sup>{k}</sup> = {eb:.4f}</li><li>{"A" if best=="A" else "B"} ต่ำกว่า → <b>{ans}</b></li></ol>',1820+i))
V[14]=[]
for i,(d) in enumerate([[20,40,45,50,55,55,60,60,60,65],[10,12,12,13,15,18,22,30,35,45],[30,35,40,45,50,50,55,60,65,70],[2,3,3,3,4,5,6,9,12,15]]):
    mean=statistics.mean(d); med=statistics.median(d); mode=statistics.mode(d)
    if abs(mean-med)<1e-9 and abs(med-mode)<1e-9 or (abs(mean-med)<0.6): ans='การแจกแจงแบบสมมาตร'
    elif mean>med: ans='การแจกแจงแบบเบ้ขวา'
    else: ans='การแจกแจงแบบเบ้ซ้าย'
    pool=['การแจกแจงแบบสมมาตร','การแจกแจงแบบเบ้ขวา','การแจกแจงแบบเบ้ซ้าย','การแจกแจงแบบ ค่าเฉลี่ยเลขคณิต &lt; มัธยฐาน = ฐานนิยม','การแจกแจงแบบ มัธยฐาน &lt; ค่าเฉลี่ยเลขคณิต = ฐานนิยม']
    V[14].append(mc(f'คะแนนของนักเรียน 10 คน: {", ".join(map(str,d))} ข้อมูลชุดนี้มีลักษณะการกระจายแบบใด',ans,[p for p in pool if p!=ans],
      f'<ol><li>ค่าเฉลี่ย = {mean:g}, มัธยฐาน = {med:g}, ฐานนิยม = {mode:g}</li><li>{"ค่าเฉลี่ย &gt; มัธยฐาน → หางยาวทางขวา" if ans.endswith("ขวา") else ("ค่าเฉลี่ย &lt; มัธยฐาน → หางยาวทางซ้าย" if ans.endswith("ซ้าย") else "ค่ากลางใกล้เคียงกัน")}</li><li><b>{ans}</b></li></ol>',1830+i))
V[15]=[]
for i,(n1,k1,n2,k2) in enumerate([(5,3,10,4),(8,5,7,2),(4,2,12,6),(10,7,5,3)]):
    ans=f'C<sub>{n1},{k1}</sub> · C<sub>{n2},{k2}</sub>'
    V[15].append(mc(f'ข้อสอบมี {n1+n2} ข้อ ให้เลือกทำ {k1+k2} ข้อ โดยต้องเลือก {k1} ข้อจาก {n1} ข้อแรก และ {k2} ข้อจาก {n2} ข้อหลัง มีวิธีเลือกทั้งหมดเท่าใด',ans,[f'C<sub>{n1},{k1}</sub> + C<sub>{n2},{k2}</sub>',f'C<sub>{n1+n2},{k1+k2}</sub>',f'C<sub>{n1+n2},{k1}</sub> · C<sub>{n1+n2},{k2}</sub>',f'C<sub>{n1+n2},{k1}</sub> + C<sub>{n1+n2},{k2}</sub>'],
      f'<ol><li>เลือกส่วนแรก C({n1},{k1}) และส่วนหลัง C({n2},{k2})</li><li>ต้องทำทั้งสองขั้น → หลักการคูณ</li><li><b>{ans}</b></li></ol>',1840+i))
V[16]=[]
for i,(n,c) in enumerate([(4,3),(5,4),(6,2),(4,5)]):
    v=c*(c-1)**(n-1)
    V[16].append(mc(f'ทาสีรั้ว {n} แผ่นที่เรียงต่อกันเป็นแถว ด้วยสี {c} สี แผ่นละหนึ่งสี และแผ่นที่อยู่ติดกันต้องไม่เป็นสีเดียวกัน (ไม่จำเป็นต้องใช้ครบทุกสี) มีวิธีทาสีทั้งหมดกี่วิธี',str(v),[str(c**n),str(math.perm(c,min(c,n))) if math.perm(c,min(c,n))!=v else str(v+c),str(c*(c-1)),str((c-1)**n)],
      f'<ol><li>แผ่นแรก {c} สี</li><li>แผ่นถัดไปแต่ละแผ่นต่างจากแผ่นก่อน → {c-1} สี</li><li>{c} × {c-1}<sup>{n-1}</sup> = <b>{v}</b></li></ol>',1850+i))
V[17]=[]
for i,(N,s) in enumerate([(10,11),(15,16),(12,10),(20,25)]):
    pairs=[(a,s-a) for a in range(1,N+1) if a<s-a<=N]; p=Fr(len(pairs),math.comb(N,2))
    V[17].append(mc(f'กล่องมีสลาก {N} ใบ หมายเลข 1 ถึง {N} สุ่มหยิบพร้อมกัน 2 ใบ ความน่าจะเป็นที่ผลรวมของหมายเลขเป็น {s} เท่ากับเท่าใด',str(p),[str(Fr(len(pairs),N*N)),str(Fr(len(pairs)*2,math.comb(N,2))),str(Fr(1,N)),str(Fr(len(pairs)+1,math.comb(N,2)))],
      f'<ol><li>ทั้งหมด C({N},2) = {math.comb(N,2)}</li><li>คู่ที่รวมได้ {s}: {", ".join(map(str,pairs))} = {len(pairs)} คู่</li><li>P = <b>{p}</b></li></ol>',1860+i))
V[18]=[]
for i,(labels,doors) in enumerate([((1,2,4),8),((2,3,5),10),((1,3,4),12),((2,3,4),12)]):
    c=0
    for t in itertools.product(range(1,doors+1),repeat=3):
        if len(set(t))==3 and all(t[j]%labels[j]==0 for j in range(3)): c+=1
    V[18].append(mc(f'ผู้สมัคร 3 คนห้อยป้ายหมายเลข {", ".join(map(str,labels))} มีประตู {doors} บาน หมายเลข 1 ถึง {doors} แต่ละคนเลือกเดินเข้าประตูไม่ซ้ำกัน โดยคนที่มีป้าย p เข้าประตู q ได้ก็ต่อเมื่อ q เป็นพหุคูณของ p จำนวนวิธีทั้งหมดเท่าใด',str(c),[str(c+k) for k in (-6,-3,3,6)],
      f'<ol><li>นับประตูที่แต่ละคนเข้าได้ (พหุคูณของป้ายที่ไม่เกิน {doors})</li><li>คูณกันแล้วหักกรณีที่เลือกประตูซ้ำ (นับเป็นระบบ)</li><li>ได้ <b>{c}</b> วิธี</li></ol>',1870+i))
V[19]=[]
for i,(r,c) in enumerate([(2,5),(3,4),(4,4),(2,8)]):
    tot=math.comb(r+1,2)*math.comb(c+1,2); sq=sum((r-k+1)*(c-k+1) for k in range(1,min(r,c)+1)); v=tot-sq
    V[19].append(mc(f'ในตารางขนาด {r} × {c} มีรูปสี่เหลี่ยมมุมฉากทั้งหมด (ทุกขนาด) ที่ไม่ใช่รูปสี่เหลี่ยมจัตุรัสกี่รูป',str(v),[str(tot),str(sq),str(v+r*c),str(v-r*c) if v-r*c>0 else str(v+2)],
      f'<ol><li>สี่เหลี่ยมมุมฉากทั้งหมด = C({r+1},2) × C({c+1},2) = {tot}</li><li>จัตุรัส = '+' + '.join(f'{(r-k+1)*(c-k+1)}' for k in range(1,min(r,c)+1))+f' = {sq}</li><li>ไม่ใช่จัตุรัส = <b>{v}</b></li></ol>',1880+i))
V[20]=[]
for i,(m,f,k,ask) in enumerate([(5,3,2,'diff'),(6,4,2,'same'),(3,7,2,'diff'),(4,4,3,'atleast1f')]):
    tot=math.comb(m+f,k)
    if ask=='diff': c=m*f; q='ตัวแทน 2 คนเป็นต่างเพศกัน'
    elif ask=='same': c=math.comb(m,2)+math.comb(f,2); q='ตัวแทน 2 คนเป็นเพศเดียวกัน'
    else: c=tot-math.comb(m,k); q=f'ตัวแทน {k} คนมีนักเรียนหญิงอย่างน้อย 1 คน'
    p=Fr(c,tot)
    V[20].append(mc(f'ห้องเรียนมีนักเรียนชาย {m} คน หญิง {f} คน สุ่มตัวแทน {k} คน ความน่าจะเป็นที่{q}เท่ากับเท่าใด',str(p),[str(1-p),str(Fr(c,(m+f)**2)),str(Fr(m,m+f)),str(Fr(f,m+f)) if Fr(f,m+f)!=p else str(Fr(1,2))],
      f'<ol><li>ทั้งหมด C({m+f},{k}) = {tot}</li><li>แบบที่ต้องการ = {c}</li><li>P = <b>{p}</b></li></ol>',1890+i))
V[21]=[]
base=[2,6,11,15,19,21,24,27,31,36,40]
for i,adds in enumerate([[[],[22],[22,23],[3,22,23],[3,22,23,25]],[[],[17],[17,18],[1,17,18],[17,18,26,28]],[[],[30],[30,33],[4,30,33],[4,20,30,33]],[[],[5],[5,7],[5,7,26],[5,7,26,34]]]):
    sets=[sorted(base+a) for a in adds]; meds=[statistics.median(s) for s in sets]
    best=max(range(5),key=lambda j:meds[j])
    if meds.count(meds[best])>1: continue
    desc=' | '.join(f'ชุด {j+1}: {", ".join(map(str,s))}' for j,s in enumerate(sets))
    V[21].append(mc(f'ข้อมูล 5 ชุด — {desc} ชุดใดมีมัธยฐานมากที่สุด',f'ข้อมูลชุดที่ {best+1}',[f'ข้อมูลชุดที่ {j+1}' for j in range(5) if j!=best],
      f'<ol><li>มัธยฐาน: '+', '.join(f'ชุด {j+1} = {meds[j]:g}' for j in range(5))+f'</li><li>มากสุดคือ <b>ชุดที่ {best+1}</b></li></ol>',1900+i))
V[22]=[]
for i,(tot,known,name) in enumerate([(2000,[600,500,300],'ชาเย็น'),(5000,[1200,1800,1000],'น้ำส้ม'),(800,[200,320,160],'โกโก้'),(4000,[1000,1400,600],'ชาเขียว')]):
    x=tot-sum(known); p=x*100/tot
    V[22].append(mc(f'ร้านขายเครื่องดื่มสี่ชนิดรวม {tot:,} แก้ว ขายกาแฟ {known[0]}, นมเย็น {known[1]}, น้ำแดง {known[2]} แก้ว และ{name} x แก้ว ความถี่สัมพัทธ์ร้อยละของ{name}เท่ากับเท่าใด',f'ร้อยละ {p:g}',[f'ร้อยละ {p/100:g}',f'ร้อยละ {x/tot:g}',f'ร้อยละ {100-p:g}',f'ร้อยละ {p*2:g}'],
      f'<ol><li>x = {tot} – {sum(known)} = {x}</li><li>{x}/{tot} = {x/tot:g}</li><li>= <b>ร้อยละ {p:g}</b></li></ol>',1910+i))
V[23]=[]
for i,(F,M) in enumerate([((15,30,55,80,95),(20,40,60,80,90)),((10,25,40,70,100),(5,35,50,65,100)),((20,45,60,75,90),(10,30,60,85,95)),((5,20,45,60,85),(15,25,50,60,95))]):
    st=[]
    names=['ค่าต่ำสุด','ควอร์ไทล์ที่ 1','มัธยฐาน','ควอร์ไทล์ที่ 3','ค่าสูงสุด']
    for j,nm in enumerate(names):
        if F[j]==M[j]: st.append((f'{nm}ของเพศหญิงและเพศชายเท่ากัน',True))
        else: st.append((f'{nm}ของเพศหญิงและเพศชายเท่ากัน',False)); st.append((f'{nm}ของเพศ{"หญิง" if F[j]>M[j] else "ชาย"}มากกว่า',True)); st.append((f'{nm}ของเพศ{"ชาย" if F[j]>M[j] else "หญิง"}มากกว่า',False))
    t=[s for s,v in st if v]; f=[s for s,v in st if not v]; rr=random.Random(1920+i); ans=rr.choice(t)
    V[23].append(mc(f'คะแนนความพึงพอใจ (0–100) แสดงด้วยแผนภาพกล่อง — เพศหญิง: ต่ำสุด {F[0]}, Q₁ {F[1]}, มัธยฐาน {F[2]}, Q₃ {F[3]}, สูงสุด {F[4]}; เพศชาย: ต่ำสุด {M[0]}, Q₁ {M[1]}, มัธยฐาน {M[2]}, Q₃ {M[3]}, สูงสุด {M[4]} ข้อใดสรุปได้ถูกต้อง',ans,rr.sample(f,min(4,len(f))),
      f'<ol><li>เปรียบเทียบค่าทั้งห้าของแผนภาพกล่องทีละค่า</li><li>ข้อความที่สอดคล้องกับตัวเลขคือ <b>{ans}</b></li></ol>',1920+i))
V[24]=[]
for i,(data,k) in enumerate([([52,61,55,70,68,59,73,80,66,75,58,62,77,84,71],4),([12,25,18,30,22,15,28,35,20,17,33,26,14,38,29,21],4),([101,115,108,122,130,96,104,119,127,111,99,133,124,107,112,118],5),([40,45,48,52,55,58,61,63,66,70,72,75],3)]):
    lo,hi=min(data),max(data); m=math.ceil((hi-lo)/k) if (hi-lo)/k!=int((hi-lo)/k) else int((hi-lo)/k)+0
    if m*k<=hi-lo: m+=1 if m*k<hi-lo+1 else 0
    n=sum(1 for x in data if lo<=x<=lo+m-1)
    V[24].append(mc(f'คะแนน (จำนวนเต็ม) ของนักเรียน {len(data)} คน: {", ".join(map(str,data))} ถ้าสร้างตารางแจกแจงความถี่ {k} ชั้น ให้ความกว้างของอันตรภาคชั้นเป็น m (ปัดขึ้นจากพิสัย/จำนวนชั้น) และชั้นที่มีคะแนนต่ำสุดมีความถี่ n แล้ว m + n เท่ากับเท่าใด',str(m+n),[str(m+n+d) for d in (-2,-1,1,2)],
      f'<ol><li>พิสัย = {hi} – {lo} = {hi-lo} → ความกว้าง = {hi-lo}/{k} ≈ {(hi-lo)/k:.2f} → m = {m}</li><li>ชั้นแรก {lo}–{lo+m-1}: n = {n}</li><li>m + n = <b>{m+n}</b></li></ol>',1930+i))
V[25]=[]
for i,d in enumerate([[150,152,158,161,165,170,178],[40,45,47,52,58,60,66],[12,15,15,18,21,25,28,30,34,35,40],[3,5,8,10,13,17,19,22,26,27,30]]):
    n=len(d); q1=d[(n+1)//4-1]; q3=d[3*(n+1)//4-1]; v=q3-q1
    V[25].append(mc(f'ข้อมูล {n} ค่า: {", ".join(map(str,d))} พิสัยระหว่างควอร์ไทล์เท่ากับเท่าใด',str(v),[str(v+k) for k in (-4,-2,2,4)]+[str(d[-1]-d[0])],
      f'<ol><li>Q₁ ตำแหน่ง {(n+1)//4} → {q1}</li><li>Q₃ ตำแหน่ง {3*(n+1)//4} → {q3}</li><li>Q₃ – Q₁ = <b>{v}</b></li></ol>',1940+i))
V[26]=[]
for i,(r,n,mult) in enumerate([(3,6,729),(2,10,1024),(4,5,1024),(5,4,625)]):
    S=sum(Fr(1,r**k) for k in range(n+1)); v=S*mult
    V[26].append(num(f'ถ้า A = 1 + 1/{r} + 1/{r}² + … + 1/{r}<sup>{n}</sup> แล้ว {mult}A เท่ากับเท่าใด (ทศนิยม 2 ตำแหน่ง)',round(float(v),2),f'<ol><li>อนุกรมเรขาคณิต {n+1} พจน์ a = 1, r = 1/{r}</li><li>A = (1 – (1/{r})<sup>{n+1}</sup>)/(1 – 1/{r}) = {S}</li><li>{mult}A = <b>{float(v):g}</b></li></ol>'))
V[27]=[]
for i,(a,b,x0,t) in enumerate([(3,2,1,3),(2,-1,2,3),(4,1,0,3),(-2,3,1,3)]):
    v=x0; seq=[]
    for _ in range(t): v=a*v+b; seq.append(v)
    V[27].append(num(f'ถ้า f(x) = {a}x {"+" if b>=0 else "–"} {abs(b)} แล้ว f(f(f({x0}))) มีค่าเท่าใด',v,f'<ol><li>f({x0}) = {seq[0]}</li><li>f({seq[0]}) = {seq[1]}</li><li>f({seq[1]}) = <b>{seq[2]}</b></li></ol>'))
V[28]=[]
for i,(cr,gr) in enumerate([((3,2,3,2),(4,3,2,3.5)),((1,3,2,4),(4,3.5,3,2.5)),((3,3,3,3),(3,4,2,4)),((2,2,4,2),(4,4,3,3))]):
    s=sum(c*g for c,g in zip(cr,gr)); t=sum(cr); v=s/t
    V[28].append(num(f'เกรดของนักเรียนคนหนึ่ง — คณิตศาสตร์ {cr[0]} หน่วยกิต เกรด {gr[0]}; อังกฤษ {cr[1]} หน่วยกิต เกรด {gr[1]}; ไทย {cr[2]} หน่วยกิต เกรด {gr[2]}; สังคม {cr[3]} หน่วยกิต เกรด {gr[3]} เกรดเฉลี่ยเท่าใด (ทศนิยม 2 ตำแหน่ง)',round(v,2),
      f'<ol><li>Σ(หน่วยกิต × เกรด) = {s:g}</li><li>หน่วยกิตรวม = {t}</li><li>GPA = {s:g}/{t} = <b>{v:.2f}</b></li></ol>'))
V[29]=[]
for i,(digits,L,cond) in enumerate([([1,3,4,5,7,8],4,'even'),([2,3,5,6,9],3,'odd'),([0,1,2,3,4,5],4,'odd'),([1,2,3,4,5,6,7],3,'gt500')]):
    c=0
    for t in itertools.permutations(digits,L):
        if t[0]==0: continue
        nmb=int(''.join(map(str,t)))
        if cond=='even' and nmb%2: continue
        if cond=='odd' and not nmb%2: continue
        if cond=='gt500' and nmb<=500: continue
        c+=1
    q={'even':'เป็นจำนวนคู่','odd':'เป็นจำนวนคี่','gt500':'มีค่ามากกว่า 500'}[cond]
    V[29].append(num(f'จำนวนวิธีสร้างตัวเลข {L} หลัก ที่ประกอบด้วยเลขโดดไม่ซ้ำกันเลือกจาก {", ".join(map(str,digits))} และ{q}{" (หลักแรกห้ามเป็น 0)" if 0 in digits else ""} เท่ากับเท่าใด',c,
      f'<ol><li>กำหนดหลักที่มีเงื่อนไขก่อน ({ "หลักหน่วย" if cond!="gt500" else "หลักร้อย ≥ 5"})</li><li>เรียงหลักที่เหลือจากเลขที่ยังไม่ใช้{" โดยระวังหลักแรกเป็น 0" if 0 in digits else ""}</li><li>ได้ <b>{c}</b> วิธี</li></ol>'))
V[30]=[]
for i,(n1,s1,n2,s2,var) in enumerate([(5,2,5,4,14),(4,3,6,1,9),(3,1,7,2,6),(6,2,4,3,10)]):
    w=n1*n2/(n1+n2)**2; base=(n1*s1**2+n2*s2**2)/(n1+n2); d2=(var-base)/w
    V[30].append(num(f'ข้อมูลชุดที่ 1 มี {n1} ค่า ค่าเฉลี่ย ā ส่วนเบี่ยงเบนมาตรฐาน {s1} ข้อมูลชุดที่ 2 มี {n2} ค่า ค่าเฉลี่ย b̄ ส่วนเบี่ยงเบนมาตรฐาน {s2} ถ้าความแปรปรวนของข้อมูลรวม {n1+n2} ค่าเท่ากับ {var} แล้ว (ā – b̄)² มีค่าเท่าใด (ทศนิยม 2 ตำแหน่ง)',round(d2,2),
      f'<ol><li>ความแปรปรวนรวม = ({n1}·{s1}² + {n2}·{s2}²)/{n1+n2} + ({n1}·{n2}/{(n1+n2)**2})(ā – b̄)²</li><li>{var} = {base:g} + {w:g}(ā – b̄)²</li><li>(ā – b̄)² = <b>{d2:.2f}</b></li></ol>'))
json.dump({str(k):v for k,v in V.items()},open('/home/claude/gen/out/68-math2_var.json','w'),ensure_ascii=False)
print({k:len(v) for k,v in V.items()})
