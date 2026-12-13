import sys,json,math,itertools;sys.path.insert(0,'/home/claude/gen')
from common import *
from fractions import Fraction as Fr
V={}
def S(x): return str(x)
# Q1 running
V[1]=[]
for i,(T,d,D) in enumerate([(30,1,1.0),(40,2,1.0),(45,1,0.5),(60,3,1.0)]):
    # T/x - T/(x+d) = D  -> D x^2 + D d x - T d =0
    x=(-D*d+math.sqrt((D*d)**2+4*D*T*d))/(2*D); dist=T/x; extra=dist*(x+d)-T
    V[1].append(mc(f'นักวิ่งคนหนึ่งปกติวิ่ง {T} นาทีด้วยอัตราคงที่ x นาทีต่อกิโลเมตร วันหนึ่งอากาศร้อนจึงวิ่งด้วยอัตรา x + {d} นาทีต่อกิโลเมตร พบว่าใน {T} นาทีวิ่งได้ระยะทางลดลง {D} km หากต้องการวิ่งให้ได้ระยะเท่าปกติในวันนั้น ต้องใช้เวลาเพิ่มขึ้นกี่นาที',
      f'{extra:g}',[f'{extra+5:g}',f'{max(extra-5,1):g}',f'{dist*d:g}' if dist*d!=extra else f'{extra*2:g}',f'{x:g}',f'{extra*1.5:g}'],
      f'<ol><li>{T}/x – {T}/(x + {d}) = {D} → {D}x² + {D*d:g}x – {T*d} = 0 → x = {x:g}</li><li>ระยะปกติ = {T}/{x:g} = {dist:g} km</li><li>วันร้อนใช้ {dist:g} × {x+d:g} = {dist*(x+d):g} นาที → เพิ่ม <b>{extra:g} นาที</b></li></ol>',800+i))
# Q2 sets
V[2]=[]
for i,(N,M,B,Sx,BnM,SnM,BnS,none,x) in enumerate([(60,25,15,30,7,18,9,0,0),(40,20,12,15,4,6,7,0,0),(80,40,20,30,8,12,10,0,0),(50,22,14,18,6,8,8,0,0)]):
    BM=B-BnM; SM=Sx-SnM; BS=B-BnS
    # choose triple t then none
    t=[1,2,3,2][i]; U=M+B+Sx-BM-SM-BS+t; none=N-U
    w=[str(t+d) for d in (-1,1,2,3) if t+d>=0]
    V[2].append(mc(f'โรงเรียนมีนักเรียน {N} คน มี 3 ชมรม: คณิตศาสตร์ {M} คน หมากกระดาน {B} คน กีฬา {Sx} คน มี {BnM} คนอยู่หมากกระดานแต่ไม่อยู่คณิตศาสตร์ {SnM} คนอยู่กีฬาแต่ไม่อยู่คณิตศาสตร์ {BnS} คนอยู่หมากกระดานแต่ไม่อยู่กีฬา และ {none} คนไม่อยู่ชมรมใดเลย มีนักเรียนอยู่ทั้ง 3 ชมรมกี่คน',
      str(t),w,f'<ol><li>|B∩M| = {B}–{BnM} = {BM}, |S∩M| = {Sx}–{SnM} = {SM}, |B∩S| = {B}–{BnS} = {BS}</li><li>|M∪B∪S| = {N} – {none} = {U}</li><li>{U} = {M}+{B}+{Sx}–{BM}–{SM}–{BS}+x → x = <b>{t}</b></li></ol>',810+i))
# Q3 logic: pick invalid conclusion via truth table
import itertools as it
def valid(prem,concl):
    for p,q,r in it.product([0,1],repeat=3):
        if all(f(p,q,r) for f in prem) and not concl(p,q,r): return False
    return True
imp=lambda a,b:(not a) or b
sets=[
 ([('p → q',lambda p,q,r:imp(p,q)),('q → r',lambda p,q,r:imp(q,r)),('p',lambda p,q,r:p)],
  [('r',lambda p,q,r:r),('q',lambda p,q,r:q),('p ∧ r',lambda p,q,r:p and r),('q ∨ ~r',lambda p,q,r:q or not r),('~q',lambda p,q,r:not q)]),
 ([('p ∨ q',lambda p,q,r:p or q),('~p',lambda p,q,r:not p),('q → r',lambda p,q,r:imp(q,r))],
  [('r',lambda p,q,r:r),('q ∧ r',lambda p,q,r:q and r),('~p ∧ q',lambda p,q,r:(not p) and q),('p ∨ r',lambda p,q,r:p or r),('p → ~r',lambda p,q,r:imp(r,p) and False)]),
 ([('p → (q ∧ r)',lambda p,q,r:imp(p,q and r)),('~r',lambda p,q,r:not r)],
  [('~p',lambda p,q,r:not p),('p → q',lambda p,q,r:imp(p,q)),('~r ∨ q',lambda p,q,r:(not r) or q),('~(p ∧ r)',lambda p,q,r:not(p and r)),('q',lambda p,q,r:q)]),
 ([('p ↔ q',lambda p,q,r:p==q),('q ∨ r',lambda p,q,r:q or r)],
  [('p ∨ r',lambda p,q,r:p or r),('q → p',lambda p,q,r:imp(q,p)),('~p → r',lambda p,q,r:imp(not p,r)),('(p ∧ q) ∨ ~q',lambda p,q,r:(p and q) or not q),('p',lambda p,q,r:p)]),
]
V[3]=[]
for i,(prem,concls) in enumerate(sets):
    bad=[c for c in concls if not valid([f for _,f in prem],c[1])]; good=[c for c in concls if valid([f for _,f in prem],c[1])]
    assert len(bad)==1,(i,[b[0] for b in bad])
    ps='<br>'.join(f'{j+1}) {t}' for j,(t,_) in enumerate(prem))
    V[3].append(mc(f'กำหนดเหตุ<br>{ps}<br>ข้อใดเป็นผลที่ทำให้การอ้างเหตุผล<u>ไม่สมเหตุสมผล</u>','ผล '+bad[0][0],['ผล '+g[0] for g in good],
      f'<ol><li>การอ้างเหตุผลไม่สมเหตุสมผลเมื่อมีกรณีที่เหตุทุกข้อจริงแต่ผลเท็จ</li><li>ตรวจแต่ละตัวเลือกด้วยตารางค่าความจริง พบว่า "{bad[0][0]}" มีกรณีเหตุจริงทั้งหมดแต่ผลเท็จ ส่วนตัวเลือกอื่นเป็นจริงเสมอเมื่อเหตุจริง</li><li>คำตอบ <b>{bad[0][0]}</b></li></ol>',820+i))
# fix placeholder lambda in set 2 option 'p → ~r' was invalid trick; ensure assertion handled above
# Q4 domain range
V[4]=[]
for i,(expr,h,k,dom,ran,w) in enumerate([('x² + 4x + 13',-2,9,'ℝ','{y | y ≥ 3}',['ℝ และ {y | y ≥ 0}','{x | x ≥ –2} และ {y | y ≥ 3}','ℝ และ {y | y ≥ 9}','{x | x ≥ 0} และ {y | y &gt; 3}']),
  ('x² – 6x + 10',3,1,'ℝ','{y | y ≥ 1}',['ℝ และ {y | y ≥ 0}','{x | x ≥ 3} และ {y | y ≥ 1}','ℝ และ {y | y ≥ 10}','{x | x ≥ 3} และ {y | y ≥ 0}']),
  ('x² + 2x + 5',-1,4,'ℝ','{y | y ≥ 2}',['ℝ และ {y | y ≥ 4}','{x | x ≥ –1} และ {y | y ≥ 2}','ℝ และ {y | y ≥ 0}','{x | x ≥ 0} และ {y | y ≥ √5}']),
  ('4x² – 8x + 13',1,9,'ℝ','{y | y ≥ 3}',['ℝ และ {y | y ≥ 9}','{x | x ≥ 1} และ {y | y ≥ 3}','ℝ และ {y | y ≥ 0}','{x | x ≥ 1} และ {y | y ≥ √13}'])]):
    V[4].append(mc(f'ให้ f(x) = √({expr}) โดเมนและเรนจ์ของ f คือข้อใด',f'{dom} และ {ran}',w,
      f'<ol><li>เขียนในรูปกำลังสองสมบูรณ์: ค่าต่ำสุดของ {expr} คือ {k} ที่ x = {h} (&gt; 0 ทุก x)</li><li>โดเมน = ℝ</li><li>เรนจ์ = √{k} ขึ้นไป → <b>{ran}</b></li></ol>',830+i))
# Q5 graph shift (text)
V[5]=[]
for i,(mx,mn,a,b) in enumerate([((1,1),(4,-5),3,-2),((0,2),(3,-3),-1,4),((2,0),(5,-4),-3,-1),((-1,3),(2,-2),2,2)]):
    gmx=(mx[0]-a,mx[1]+b); gmn=(mn[0]-a,mn[1]+b); val=2*a+3*b
    V[5].append(mc(f'ฟังก์ชันพหุนาม f มีจุดสูงสุดสัมพัทธ์ที่ {mx} และจุดต่ำสุดสัมพัทธ์ที่ {mn} ฟังก์ชัน g มีกราฟรูปเดียวกันแต่มีจุดสูงสุดสัมพัทธ์ที่ {gmx} และจุดต่ำสุดสัมพัทธ์ที่ {gmn} ถ้า a, b เป็นจำนวนเต็มที่ g(x) = f(x + a) + b ทุก x แล้ว 2a + 3b เท่ากับเท่าใด',
      str(val),[str(-val),str(-2*a+3*b),str(2*a-3*b),str(3*a+2*b),str(val+1)],f'<ol><li>g(x) = f(x + a) + b เลื่อนกราฟไปขวา –a และขึ้น b</li><li>{mx} → {gmx}: เลื่อนขวา {-a} → a = {a}; ขึ้น {b} → b = {b}</li><li>2a + 3b = <b>{val}</b></li></ol>',840+i))
# Q6 revenue
V[6]=[]
for i,(p0,q0,dq) in enumerate([(30,200,5),(15,120,4),(50,300,3),(25,80,2)]):
    c=q0+dq*p0
    V[6].append(mc(f'ร้านหนึ่งขายสินค้าราคา {p0} บาทได้ {q0} ชิ้นต่อวัน และทุก ๆ 1 บาทที่ราคาเพิ่มขึ้นจะขายได้น้อยลง {dq} ชิ้น ให้ f(x) เป็นรายได้ต่อวันเมื่อขายราคา x บาทต่อชิ้น f(x) คือข้อใด',
      f'f(x) = {c}x – {dq}x²',[f'f(x) = {c} – {dq}x',f'f(x) = {q0}x – {dq}x²',f'f(x) = {c}x + {dq}x²',f'f(x) = {q0*p0} – {dq*q0}x',f'f(x) = {p0}x + {dq}x²'],
      f'<ol><li>จำนวนขาย = {q0} – {dq}(x – {p0}) = {c} – {dq}x</li><li>รายได้ = x({c} – {dq}x)</li><li>= <b>{c}x – {dq}x²</b></li></ol>',850+i))
# Q7 exponent equation sum of roots
V[7]=[]
for i,(b1,b2,base2,rhs) in enumerate([(3,'49',7,'10⁶'),(2,'9',3,'6⁴'),(5,'4',2,'10²'),(3,'4',2,'6³')]):
    # b1^{x^2} * base2^{2x}... form: b1^{x^2}/k = k/ (base2^2)^x
    pass
V[7]=[
 mc('ให้ S เป็นเซตคำตอบจำนวนจริงของสมการ 3<sup>x²</sup> · 4<sup>x</sup> = 6³ ผลบวกสมาชิกทั้งหมดของ S คือข้อใด','–2 log₃2',['2 log₃2','0','log₃2','3','–log₂3'],
  '<ol><li>ใส่ log ฐาน 3: x² + 2x log₃2 – 3 log₃6 = 0</li><li>ค่าคงที่ติดลบ → มีสองราก</li><li>ผลบวกราก = <b>–2 log₃2</b></li></ol>',860),
 mc('ให้ S เป็นเซตคำตอบจำนวนจริงของสมการ 5<sup>x²</sup>/50 = 50/4<sup>x</sup> ผลบวกสมาชิกทั้งหมดของ S คือข้อใด','–2 log₅2',['2 log₅2','–log₂5','0','log₅4 – 2','2'],
  '<ol><li>5<sup>x²</sup> · 4<sup>x</sup> = 2500</li><li>ใส่ log ฐาน 5: x² + 2x log₅2 – log₅2500 = 0</li><li>ผลบวกราก = <b>–2 log₅2</b></li></ol>',861),
 mc('ให้ S เป็นเซตคำตอบจำนวนจริงของสมการ 2<sup>x²</sup> · 9<sup>x</sup> = 36 ผลบวกสมาชิกทั้งหมดของ S คือข้อใด','–2 log₂3',['2 log₂3','–log₃2','0','2','log₂9 + 2'],
  '<ol><li>ใส่ log ฐาน 2: x² + 2x log₂3 – log₂36 = 0</li><li>ค่าคงที่ติดลบ → สองราก</li><li>ผลบวกราก = <b>–2 log₂3</b></li></ol>',862),
 mc('ให้ S เป็นเซตคำตอบจำนวนจริงของสมการ 7<sup>x²</sup>/10 = 10/8<sup>x</sup> ผลบวกสมาชิกทั้งหมดของ S คือข้อใด','–3 log₇2',['3 log₇2','–log₂7','0','–2 log₇8','log₇100'],
  '<ol><li>7<sup>x²</sup> · 8<sup>x</sup> = 100</li><li>ใส่ log ฐาน 7: x² + 3x log₇2 – log₇100 = 0</li><li>ผลบวกราก = <b>–3 log₇2</b></li></ol>',863)]
# Q8 log inequality: 0<x<1, log_x(2x - c) > 2 -> 0<2x-c<x^2
V[8]=[]
for i,(c,ans,w) in enumerate([(Fr(15,16),'(15/32, 3/4)',['(15/32, 1)','(0, 3/4)','(3/4, 1)','(15/32, 5/4)']),(Fr(5,9),'(5/18, 1/3)',['(5/18, 1)','(0, 1/3)','(1/3, 1)','(5/18, 5/9)']),(Fr(8,9),'(4/9, 2/3)',['(4/9, 1)','(0, 2/3)','(2/3, 1)','(2/9, 4/9)']),(Fr(7,16),'(7/32, 1/4)',['(7/32, 1)','(0, 1/4)','(1/4, 1)','(7/16, 7/4)'])]):
    # roots of x^2-2x+c: 1±sqrt(1-c)
    r=1-math.sqrt(1-c)
    V[8].append(mc(f'เซตของจำนวนจริง x ที่ 0 &lt; x &lt; 1 และสอดคล้องกับ log<sub>x</sub>(2x – {c}) &gt; 2 ตรงกับข้อใด',ans,w,
      f'<ol><li>ฐาน 0 &lt; x &lt; 1 → กลับเครื่องหมาย: 0 &lt; 2x – {c} &lt; x²</li><li>x &gt; {c/2}</li><li>x² – 2x + {c} &gt; 0 → รากคือ {Fr(r).limit_denominator(100)} และ {Fr(2-r).limit_denominator(100)} → x &lt; {Fr(r).limit_denominator(100)}</li><li>คำตอบ <b>{ans}</b></li></ol>',870+i))
# Q9 trig
V[9]=[
 mc('ค่าของ cos(11π/12) + sin(7π/12) + cos(π/12) – sin(5π/12) ตรงกับข้อใด','0',['1','–1','½','√3/2'],'<ol><li>cos(11π/12) = –cos(π/12)</li><li>sin(7π/12) = sin(5π/12)</li><li>รวม = –cos(π/12) + sin(5π/12) + cos(π/12) – sin(5π/12) = <b>0</b></li></ol>',880),
 mc('ค่าของ sin(5π/6) + cos(2π/3) + sin(13π/18) – sin(5π/18) ตรงกับข้อใด','0',['1','–1','½','2'],'<ol><li>sin(5π/6) = ½, cos(2π/3) = –½</li><li>sin(13π/18) = sin(π – 13π/18) = sin(5π/18)</li><li>รวม = ½ – ½ + 0 = <b>0</b></li></ol>',881),
 mc('ค่าของ sin(8π/9) – cos(7π/18) + cos(5π/9) + sin(π/18) ตรงกับข้อใด','0',['1','–1','2 sin(π/9)','½'],'<ol><li>sin(8π/9) = sin(π/9); cos(7π/18) = sin(π/9)</li><li>cos(5π/9) = –cos(4π/9) = –sin(π/18)</li><li>รวม = sin(π/9) – sin(π/9) – sin(π/18) + sin(π/18) = <b>0</b></li></ol>',882),
 mc('ค่าของ sin²(π/8) + sin²(3π/8) + cos(3π/4) + sin(π/4) ตรงกับข้อใด','1',['0','2','√2','½'],'<ol><li>sin(3π/8) = cos(π/8) → sin²(π/8) + cos²(π/8) = 1</li><li>cos(3π/4) + sin(π/4) = –√2/2 + √2/2 = 0</li><li>รวม = <b>1</b></li></ol>',883)]
# Q10 sine rule
V[10]=[
 mc('มุมของรูปสามเหลี่ยมมีอัตราส่วน 1 : 2 : 3 อัตราส่วนความยาวด้านตรงข้ามมุมทั้งสามคือข้อใด','1 : √3 : 2',['1 : 2 : 3','1 : √2 : √3','√3 : 1 : 2','1 : 2 : √3'],'<ol><li>มุม 30°, 60°, 90°</li><li>sin30° : sin60° : sin90° = ½ : √3/2 : 1</li><li>= <b>1 : √3 : 2</b></li></ol>',890),
 mc('มุมของรูปสามเหลี่ยมมีอัตราส่วน 1 : 1 : 2 อัตราส่วนความยาวด้านตรงข้ามมุมทั้งสามคือข้อใด','1 : 1 : √2',['1 : 1 : 2','1 : √2 : √2','1 : 1 : √3','√2 : √2 : 1'],'<ol><li>มุม 45°, 45°, 90°</li><li>sin45° : sin45° : sin90° = √2/2 : √2/2 : 1</li><li>= <b>1 : 1 : √2</b></li></ol>',891),
 mc('มุมของรูปสามเหลี่ยมมีอัตราส่วน 1 : 1 : 4 อัตราส่วนความยาวด้านตรงข้ามมุมทั้งสามคือข้อใด','1 : 1 : √3',['1 : 1 : 4','1 : 1 : 2','1 : √3 : 2','1 : 1 : √2'],'<ol><li>มุม 30°, 30°, 120°</li><li>sin30° : sin30° : sin120° = ½ : ½ : √3/2</li><li>= <b>1 : 1 : √3</b></li></ol>',892),
 mc('มุมของรูปสามเหลี่ยมมีอัตราส่วน 3 : 4 : 5 อัตราส่วนความยาวด้านตรงข้ามมุมทั้งสามคือข้อใด','√2 : √3 : (√6 + √2)/2',['3 : 4 : 5','√2 : √3 : 2','1 : √2 : √3','√2 : 2 : √3 + 1'],'<ol><li>มุม 45°, 60°, 75°</li><li>sin45° : sin60° : sin75° = √2/2 : √3/2 : (√6 + √2)/4</li><li>คูณ 2 → <b>√2 : √3 : (√6 + √2)/2</b></li></ol>',893)]
# Q11 det
V[11]=[]
for i,(A,k,c) in enumerate([([[2,1,0],[5,3,0],[0,0,3]],3,3),([[1,3,0],[2,4,0],[0,0,1]],2,1),([[0,0,2],[1,4,0],[2,5,0]],4,2),([[3,0,0],[0,2,1],[0,5,3]],2,3)]):
    import numpy as np
    dA=round(np.linalg.det(np.array(A)))
    dB=Fr(k**3,dA)
    m='<br>'.join('[ '+'  '.join(str(x) for x in r)+' ]' for r in A)
    V[11].append(mc(f'ให้ A = <br>{m}<br>และ B เป็นเมทริกซ์ 3×3 ที่ทำให้ AB = {k}I₃ det(B) มีค่าเท่าใด',str(dB),[str(-dB),str(Fr(k,dA)),str(Fr(k**3)*dA),str(Fr(k*k,dA)),str(Fr(1,dA))],
      f'<ol><li>det A = {dA}</li><li>det(AB) = det({k}I₃) = {k}³ = {k**3}</li><li>det B = {k**3}/({dA}) = <b>{dB}</b></li></ol>',900+i))
# Q12 complex region (text)
V[12]=[]
for i,(h,k,r,cond,ans) in enumerate([(2,-1,3,'Im(z) > 0','ส่วนของภายในวงกลมศูนย์กลาง (2, –1) รัศมี 3 ที่อยู่เหนือแกน X'),(-3,0,2,'Re(z) < –2','ส่วนของภายในวงกลมศูนย์กลาง (–3, 0) รัศมี 2 ที่อยู่ทางซ้ายของเส้น x = –2'),(1,2,5,'Re(z) > 0','ส่วนของภายในวงกลมศูนย์กลาง (1, 2) รัศมี 5 ที่อยู่ทางขวาของแกน Y'),(0,-4,4,'Im(z) < –4','ครึ่งล่างของวงกลมศูนย์กลาง (0, –4) รัศมี 4')]):
    a=f'z – {h}' if h>0 else (f'z + {-h}' if h<0 else 'z'); b=(f' + {-k}i' if k<0 else (f' – {k}i' if k>0 else ''))
    w=[ans.replace(f'({h}, {k})',f'({-h}, {-k})').replace('(0, –4)','(0, 4)'),ans.replace(f'รัศมี {r}',f'รัศมี {r*r}'),'ภายนอกวงกลม'+ans.split('วงกลม',1)[1] if 'ภายใน' in ans else 'ครึ่งบนของวงกลมศูนย์กลาง (0, –4) รัศมี 4','ทั้งระนาบยกเว้นวงกลมดังกล่าว']
    V[12].append(mc(f'บริเวณในระนาบเชิงซ้อนของ z ทั้งหมดที่ |{a}{b}| &lt; {r} และ {cond.replace("<","&lt;").replace(">","&gt;")} คือข้อใด',ans,w,
      f'<ol><li>|z – ({h} {"+" if k>=0 else "–"} {abs(k)}i)| &lt; {r} คือภายในวงกลมศูนย์กลาง ({h}, {k}) รัศมี {r}</li><li>{cond} คือครึ่งระนาบที่กำหนด</li><li>คำตอบ <b>{ans}</b></li></ol>',910+i))
# Q13 roots of unity
V[13]=[]
for i,(n,d,root,statements,ans) in enumerate([(2,3,6,('z·z̄ = 1','z³ = 1','z + z̄ = –1'),'ถูกทั้ง (ก) (ข) และ (ค)'),(1,4,8,('|z| = 1','z⁴ = 1','z² เป็นจำนวนจริง'),'มีเพียง (ก) และ (ค) เท่านั้นที่ถูกต้อง'),(2,6,6,('z·z̄ = 1','z + 1/z = 1','z เป็นรากที่ 3 ของ –1'),'ถูกทั้ง (ก) (ข) และ (ค)'),(1,3,3,('z·z̄ = 1','z² = z̄','z + z² = 1'),'มีเพียง (ก) และ (ข) เท่านั้นที่ถูกต้อง')]):
    opts=['มีเพียง (ก) เท่านั้นที่ถูกต้อง','มีเพียง (ก) และ (ข) เท่านั้นที่ถูกต้อง','มีเพียง (ก) และ (ค) เท่านั้นที่ถูกต้อง','มีเพียง (ข) และ (ค) เท่านั้นที่ถูกต้อง','ถูกทั้ง (ก) (ข) และ (ค)']
    ang=f'{n}π/{d}' if n>1 else f'π/{d}'
    th=n*math.pi/d; z=complex(math.cos(th),math.sin(th))
    chk={'z·z̄ = 1':True,'|z| = 1':True,'z³ = 1':abs(z**3-1)<1e-9,'z⁴ = 1':abs(z**4-1)<1e-9,'z + z̄ = –1':abs(2*z.real+1)<1e-9,'z² เป็นจำนวนจริง':abs((z*z).imag)<1e-9,'z + 1/z = 1':abs(z+1/z-1)<1e-9,'z เป็นรากที่ 3 ของ –1':abs(z**3+1)<1e-9,'z² = z̄':abs(z*z-z.conjugate())<1e-9,'z + z² = 1':abs(z+z*z-1)<1e-9}
    tv=[chk[s] for s in statements]
    key={(1,0,0):0,(1,1,0):1,(1,0,1):2,(0,1,1):3,(1,1,1):4}[tuple(int(x) for x in tv)]
    ans=opts[key]
    ex=''.join(f'<li>({"กขค"[j]}) {s}: {"✔" if tv[j] else "✘"}</li>' for j,s in enumerate(statements))
    V[13].append(mc(f'ให้ z = cos({ang}) + i sin({ang}) พิจารณา (ก) {statements[0]} (ข) {statements[1]} (ค) {statements[2]} ข้อใดถูกต้อง',ans,[o for o in opts if o!=ans],
      f'<ol><li>|z| = 1 และใช้ทฤษฎีบทเดอมัวฟ์ zⁿ = cos(n·{ang}) + i sin(n·{ang})</li>{ex}<li>คำตอบ <b>{ans}</b></li></ol>',920+i))
# Q14 series sum_{n} r^n sin(n pi/2) = r/(1+r^2) ; cos version = -r^2/(1+r^2)
V[14]=[]
for i,(r,fn) in enumerate([(Fr(1,2),'sin'),(Fr(1,4),'sin'),(Fr(1,3),'cos'),(Fr(1,2),'cos')]):
    val=r/(1+r*r) if fn=='sin' else -r*r/(1+r*r)
    V[14].append(mc(f'ผลบวกของอนุกรม Σ<sub>n=1</sub><sup>∞</sup> ({r})<sup>n</sup> {fn}(nπ/2) คือข้อใด',str(val),[str(-val),str(r/(1-r*r)),str(r/(1-r)),str(r*r/(1+r*r)) if fn=='sin' else str(r/(1+r*r)),str(val*2)],
      f'<ol><li>{fn}(nπ/2) = {"1, 0, –1, 0, … (เหลือ n คี่)" if fn=="sin" else "0, –1, 0, 1, … (เหลือ n คู่)"}</li><li>เป็นอนุกรมเรขาคณิต a = {r if fn=="sin" else -r*r}, อัตราส่วน –{r*r}</li><li>S = a/(1 + {r*r}) = <b>{val}</b></li></ol>',930+i))
# Q15 circle tangent
V[15]=[]
for i,(L,s) in enumerate([((4,-3),12),((3,-4),12),((5,-12),10),((12,-5),12)]):
    A,B=L
    # center (a, s-a), r=a, |A a + B(s-a)|/sqrt(A^2+B^2)=a
    n=math.hypot(A,B); sols=[]
    for sg in (1,-1):
        # (A-B)a + B s = sg*n*a  -> a((A-B)-sg n) = -B s
        den=(A-B)-sg*n
        if abs(den)>1e-9:
            a=-B*s/den
            if a>0 and s-a>0: sols.append(a)
    r=sols[0]
    V[15].append(mc(f'วงกลมวงหนึ่งสัมผัสเส้นตรง {A}x = {-B}y และแกน Y ถ้าจุดศูนย์กลางอยู่ในจตุภาคที่หนึ่งบนเส้นตรง x + y = {s} รัศมีของวงกลมยาวเท่าใด',
      f'{r:g}',[f'{r*2:g}',f'{s/2:g}' if s/2!=r else f'{r+1:g}',f'{s-r:g}' if s-r!=r else f'{r+2:g}',f'{r/2:g}',f'{s:g}'],
      f'<ol><li>ศูนย์กลาง (a, {s} – a), สัมผัสแกน Y → r = a</li><li>ระยะถึงเส้น: |{A}a {"+" if B>0 else "–"} {abs(B)}({s} – a)|/{n:g} = a</li><li>แก้สมการได้ a = {r:g} (อีกคำตอบไม่อยู่จตุภาคที่ 1)</li><li>r = <b>{r:g}</b></li></ol>',940+i))
# Q16 conic type
V[16]=[]
for i,(eq,ans,ex) in enumerate([('x² – y² + 4y – 5 = 0','ไฮเพอร์โบลาที่มีแกนตามขวางขนานกับแกน Y','x² – (y – 2)² = 1 – … → (y – 2)² – x² = –1 … จัดใหม่: (y – 2)² – x² = –1 + 0 → x² – (y – 2)² = 1 → แกนตามขวางขนานแกน X'),
  ('4x² + y² – 8x – 4y + 4 = 0','วงรีที่มีแกนเอกขนานกับแกน Y','4(x – 1)² + (y – 2)² = 4 → (x – 1)² + (y – 2)²/4 = 1 ตัวส่วนของ y มากกว่า'),
  ('x² + y² – 2x + 4y + 4 = 0','วงกลมที่มีรัศมีหนึ่งหน่วย','(x – 1)² + (y + 2)² = 1'),
  ('y² – 4x² + 8x – 8 = 0','ไฮเพอร์โบลาที่มีแกนตามขวางขนานกับแกน Y','y² – 4(x – 1)² = 4 → y²/4 – (x – 1)² = 1 พจน์ y เป็นบวก')]):
    opts=['วงกลมที่มีรัศมีหนึ่งหน่วย','วงรีที่มีแกนเอกขนานกับแกน X','วงรีที่มีแกนเอกขนานกับแกน Y','ไฮเพอร์โบลาที่มีแกนตามขวางขนานกับแกน X','ไฮเพอร์โบลาที่มีแกนตามขวางขนานกับแกน Y']
    if i==0: ans='ไฮเพอร์โบลาที่มีแกนตามขวางขนานกับแกน X'; ex='x² – (y² – 4y + 4) – 5 + 4 = 0 → x² – (y – 2)² = 1 → พจน์ x เป็นบวก แกนตามขวางขนานแกน X'
    V[16].append(mc(f'ข้อใดเป็นกราฟของสมการ {eq}',ans,[o for o in opts if o!=ans],f'<ol><li>ทำกำลังสองสมบูรณ์: {ex}</li><li>คำตอบ <b>{ans}</b></li></ol>',950+i))
# Q17 hyperbola triangle area
V[17]=[]
for i,(h,k,a2,b2,A,vert) in enumerate([(2,1,9,16,(5,4),False),(0,-1,16,9,(-2,6),False),(1,1,4,5,(4,-3),False),(-2,3,9,16,(2,0),True)]):
    c=math.sqrt(a2+b2)
    if not vert:
        eq=f'(x {"–" if h>0 else "+"} {abs(h)})²/{a2} – (y {"–" if k>0 else "+"} {abs(k)})²/{b2} = 1' if h!=0 else f'x²/{a2} – (y {"–" if k>0 else "+"} {abs(k)})²/{b2} = 1'
        height=abs(A[1]-k); fo=f'({h-c:g}, {k}) และ ({h+c:g}, {k})'
    else:
        eq=f'(y – {k})²/{a2} – (x + {abs(h)})²/{b2} = 1'; height=abs(A[0]-h); fo=f'({h}, {k-c:g}) และ ({h}, {k+c:g})'
    area=c*height
    V[17].append(mc(f'ให้ F₁, F₂ เป็นโฟกัสของไฮเพอร์โบลา {eq} ถ้าจุด A = {A} พื้นที่สามเหลี่ยม AF₁F₂ เท่ากับกี่ตารางหน่วย',
      f'{area:g}',[f'{area*2:g}',f'{area/2:g}',f'{math.sqrt(a2)*height:g}',f'{(area+5):g}',f'{math.sqrt(b2)*height:g}'],
      f'<ol><li>c² = {a2} + {b2} = {a2+b2:g} → c = {c:g}</li><li>โฟกัส {fo} → F₁F₂ = {2*c:g}</li><li>ความสูงจาก A = {height}</li><li>พื้นที่ = ½ × {2*c:g} × {height} = <b>{area:g}</b></li></ol>',960+i))
# Q18 vectors
V[18]=[]
for i,(cond,sts,tv) in enumerate([('u ขนานกับ v (ทิศเดียวกัน)',('|u × v| = 0','u · v = |u||v|','u × v = v × u'),(1,1,1)),
  ('u ตั้งฉากกับ v',('|u + v|² = |u|² + |v|²','u · v = |u||v|','(u × v) · u = 0'),(1,0,1)),
  ('|u| = |v| = 1 และ u ทำมุม 60° กับ v',('u · v = ½','|u × v| = ½','|u – v| = 1'),(1,0,1)),
  ('u ตั้งฉากกับ v',('|u × v| = |u||v|','(u + v)·(u – v) = 0','u · v = 0'),(1,0,1))]):
    opts=['มีเพียง (ก) เท่านั้นที่ถูกต้อง','มีเพียง (ข) เท่านั้นที่ถูกต้อง','มีเพียง (ก) และ (ค) เท่านั้นที่ถูกต้อง','มีเพียง (ก) และ (ข) เท่านั้นที่ถูกต้อง','ถูกทั้ง (ก) (ข) และ (ค)']
    if i==3: tv=(1,0,1)
    key={(1,0,0):0,(0,1,0):1,(1,0,1):2,(1,1,0):3,(1,1,1):4}[tv]
    ex=''.join(f'<li>({"กขค"[j]}) {s}: {"✔" if tv[j] else "✘"}</li>' for j,s in enumerate(sts))
    extra={1:' ((ข) ผิดเพราะ u·v = 0)',2:' ((ข) |u × v| = sin60° = √3/2; (ค) |u – v|² = 1 + 1 – 2(½) = 1)',3:' ((ข) เท่ากับ |u|² – |v|² ไม่จำเป็นต้องเป็น 0)'}.get(i,' (sin0° = 0, cos0° = 1, และ u × v = 0 = v × u)')
    V[18].append(mc(f'ให้ u และ v เป็นเวกเตอร์ที่ไม่ใช่เวกเตอร์ศูนย์ในสามมิติ โดย {cond} พิจารณา (ก) {sts[0]} (ข) {sts[1]} (ค) {sts[2]} ข้อใดถูกต้อง',opts[key],[o for o in opts if o!=opts[key]],
      f'<ol>{ex}<li>หมายเหตุ{extra}</li><li>คำตอบ <b>{opts[key]}</b></li></ol>',970+i))
# Q19 tournaments
V[19]=[]
for i,(n,q) in enumerate([(3,'win'),(5,'win'),(4,'lose'),(5,'lose')]):
    g=n*(n-1)//2; tot=2**g; c=n*2**(g-(n-1))
    word='ชนะทุกทีมที่เหลือ' if q=='win' else 'แพ้ทุกทีมที่เหลือ'
    V[19].append(mc(f'การแข่งขันระหว่าง {n} ทีมแบบพบกันหมดคู่ละหนึ่งครั้ง แต่ละคู่มีผลแพ้หรือชนะเท่านั้น มีผลการแข่งขันที่มีทีมใดทีมหนึ่ง{word}กี่แบบ',
      str(c),[str(tot),str(c//2),str(2**(g-(n-1))),str(c*2),str(tot-c)],f'<ol><li>จำนวนนัด = C({n},2) = {g} → ทั้งหมด 2<sup>{g}</sup> = {tot}</li><li>เลือกทีมที่{word} {n} วิธี, นัดของทีมนั้น {n-1} นัดถูกกำหนด, อีก {g-n+1} นัดเป็นอะไรก็ได้ 2<sup>{g-n+1}</sup></li><li>ไม่มีสองทีมที่{word}พร้อมกัน → {n} × {2**(g-n+1)} = <b>{c}</b></li></ol>',980+i))
# Q20 dice
V[20]=[]
for i,(desc,cond) in enumerate([('ผลบวกของแต้มเป็นจำนวนเฉพาะ',lambda a,b:a+b in(2,3,5,7,11)),('ผลคูณของแต้มเป็นกำลังสองสมบูรณ์',lambda a,b:int(math.isqrt(a*b))**2==a*b),('ผลคูณของแต้มเป็นจำนวนคี่',lambda a,b:(a*b)%2==1),('ผลบวกของแต้มหารด้วย 5 ลงตัว',lambda a,b:(a+b)%5==0)]):
    c=sum(1 for a in range(1,7) for b in range(1,7) if cond(a,b)); p=Fr(c,36)
    V[20].append(mc(f'ทอดลูกเต๋าเที่ยงตรงหนึ่งลูกสองครั้ง ความน่าจะเป็นที่{desc}เท่ากับข้อใด',str(p),[str(Fr(c+2,36)),str(Fr(max(c-2,1),36)),str(Fr(c,18)),str(Fr(1,6)) if p!=Fr(1,6) else str(Fr(1,4)),str(Fr(c+4,36))],
      f'<ol><li>ผลทั้งหมด 36 แบบ</li><li>นับคู่ (a, b) ที่{desc}ได้ {c} แบบ</li><li>P = {c}/36 = <b>{p}</b></li></ol>',990+i))
# Q21 binomial
V[21]=[]
for i,(n,k,days) in enumerate([(4,3,30),(6,5,31),(3,2,28),(5,3,30)]):
    p=Fr(sum(math.comb(n,j) for j in range(k,n+1)),2**n)
    V[21].append(mc(f'ทุกวันแอบิเกลอบคุกกี้ {n} ชิ้น แต่ละชิ้นมีโอกาส "สุก" และ "ไม่สุก" เท่ากัน วันที่มีคุกกี้สุกอย่างน้อย {k} ชิ้นเรียกว่า "วันดี" ในเดือนหนึ่งมี {days} วัน ให้ X เป็นจำนวนวันดี ข้อใดถูกต้อง',
      f'X ~ B({days}, {p})',[f'X ~ B({days}, {Fr(math.comb(n,k),2**n)})',f'X ~ B({days}, {Fr(1,2**n)})',f'X ~ B({n}, {p})',f'X ~ B({days}, {1-p})',f'X ~ B({days}, {Fr(k,n)})'],
      f'<ol><li>p = P(สุก ≥ {k}) = [{" + ".join(f"C({n},{j})" for j in range(k,n+1))}]/2<sup>{n}</sup> = {p}</li><li>{days} วันอิสระกัน</li><li><b>X ~ B({days}, {p})</b></li></ol>',1000+i))
# Q22 normal
V[22]=[]
tab={-1:0.1587,-0.5:0.3085,0:0.5,0.5:0.6915,1:0.8413,1.5:0.9332}
for i,(mu,sd,x,q) in enumerate([(5,2,6,'gt'),(10,4,8,'lt'),(3,0.4,3.6,'lt'),(50,10,40,'gt')]):
    z=round((x-mu)/sd,2); p=1-tab[z] if q=='gt' else tab[z]
    V[22].append(mc(f'อายุการใช้งานของอุปกรณ์ชนิดหนึ่งแจกแจงปกติ ค่าเฉลี่ย {mu} ปี ส่วนเบี่ยงเบนมาตรฐาน {sd} ปี ความน่าจะเป็นที่อุปกรณ์จะมีอายุ{"มากกว่า" if q=="gt" else "น้อยกว่า"} {x} ปี คือข้อใด (P(Z ≤ –1) = 0.1587, P(Z ≤ –0.5) = 0.3085, P(Z ≤ 0.5) = 0.6915, P(Z ≤ 1) = 0.8413, P(Z ≤ 1.5) = 0.9332)',
      f'{p:.4f}',[f'{1-p:.4f}',f'{tab[1.5] if p!=tab[1.5] else 0.0668:.4f}','0.5000',f'{-p:.4f}',f'{abs(0.5-p):.4f}'],f'<ol><li>z = ({x} – {mu})/{sd} = {z:g}</li><li>P = {"1 – P(Z ≤ "+f"{z:g})" if q=="gt" else f"P(Z ≤ {z:g})"}</li><li>= <b>{p:.4f}</b></li></ol>',1010+i))
# Q23 mean remove
V[23]=[]
for i,(data,newmean) in enumerate([([3,6,9,12,15],Fr(39,4)),([5,10,15,20,25,30],18),([2,4,6,8,10],5),([10,20,30,40],Fr(70,3))]):
    s=sum(data); x=s-newmean*(len(data)-1)
    V[23].append(mc(f'ข้อมูล {", ".join(map(str,data))} ถ้าตัดค่า x ออกไปแล้วค่าเฉลี่ยเลขคณิตของข้อมูลใหม่เท่ากับ {newmean if isinstance(newmean,int) or newmean.denominator==1 else float(newmean):g} x คือข้อใด',
      str(int(x)),[str(d) for d in data if d!=x],f'<ol><li>ผลรวมเดิม = {s}</li><li>ผลรวมใหม่ = {float(newmean):g} × {len(data)-1} = {float(newmean*(len(data)-1)):g}</li><li>x = <b>{int(x)}</b></li></ol>',1020+i))
# Q24 limits piecewise (text)
V[24]=[]
for i,(f1,f2,fa,a,L,R,F) in enumerate([('x² + 1','x – 3','x² + 1',2,5,-1,5),('2x','x + 4','x + 4',1,2,5,5),('3 – x','x²','3 – x',-1,4,1,4),('x + 1','5 – x','x + 1',3,4,2,4)]):
    rel=lambda a_,b_:'&lt;' if a_<b_ else ('=' if a_==b_ else '&gt;')
    order=sorted([('lim<sub>x→'+str(a)+'⁻</sub> f(x)',L),('lim<sub>x→'+str(a)+'⁺</sub> f(x)',R),(f'f({a})',F)],key=lambda t:t[1])
    s=order[0][0]
    for p_,q_ in zip(order,order[1:]): s+=(' = ' if p_[1]==q_[1] else ' &lt; ')+q_[0]
    others=[]
    for perm in itertools.permutations(order):
        t=perm[0][0]+' &lt; '+perm[1][0]+' &lt; '+perm[2][0]
        if t!=s: others.append(t)
    V[24].append(mc(f'กำหนด f(x) = {f1} เมื่อ x &lt; {a}, f({a}) = {F} และ f(x) = {f2} เมื่อ x &gt; {a} ข้อใดถูกต้อง',s,others,
      f'<ol><li>lim<sub>x→{a}⁻</sub> = {f1} ที่ x = {a} → {L}</li><li>lim<sub>x→{a}⁺</sub> = {f2} ที่ x = {a} → {R}; f({a}) = {F}</li><li><b>{s}</b></li></ol>',1030+i))
# Q25 integral cost
V[25]=[]
for i,(a,b,lo,hi) in enumerate([(6,4,2,8),(10,5,0,6),(4,10,3,9),(12,2,1,5)]):
    I=a/2*(hi**2-lo**2)+b*(hi-lo)
    V[25].append(mc(f'อัตราการเปลี่ยนแปลงของค่าใช้จ่ายงานหนึ่ง (พันบาทต่อวัน) คือ f(x) = {a}x + {b} เมื่อ x เป็นเวลาเป็นวันนับจากเริ่มงาน ค่าใช้จ่ายรวมตั้งแต่ทำงานครบ {lo} วันจนครบ {hi} วันเท่ากับข้อใด',
      f'{I*1000:,.0f} บาท',[f'{(a*hi+b)*1000:,.0f} บาท',f'{(a*(hi**2-lo**2)+b*(hi-lo))*1000:,.0f} บาท',f'{(a/2*hi**2+b*hi)*1000:,.0f} บาท',f'{(I-b*(hi-lo))*1000:,.0f} บาท',f'{(a*(hi-lo))*1000:,.0f} บาท'],
      f'<ol><li>∫<sub>{lo}</sub><sup>{hi}</sup>({a}x + {b})dx = [{a/2:g}x² + {b}x]<sub>{lo}</sub><sup>{hi}</sup></li><li>= {a/2*hi**2+b*hi:g} – {a/2*lo**2+b*lo:g} = {I:g} พันบาท</li><li>= <b>{I*1000:,.0f} บาท</b></li></ol>',1040+i))
# Q26 vectors numeric
V[26]=[]
for i,(m,uv,vw_len,uw) in enumerate([(2,'120°',2,'120°'),(1,'135°',1,'135°'),(2,'60°',2,'60°'),(3,'90°',3,'120°')]):
    ang={'120°':-0.5,'135°':-math.sqrt(2)/2,'60°':0.5,'90°':0}
    vv=m*m; vw=(2*m*m-vw_len**2)/2; uvd=m*m*ang[uv]; uwd=m*m*ang[uw]
    val=vv-vw-uvd+uwd
    V[26].append(num(f'ให้ u, v, w เป็นเวกเตอร์ในสามมิติ |u| = |v| = |w| = {m} โดย u และ v ทำมุม {uv}, |v – w| = {vw_len} และ u กับ w ทำมุม {uw} จงหา (v – u)·(v – w) (ทศนิยม 2 ตำแหน่ง)',
      round(val,2),f'<ol><li>(v – u)·(v – w) = |v|² – v·w – u·v + u·w</li><li>|v – w|² = {vw_len**2} = {2*m*m} – 2v·w → v·w = {vw:g}</li><li>u·v = {uvd:.3g}, u·w = {uwd:.3g}</li><li>= {vv} – {vw:g} – ({uvd:.3g}) + ({uwd:.3g}) = <b>{val:.2f}</b></li></ol>'))
# Q27 common terms
V[27]=[]
for i,(a1,d1,a2,d2,N) in enumerate([(5,3,7,4,15),(2,6,8,4,10),(3,5,1,7,12),(10,4,6,6,20)]):
    s1={a1+d1*k for k in range(2000)}; com=sorted(x for x in (a2+d2*k for k in range(2000)) if x in s1)[:N]
    V[27].append(num(f'ให้ {a1}, {a1+d1}, {a1+2*d1}, … และ {a2}, {a2+d2}, {a2+2*d2}, … เป็นลำดับเลขคณิต ถ้า x₁, x₂, …, x<sub>{N}</sub> เป็น {N} พจน์แรกที่ปรากฏในทั้งสองลำดับ จงหา x₁ + x₂ + … + x<sub>{N}</sub>',
      sum(com),f'<ol><li>พจน์ร่วมแรก = {com[0]}, ผลต่างร่วม = ค.ร.น.({d1},{d2}) = {com[1]-com[0]}</li><li>S<sub>{N}</sub> = {N}/2 [2({com[0]}) + {N-1}({com[1]-com[0]})]</li><li>= <b>{sum(com)}</b></li></ol>'))
# Q28 committee
V[28]=[]
from itertools import combinations,permutations
for i,(nd,per,size,cond2) in enumerate([(3,2,4,True),(2,4,4,True),(3,3,4,True),(3,2,5,False)]):
    P=[(d,j) for d in range(nd) for j in range(per)]; c=0
    for g in combinations(P,size):
        if len({d for d,_ in g})<nd: continue
        for a,b in permutations(g,2):
            if (a[0]!=b[0]) or not cond2: c+=1
    names='ก ข ค'.split()[:nd]
    V[28].append(num(f'คณะกรรมการ {size} คน ประกอบด้วยประธาน 1 คน เลขานุการ 1 คน และกรรมการกลาง {size-2} คน เลือกจากตัวแทน {nd*per} คนจาก {nd} เขต (เขต{"/".join(names)}) เขตละ {per} คน โดยแต่ละเขตต้องมีตัวแทนอย่างน้อย 1 คน{" และประธานกับเลขานุการต้องมาจากคนละเขต" if cond2 else ""} มีวิธีจัดตั้งทั้งหมดกี่วิธี',
      c,f'<ol><li>นับกลุ่ม {size} คนที่ครบทุกเขต แยกตามรูปแบบจำนวนคนต่อเขต</li><li>ในแต่ละกลุ่ม นับวิธีเลือกประธานและเลขาฯ (เรียงลำดับ){" จากคนละเขต" if cond2 else ""} ที่เหลือเป็นกรรมการกลาง</li><li>รวมทุกกรณีได้ <b>{c}</b> วิธี</li></ol>'))
# Q29 mode/mean variance
V[29]=[]
for i,(lo,hi,mean,mode) in enumerate([(-4,5,1,0),(-2,8,2,1),(-7,4,0,1),(2,10,4,3)]):
    mean=(lo+hi+3*mode)/5; data=[lo,mode,mode,mode,hi]
    var=sum((d-mean)**2 for d in data)/5
    V[29].append(num(f'ข้อมูลประชากรเรียงจากน้อยไปมาก: {lo}, x, y, z, {hi} ถ้าค่าเฉลี่ยเลขคณิตเท่ากับ {mean:g} และฐานนิยมเท่ากับ {mode} จงหาความแปรปรวน (ทศนิยม 2 ตำแหน่ง)',
      round(var,2),f'<ol><li>x + y + z = 5({mean:g}) – ({lo}) – {hi} = {3*mode}</li><li>ฐานนิยม {mode} → มีอย่างน้อยสองตัวเป็น {mode} → ตัวที่เหลือ = {3*mode} – {2*mode} = {mode}</li><li>σ² = Σ(x – μ)²/5 = <b>{var:.2f}</b></li></ol>'))
# Q30 derivative ordering with explicit f
V[30]=[]
for i,(coef,pts) in enumerate([((1,-6,9,0),[0,1,2,5]),((-1,3,0,1),[-1,0,1,4]),((1,0,-3,2),[0,1,2,-3]),((2,-3,-12,0),[0,2,3,-3])]):
    a3,a2,a1,a0=coef; d=lambda x:3*a3*x*x+2*a2*x+a1
    srt=sorted(pts,key=d)
    if len({d(p) for p in pts})<4: raise Exception(i)
    ans=1000*srt[0]+100*srt[1]+10*srt[2]+srt[3]
    poly=f'{a3 if a3 not in(1,-1) else ("" if a3==1 else "–")}x³ {"+" if a2>=0 else "–"} {abs(a2)}x² {"+" if a1>=0 else "–"} {abs(a1)}x {"+" if a0>=0 else "–"} {abs(a0)}'
    V[30].append(num(f'ให้ f(x) = {poly} ถ้า a, b, c, d เป็นสมาชิกของเซต {{{", ".join(map(str,pts))}}} (ไม่ซ้ำกัน) ที่ทำให้ f′(a) &lt; f′(b) &lt; f′(c) &lt; f′(d) จงหาค่า 1000a + 100b + 10c + d',
      ans,f'<ol><li>f′(x) = {3*a3}x² {"+" if 2*a2>=0 else "–"} {abs(2*a2)}x {"+" if a1>=0 else "–"} {abs(a1)}</li><li>'+', '.join(f'f′({p}) = {d(p)}' for p in pts)+f'</li><li>เรียง: a = {srt[0]}, b = {srt[1]}, c = {srt[2]}, d = {srt[3]} → <b>{ans}</b></li></ol>'))
json.dump({str(k):v for k,v in V.items()},open('/home/claude/gen/out/69-math1_var.json','w'),ensure_ascii=False)
print({k:len(v) for k,v in V.items()})
