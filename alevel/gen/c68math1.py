import sys,json,math,itertools;sys.path.insert(0,'/home/claude/gen')
from common import *
from fractions import Fraction as Fr
V={}
# Q1 power sets
V[1]=[]
for i,(A,desc,ans,ex) in enumerate([("{∅, 1}","1 เป็นจำนวน",18,"เหมือนต้นฉบับ: ∅ และ {∅} อยู่ทั้งสองเซต → 16 + 4 – 2"),
  ("{1, 2}","",20,"ไม่มีสมาชิกของ P(A) ที่เป็นสับเซตของ P(A) ยกเว้น ∅ → 16 + 4 – 1 = 19"),
  ("{∅}","",4,"P(A) = {∅, {∅}} (2 ตัว), P(P(A)) มี 4 ตัว ซึ่งรวม ∅ และ {∅} อยู่แล้ว → 4"),
  ("{∅, {∅}}","",16,"P(A) = {∅, {∅}, {{∅}}, A} ทุกตัวเป็นสับเซตของ P(A) → 16")]):
    pass
V[1]=[
 mc('ให้ A = {1, 2} เซต P(P(A)) ∪ P(A) มีสมาชิกกี่ตัว','19',['20','16','18','8','12'],'<ol><li>P(A) = {∅, {1}, {2}, A} มี 4 ตัว → P(P(A)) มี 16 ตัว</li><li>สมาชิกของ P(A) ที่เป็นสับเซตของ P(A) ด้วย: มีเพียง ∅ (เพราะ 1, 2 ∉ P(A))</li><li>16 + 4 – 1 = <b>19</b></li></ol>',1100),
 mc('ให้ A = {∅} เซต P(P(A)) ∪ P(A) มีสมาชิกกี่ตัว','4',['6','5','3','2','8'],'<ol><li>P(A) = {∅, {∅}} → P(P(A)) = {∅, {∅}, {{∅}}, {∅, {∅}}} มี 4 ตัว</li><li>∅ และ {∅} อยู่ใน P(P(A)) อยู่แล้ว</li><li>รวม <b>4</b></li></ol>',1101),
 mc('ให้ A = {∅, 1, 2} เซต P(A) ∪ P(P(A)) มีสมาชิกกี่ตัว','262',['264','256','263','8','260'],'<ol><li>P(A) มี 8 ตัว → P(P(A)) มี 2⁸ = 256 ตัว</li><li>สมาชิกของ P(A) ที่เป็นสับเซตของ P(A): ต้องมีสมาชิกเป็นสมาชิกของ P(A) คือ ∅ และ {∅} เท่านั้น</li><li>256 + 8 – 2 = <b>262</b></li></ol>',1102),
 mc('ให้ A = {√3, ∅} เซต P(A) – P(P(A)) มีสมาชิกกี่ตัว','2',['4','0','1','3','14'],'<ol><li>P(A) = {∅, {∅}, {√3}, A}</li><li>ที่อยู่ใน P(P(A)) ด้วย: ∅, {∅}</li><li>เหลือ {√3}, A → <b>2</b></li></ol>',1103)]
# Q2 contingency
def tt(f): return {bool(f(p,q,r)) for p,q,r in itertools.product([0,1],repeat=3)}
cands=[('(p ∧ ~p) ∨ (q → q)',lambda p,q,r:1),('(p → q) ∧ (p ∧ ~q)',lambda p,q,r:0),('(p ∨ q) → r',lambda p,q,r:(not(p or q)) or r),('~(p ∨ ~p)',lambda p,q,r:0),('(q ∧ r) ∧ ~q',lambda p,q,r:0),
 ('(p ↔ q) ∨ (p ↔ ~q)',lambda p,q,r:1),('(p ∧ q) → r',lambda p,q,r:(not(p and q)) or r),('p → (q → p)',lambda p,q,r:1),('(r → ~r) ∧ r',lambda p,q,r:0),('(p ∨ r) ∧ ~(p ∨ r)',lambda p,q,r:0),('(q ∨ ~r) ∧ p',lambda p,q,r:(q or not r) and p),('~p ∨ p',lambda p,q,r:1)]
groups=[[0,1,2,3,4],[5,6,7,8,9],[0,4,10,5,9],[11,3,1,7,6]]
V[2]=[]
for i,g in enumerate(groups):
    opts=[cands[j] for j in g]; cont=[o for o in opts if len(tt(o[1]))==2]; assert len(cont)==1
    V[2].append(mc('ให้ p, q, r เป็นประพจน์ ประพจน์ใดมีค่าความจริงเป็นจริงในบางกรณี และเป็นเท็จในบางกรณี',cont[0][0],[o[0] for o in opts if o is not cont[0]],
      f'<ol><li>ตัวเลือกอื่นเป็นสัจนิรันดร์ (จริงเสมอ) หรือข้อขัดแย้ง (เท็จเสมอ)</li><li>{cont[0][0]} มีทั้งกรณีจริงและเท็จ (ลองแทนค่าในตารางค่าความจริง)</li><li>คำตอบ <b>{cont[0][0]}</b></li></ol>',1110+i))
# Q3 remainder theorem
V[3]=[]
for i,(c,pv,qv,opts) in enumerate([(2,2,-1,['p(x) + 2q(x)','p(x)q(x) + 1','xp(x) + q(x)','p(x) – q(x)','p(x)q(x) – x']),(1,3,-3,['p(x) + q(x)','p(x)q(x) – x³','xp(x) – q(x)','p(x) – q(x)','xq(x) – p(x)']),(-2,4,2,['p(x) – 2q(x)','p(x)q(x) – x³','xp(x) + q(x)','p(x) + q(x) + x','xq(x) – p(x)']),(3,1,1,['p(x) – q(x)','p(x) + q(x) + 2','xp(x) + 3q(x)','p(x)q(x) – x','p(x) + x'])]):
    def ev(e,x=c,p=pv,q=qv):
        return eval(e.replace('p(x)','(P)').replace('q(x)','(Q)').replace('x³','x**3').replace('xp','x*p').replace('xq','x*q').replace('2q','2*q').replace('3q','3*q').replace('(P)','P').replace('(Q)','Q').replace('PQ','P*Q').replace('x*p(x)','x*P').replace('x*q(x)','x*Q'),{'x':x,'P':p,'Q':q,'p':None,'q':None})
    vals={}
    for o in opts:
        e=o.replace('xp(x)','x*P').replace('xq(x)','x*Q').replace('p(x)q(x)','P*Q').replace('2q(x)','2*Q').replace('3q(x)','3*Q').replace('p(x)','P').replace('q(x)','Q').replace('x³','x**3').replace('–','-')
        vals[o]=eval(e,{'x':c,'P':pv,'Q':qv})
    zero=[o for o in opts if vals[o]==0]; assert len(zero)==1,(i,vals)
    sgn=f'x – {c}' if c>0 else f'x + {-c}'
    V[3].append(mc(f'ให้ p(x), q(x) เป็นพหุนามที่ p({c}) = {pv} และ q({c}) = {qv} พหุนามในข้อใดหารด้วย {sgn} ลงตัว',zero[0],[o for o in opts if o!=zero[0]],
      '<ol><li>ทฤษฎีบทเศษเหลือ: หารด้วย '+sgn+f' ลงตัว ⇔ ค่าที่ x = {c} เป็น 0</li><li>'+'; '.join(f'{o} → {vals[o]}' for o in opts)+f'</li><li>คำตอบ <b>{zero[0]}</b></li></ol>',1120+i))
# Q4 revenue vertex
V[4]=[]
for i,(p0,n0,dn) in enumerate([(100,12000,100),(50,8000,100),(200,30000,100),(80,10000,50)]):
    a=n0+dn*p0; vx=a/(2*dn)
    V[4].append(mc(f'บริการสมาชิกรายเดือนคิดค่าบริการ {p0} บาทต่อคน มีสมาชิก {n0:,} คน ทุก 1 บาทที่ขึ้นราคา สมาชิกลด {dn} คน (สัมพันธ์เชิงเส้น) ให้ f(x) เป็นรายได้ต่อเดือนเมื่อคิด x บาทต่อคน กราฟของ f มีลักษณะอย่างไร',
      f'พาราโบลาคว่ำ จุดยอดที่ x = {vx:g}',[f'พาราโบลาหงาย จุดยอดที่ x = {vx:g}',f'พาราโบลาคว่ำ จุดยอดที่ x = {p0}',f'พาราโบลาหงาย จุดยอดที่ x = 0','เส้นตรงที่มีความชันเป็นบวก',f'พาราโบลาคว่ำ จุดยอดที่ x = {vx*2:g}'],
      f'<ol><li>สมาชิก = {n0} – {dn}(x – {p0}) = {a} – {dn}x</li><li>f(x) = x({a} – {dn}x) = –{dn}x² + {a}x → คว่ำ</li><li>จุดยอด x = {a}/{2*dn} = <b>{vx:g}</b></li></ol>',1130+i))
# Q5 exponent
V[5]=[
 mc('ให้ x &gt; 0 สอดคล้องกับ e<sup>x²</sup> = e<sup>e</sup> ค่าของ ln(ln x) ตรงกับข้อใด','ln(1/2)',['0','1','–1','½','e'],'<ol><li>x² = e → x = e<sup>1/2</sup></li><li>ln x = ½</li><li>ln(ln x) = <b>ln(1/2)</b> = –ln2</li></ol>',1140),
 mc('ให้ x &gt; 0 สอดคล้องกับ 2<sup>x³</sup> = 2<sup>8</sup> ค่าของ log₂(log₂x) ตรงกับข้อใด','0',['1','–1','2','3','8'],'<ol><li>x³ = 8 → x = 2</li><li>log₂x = 1</li><li>log₂1 = <b>0</b></li></ol>',1141),
 mc('ให้ x &gt; 1 สอดคล้องกับ e<sup>(ln x)²</sup> = e⁴ ค่าของ ln(ln x) ตรงกับข้อใด','ln 2',['2','4','ln 4','0','e²'],'<ol><li>(ln x)² = 4 → ln x = 2 (x &gt; 1)</li><li>ln(ln x) = <b>ln 2</b></li></ol>',1142),
 mc('ให้ x &gt; 0 สอดคล้องกับ 3<sup>x³</sup> = 3<sup>3</sup> ค่าของ log₃(log₃x) ตรงกับข้อใด','–1',['0','1','3','1/3','–3'],'<ol><li>x³ = 3 → x = 3<sup>1/3</sup></li><li>log₃x = 1/3</li><li>log₃(1/3) = <b>–1</b></li></ol>',1143)]
# Q6 composite domain
V[6]=[]
for i,(c,b,k,ans) in enumerate([(3,2,10,'[–1, 10)'),(1,3,6,'[–2, 6)'),(2,5,9,'[4, 9)'),(4,2,7,'[–9, 7)')]):
    lo=k-b**c
    ans=f'[{lo}, {k})'.replace('-','–')
    V[6].append(mc(f'ให้ f(x) = √({c} – x) และ g(x) = log<sub>{b}</sub>({k} – x) โดเมนของ f∘g ตรงกับข้อใด',ans,[f'(–∞, {k})'.replace('-','–'),f'(–∞, {c}]',f'[{lo}, ∞)'.replace('-','–'),f'({lo}, {c}]'.replace('-','–'),f'[{k-b*c}, {k})'.replace('-','–')],
      f'<ol><li>g: {k} – x &gt; 0 → x &lt; {k}</li><li>f(g(x)): {c} – log<sub>{b}</sub>({k} – x) ≥ 0 → {k} – x ≤ {b}<sup>{c}</sup> = {b**c} → x ≥ {lo}</li><li>โดเมน <b>{ans}</b></li></ol>',1150+i))
# Q7 trig
V[7]=[
 mc('ค่าของ cot(π/8) – tan(π/8) ตรงกับข้อใด','2',['1','√2','2√2','4','½'],'<ol><li>cotθ – tanθ = 2cot2θ</li><li>2cot(π/4) = 2(1)</li><li>= <b>2</b></li></ol>',1160),
 mc('ค่าของ cot(π/6) – tan(π/6) ตรงกับข้อใด','2√3/3',['√3','2√3','√3/3','1','3'],'<ol><li>cotθ – tanθ = 2cot2θ</li><li>2cot(π/3) = 2/√3</li><li>= <b>2√3/3</b></li></ol>',1161),
 mc('ค่าของ cot(π/12) + tan(π/12) ตรงกับข้อใด','4',['2','2√3','4√3','√3','8'],'<ol><li>cotθ + tanθ = 1/(sinθcosθ) = 2/sin2θ</li><li>2/sin(π/6) = 2/(½)</li><li>= <b>4</b></li></ol>',1162),
 mc('ค่าของ cot(5π/12) – tan(5π/12) ตรงกับข้อใด','–2√3',['2√3','√3','–√3','–4','4'],'<ol><li>cotθ – tanθ = 2cot2θ</li><li>2cot(5π/6) = 2(–√3)</li><li>= <b>–2√3</b></li></ol>',1163)]
# Q8 row ops
V[8]=[]
import numpy as np
for i,(M,rhs,m21,m31) in enumerate([([[1,2,-1],[3,5,1],[2,4,1]],[3,7,9],3,2),([[1,-1,2],[2,-1,1],[-1,1,1]],[4,5,2],2,-1),([[1,3,1],[-2,-5,0],[1,3,2]],[2,1,6],-2,1),([[1,1,1],[4,5,2],[3,3,4]],[6,9,10],4,3)]):
    r1=rhs[0]; b=rhs[1]-m21*r1; c=rhs[2]-m31*r1
    R2=[M[1][j]-m21*M[0][j] for j in range(3)]; R3=[M[2][j]-m31*M[0][j] for j in range(3)]
    assert R3[1]==0 and R2[0]==0
    s=r1+b+c
    show=lambda R,v:'[ '+'  '.join(map(str,R))+f' | {v} ]'
    V[8].append(mc(f'เมทริกซ์แต่งเติมของระบบสมการคือ<br>{show(M[0],rhs[0])}<br>{show(M[1],rhs[1])}<br>{show(M[2],rhs[2])}<br>ใช้การดำเนินการตามแถวแปลงเป็น<br>{show(M[0],"a")}<br>{show(R2,"b")}<br>{show(R3,"c")}<br>a + b + c มีค่าเท่าใด',
      str(s),[str(s+d) for d in (-10,-5,5,10,2)],f'<ol><li>R₂ – ({m21})R₁ → b = {rhs[1]} – ({m21})({r1}) = {b}</li><li>R₃ – ({m31})R₁ → c = {rhs[2]} – ({m31})({r1}) = {c}</li><li>a = {r1} → a + b + c = <b>{s}</b></li></ol>',1170+i))
# Q9 det properties
V[9]=[]
opts9=['ข้อความ ก. ถูกเพียงข้อเดียว','ข้อความ ข. ถูกเพียงข้อเดียว','ข้อความ ค. ถูกเพียงข้อเดียว','ข้อความ ก. และ ข. ถูกเพียงสองข้อ','ข้อความทั้งสามถูกต้อง']
for i,(Bd,Cd,sts,tv,ex) in enumerate([('[c; b; a] (สลับแถว 1 กับ 3)','[a; b; c + 2a]',('det(B) = –det(A)','det(C) = det(A)','det(B + C) = 0'),(1,1,0),'ก: สลับแถวเปลี่ยนเครื่องหมาย ✔; ข: บวกพหุคูณของแถวอื่นไม่เปลี่ยน det ✔; ค: B + C = [a + c; 2b; 2c + 2a] แถว 3 = 2 × แถว 1 → det = 0 ✔'),
  ('[3a; b; c]','[a; b – a; c]',('det(B) = 3det(A)','det(C) = det(A)','det(2A) = 2det(A)'),(1,1,0),'ก ✔ (คูณแถวด้วย 3); ข ✔; ค: det(2A) = 2³det(A) ✘'),
  ('[b; a; c]','[a; b; –c]',('det(B) = det(A)','det(C) = –det(A)','det(B) = det(C)'),(0,1,1),'ก ✘ (สลับแถว → –det A); ข ✔; ค ✔ (ทั้งคู่ = –det A)'),
  ('[a; b; 2c]','[2a; 2b; 2c]',('det(B) = 2det(A)','det(C) = 4det(B)','det(C) = 6det(A)'),(1,1,0),'ก ✔; ข: det C = 8det A = 4det B ✔; ค ✘ (8det A)')]):
    if i==0: tv=(1,1,1)
    key={(1,0,0):0,(0,1,0):1,(0,0,1):2,(1,1,0):3,(1,1,1):4}.get(tv)
    if key is None: opts=opts9[:4]+['ข้อความ ข. และ ค. ถูกเพียงสองข้อ']; key=4
    else: opts=opts9
    V[9].append(mc(f'ให้ A มีแถว a, b, c (เมทริกซ์ 3×3) B = {Bd} และ C = {Cd} (เขียนเป็นแถว) พิจารณา ก. {sts[0]} ข. {sts[1]} ค. {sts[2]} ข้อใดถูกต้องเสมอ',opts[key],[o for o in opts if o!=opts[key]],f'<ol><li>{ex}</li><li>คำตอบ <b>{opts[key]}</b></li></ol>',1180+i))
# Q10 recurrence
V[10]=[]
for i,(k,n,an) in enumerate([(3,20,300),(2,25,160),(4,16,40),(5,11,30)]):
    a1=Fr(an)-Fr((n-1)*n,2*k)
    V[10].append(mc(f'ให้ a<sub>n+1</sub> = a<sub>n</sub> + n/{k} ทุกจำนวนนับ n ถ้า a<sub>{n}</sub> = {an} แล้ว a₁ มีค่าเท่าใด',str(a1),[str(a1+d) for d in (Fr(n,k),-Fr(n,k),Fr((n-1),k),3)],
      f'<ol><li>a<sub>{n}</sub> = a₁ + (1 + 2 + … + {n-1})/{k} = a₁ + {Fr((n-1)*n,2*k)}</li><li>{an} = a₁ + {Fr((n-1)*n,2*k)}</li><li>a₁ = <b>{a1}</b></li></ol>',1190+i))
# Q11 inequality chain
V[11]=[]
for i,(B,C) in enumerate([(6,4),(8,9),(4,1),(10,16)]):
    import math
    d=math.sqrt(B*B/4-C); lo=B/2-d; hi=B/2+d
    ints=[x for x in range(-50,50) if x*x-B*x+C<0]; a=min(ints); b=max(ints)
    pos=a+b; neg=a-b
    # |x-a|>=b -> x>=a+b or x<=a-b; smallest positive >= max(1,a+b), largest negative <= min(-1,a-b)
    sp=max(1,a+b); ln=min(-1,a-b); dist=sp-ln
    V[11].append(mc(f'พิจารณาอสมการ x² – {B}x + {C} &lt; 0 ให้ a เป็นจำนวนเต็มน้อยสุด และ b เป็นจำนวนเต็มมากสุดที่สอดคล้อง ระยะห่างที่น้อยที่สุดระหว่างจำนวนเต็มบวกและจำนวนเต็มลบที่เป็นคำตอบของ |x – a| ≥ b เท่ากับเท่าใด',
      str(dist),[str(dist+d) for d in (-2,2,4,6)],f'<ol><li>ราก {lo:.2f} และ {hi:.2f} → a = {a}, b = {b}</li><li>|x – {a}| ≥ {b} → x ≥ {a+b} หรือ x ≤ {a-b}</li><li>บวกน้อยสุด {sp}, ลบมากสุด {ln} → ระยะ <b>{dist}</b></li></ol>',1200+i))
# Q12 savings
V[12]=[]
for i,(r,L,target_mult) in enumerate([(2,35.0,2),(1,69.6,2),(5,22.5,3),(3,37.2,3)]):
    # two deposits D at start year1 and 2; need D*(1+r)^{n-1}(2+r/100) > target = mult*D*(2+r/100)
    n=math.floor(L)+1+1
    g=1+r/100; tgt=1000*target_mult*(1+g)
    V[12].append(mc(f'ฝากเงิน 1,000 บาทต้นปีที่ 1 และฝากเพิ่ม 1,000 บาทต้นปีที่ 2 ได้ดอกเบี้ยร้อยละ {r} ต่อปี ทบต้นทุกปี ต้องการให้เงินในบัญชีมากกว่า {tgt:,.0f} บาท ต้องฝากไว้อย่างน้อยกี่ปีนับจากฝากครั้งแรก (log<sub>{g:g}</sub>{target_mult} ≈ {L})',
      f'{n} ปี',[f'{n+d} ปี' for d in (-3,-2,-1,1)],f'<ol><li>ครบ n ปี: 1000({g:g})ⁿ + 1000({g:g})ⁿ⁻¹ = 1000({g:g})ⁿ⁻¹({1+g:g})</li><li>&gt; {tgt:,.0f} → ({g:g})ⁿ⁻¹ &gt; {target_mult} → n – 1 &gt; {L}</li><li>n – 1 ≥ {math.floor(L)+1} → n = <b>{n} ปี</b></li></ol>',1210+i))
# Q13 altitude
V[13]=[]
for i,(A,B,C) in enumerate([((4,5),(0,0),(-2,-3)),((1,1),(6,2),(4,7)),((0,6),(2,1),(8,-2)),((-3,2),(2,3),(5,-2))]):
    vx,vy=C[0]-A[0],C[1]-A[1]; L=math.hypot(vx,vy); h=abs(vx*(B[1]-A[1])-vy*(B[0]-A[0]))/L
    V[13].append(mc(f'รูปสามเหลี่ยม ABC มี A{A}, B{B}, C{C} ส่วนสูงจากจุด B ไปยังฐาน AC ยาวกี่หน่วย (ทศนิยม 2 ตำแหน่ง)',f'{h:.2f}',[f'{h/2:.2f}',f'{h*2:.2f}',f'{L:.2f}',f'{h+1:.2f}',f'{h*L/2:.2f}'],
      f'<ol><li>|AC| = {L:.3g}</li><li>พื้นที่ = ½|(C – A) × (B – A)| = {h*L/2:.3g}</li><li>h = 2 × พื้นที่/|AC| = <b>{h:.2f}</b></li></ol>',1220+i))
# Q14 ellipse
V[14]=[]
for i,(c2,R) in enumerate([(6,9),(8,13),(16,18),(4,8)]):
    # foci (0,0),(c2,0), R=(R,0)
    a=(R+R-c2)/2; cx=c2/2; c=c2/2; b2=a*a-c*c; y=math.sqrt(b2*(1-cx*cx/(a*a)))
    V[14].append(mc(f'วงรีมีโฟกัส P(0, 0) และ Q({c2}, 0) และจุด R({R}, 0) อยู่บนวงรี วงรีตัดแกน Y ที่ (0, a) และ (0, b) โดย a &gt; b ค่า a – b เท่ากับเท่าใด',f'{2*y:.4g}',[f'{y:.4g}',f'{2*math.sqrt(b2):.4g}',f'{2*a:.4g}',f'{4*y:.4g}',f'{c2:.4g}' if abs(c2-2*y)>0.01 else f'{2*y+2:.4g}'],
      f'<ol><li>2a = {R} + {R-c2} = {2*a:g} → a = {a:g}; ศูนย์กลาง ({cx:g}, 0), c = {c:g} → b² = {b2:g}</li><li>x = 0: {cx*cx:g}/{a*a:g} + y²/{b2:g} = 1 → y = ±{y:.4g}</li><li>a – b = <b>{2*y:.4g}</b></li></ol>',1230+i))
# Q15 vectors sec
V[15]=[]
for i,(p,q,r,s) in enumerate([(1,3,2,1),(2,-1,1,3),(1,2,4,-1),(3,-1,1,2)]):
    # (p u + q v)·(r u + s v) = pr + qs + (ps+qr)cos =0
    cs=Fr(-(p*r+q*s),p*s+q*r)
    if abs(cs)>=1 or cs==0: raise Exception(i)
    sec=1/cs
    def vec(a,b): return f'{a if a!=1 else ""}u {"+" if b>0 else "–"} {abs(b) if abs(b)!=1 else ""}v'
    V[15].append(mc(f'ให้ u, v เป็นเวกเตอร์หนึ่งหน่วย θ เป็นมุมระหว่าง u และ v ถ้า {vec(p,q)} ตั้งฉากกับ {vec(r,s)} แล้ว secθ มีค่าเท่าใด',str(sec),[str(cs),str(-sec),str(sec*2),'หาค่าไม่ได้'],
      f'<ol><li>({vec(p,q)})·({vec(r,s)}) = {p*r} + {q*s} + ({p*s+q*r})cosθ = 0</li><li>cosθ = {cs}</li><li>secθ = <b>{sec}</b></li></ol>',1240+i))
# Q16 3D area
V[16]=[]
for i,(A,B2,k) in enumerate([((1,2,2),('t',-2,6),2),((2,-1,2),('t',3,0),2),((0,3,4),('t',3,-4),2),((1,-2,2),('t',0,-2),2)]):
    OA=math.sqrt(sum(x*x for x in A)); target=(k*OA)**2
    # solve for t>0
    for t in [x/2 for x in range(1,200)]:
        Bv=[t if v=='t' else v for v in B2]
        if abs(sum((Bv[j]-A[j])**2 for j in range(3))-target)<1e-9: break
    else: raise Exception(i)
    cr=np.cross(A,Bv); ar=np.linalg.norm(cr)/2
    Bs=str(tuple('t' if v=='t' else v for v in B2)).replace("'","")
    V[16].append(mc(f'ให้ O เป็นจุดกำเนิด A = {A} และ B = {Bs} โดย t เป็นจำนวนจริงบวก ถ้า |AB| = {k}|OA| รูปสามเหลี่ยม OAB มีพื้นที่กี่ตารางหน่วย (ทศนิยม 2 ตำแหน่ง)',f'{ar:.2f}',[f'{ar*2:.2f}',f'{ar/2:.2f}',f'{ar+1:.2f}',f'{OA*k:.2f}',f'{ar*1.5:.2f}'],
      f'<ol><li>|OA| = {OA:.4g} → |AB|² = {target:g} → t = {t:g}, B = {tuple(Bv)}</li><li>OA × OB = {tuple(int(x) for x in cr)} → ขนาด {np.linalg.norm(cr):.4g}</li><li>พื้นที่ = <b>{ar:.2f}</b></li></ol>',1250+i))
# Q17 passcodes
V[17]=[]
for i,(L,excl,must) in enumerate([(5,[2,5],0),(4,[0,9],1),(6,[3,6,9],5),(5,[1,2,3,4],0)]):
    allowed=10-len(excl); c=math.comb(allowed-1,L-1)*math.factorial(L)
    exs=', '.join(map(str,excl))
    w=[f'{math.comb(allowed,L)*math.factorial(L)}',f'{allowed-1}×{L}! = {(allowed-1)*math.factorial(L)}' ,f'{allowed}<sup>{L}</sup> = {allowed**L}',f'{L}×{allowed-1}<sup>{L-1}</sup> = {L*(allowed-1)**(L-1)}',f'{math.comb(allowed-1,L-1)*math.factorial(L-1)}']
    V[17].append(mc(f'ตั้งรหัสผ่าน {L} หลัก เลขโดดไม่ซ้ำกัน ต้องมีเลข {must} อยู่หนึ่งตัว และไม่มีเลข {exs} มีรหัสที่เป็นไปได้กี่แบบ',str(c),w,
      f'<ol><li>เลขที่ใช้ได้ {allowed} ตัว (รวม {must})</li><li>เลือกอีก {L-1} ตัวจาก {allowed-1} ตัว: C({allowed-1},{L-1}) = {math.comb(allowed-1,L-1)}</li><li>เรียง {L}! → {math.comb(allowed-1,L-1)} × {math.factorial(L)} = <b>{c}</b></li></ol>',1260+i))
# Q18 binomial
V[18]=[]
for i,(r,w,n,k) in enumerate([(2,3,4,2),(1,2,6,4),(3,1,5,1),(2,8,5,3)]):
    t=r+w; p=f'{Fr(r,t)}'; q=f'{Fr(w,t)}'; C=math.comb(n,k)
    a=f'{C}({p})<sup>{k}</sup>({q})<sup>{n-k}</sup>'
    V[18].append(mc(f'สุ่มหยิบลูกบอลจากกล่องที่มีสีแดง {r} ลูก สีขาว {w} ลูก {n} ครั้ง แบบใส่คืน ความน่าจะเป็นที่ได้สีแดง {k} ครั้งเท่ากับข้อใด',a,[f'({p})<sup>{k}</sup>',f'{C}({p})<sup>{k}</sup>',f'({p})<sup>{k}</sup>({q})<sup>{n-k}</sup>',f'{C}({q})<sup>{k}</sup>({p})<sup>{n-k}</sup>'],
      f'<ol><li>ใส่คืน → อิสระ P(แดง) = {p}</li><li>ทวินาม C({n},{k})p<sup>{k}</sup>(1 – p)<sup>{n-k}</sup></li><li>= <b>{a}</b></li></ol>',1270+i))
# Q19 means
V[19]=[]
for i,(n,m,m2,m1) in enumerate([(8,60,55,58),(12,50,48,52),(6,40,35,37),(10,70,68,66)]):
    tot=n*m; s12=tot-(n-2)*m2; x1=tot-(n-1)*m1; x2=s12-x1
    V[19].append(mc(f'ข้อมูล x₁, …, x<sub>{n}</sub> มีค่าเฉลี่ย {m} ถ้าตัด x₁ และ x₂ ออกค่าเฉลี่ยเหลือ {m2} และถ้าตัดเพียง x₁ ค่าเฉลี่ยเหลือ {m1} |x₁ – x₂| เท่ากับเท่าใด',str(abs(x1-x2)),[str(abs(x1-x2)+d) for d in (-4,4,8,12) if abs(x1-x2)+d>=0]+['0'],
      f'<ol><li>ผลรวม = {tot}</li><li>x₁ + x₂ = {tot} – {(n-2)*m2} = {s12}; x₁ = {tot} – {(n-1)*m1} = {x1}</li><li>x₂ = {x2} → |x₁ – x₂| = <b>{abs(x1-x2)}</b></li></ol>',1280+i))
# Q20 codes complement
V[20]=[]
for i,(L,c1,c2) in enumerate([(3,('คู่',lambda d:d%2==0),('น้อยกว่า 5',lambda d:d<5)),(2,('คี่',lambda d:d%2==1),('มากกว่า 6',lambda d:d>6)),(3,('ที่เป็น 0',lambda d:d==0),('ที่เป็น 9',lambda d:d==9)),(4,('คี่',lambda d:d%2==1),('ที่เป็น 0',lambda d:d==0))]):
    good=sum(1 for t in itertools.product(range(10),repeat=L) if any(c1[1](d) for d in t) and any(c2[1](d) for d in t)); p=good/10**L
    V[20].append(mc(f'เลือกรหัส {L} หลัก (เลขโดดซ้ำได้) แบบสุ่ม ความน่าจะเป็นที่รหัสมีเลขโดด{c1[0]}และมีเลขโดด{c2[0]}เท่ากับเท่าใด',f'{p:.4g}',[f'{1-p:.4g}',f'{p/2:.4g}',f'{min(p*1.3,0.99):.4g}',f'{p-0.05:.4g}',f'{p+0.07:.4g}'],
      f'<ol><li>ใช้ส่วนเติมเต็ม: ไม่ได้ = ไม่มีเลข{c1[0]} หรือ ไม่มีเลข{c2[0]}</li><li>นับด้วยหลักการเพิ่มเข้า–ตัดออก ได้รหัสที่ผ่านเงื่อนไข {good} จาก {10**L}</li><li>P = <b>{p:.4g}</b></li></ol>',1290+i))
# Q21
V[21]=[]
for i,(n,p,q) in enumerate([(10,0.1,'ไม่มีคำผิดเลย'),(15,0.3,'ไม่มีคำผิดเลย'),(12,0.05,'ทุกหน้ามีคำผิด'),(8,0.2,'มีคำผิดอย่างน้อย 1 หน้า')]):
    qq=round(1-p,2)
    ans={'ไม่มีคำผิดเลย':f'({qq})<sup>{n}</sup>','ทุกหน้ามีคำผิด':f'({p})<sup>{n}</sup>','มีคำผิดอย่างน้อย 1 หน้า':f'1 – ({qq})<sup>{n}</sup>'}[q]
    pool=[f'({qq})<sup>{n}</sup>',f'({p})<sup>{n}</sup>',f'1 – ({qq})<sup>{n}</sup>',f'{n}({p})<sup>{n}</sup>',f'{n}({qq})<sup>{n}</sup>',f'1 – ({p})<sup>{n}</sup>']
    V[21].append(mc(f'พิมพ์รายงาน {n} หน้า แต่ละหน้ามีโอกาสพิมพ์ผิด {p} อย่างอิสระ ความน่าจะเป็นที่{q}เท่ากับข้อใด',ans,[x for x in pool if x!=ans],
      f'<ol><li>แต่ละหน้าอิสระ P(ไม่ผิด) = {qq}</li><li>{q}</li><li>= <b>{ans}</b></li></ol>',1300+i))
# Q22
V[22]=[]
tab={0.25:0.5987,0.5:0.6915,1.0:0.8413,1.25:0.8944,1.5:0.9332}
for i,(mu,var,x,dirn) in enumerate([(250.5,0.16,250.0,'gt'),(1000,25,1005,'lt'),(330.2,0.64,331.0,'gt'),(500,4,497.5,'lt')]):
    sd=math.sqrt(var); z=round(abs(x-mu)/sd,2); P=tab[z]
    p={'gt':1-P if x>mu else P,'lt':P if x>mu else 1-P}[dirn]
    V[22].append(mc(f'ปริมาตรน้ำในขวดแจกแจงปกติ ค่าเฉลี่ย {mu} mL ความแปรปรวน {var} mL² ความน่าจะเป็นที่ขวดหนึ่งมีปริมาตร{"เกิน" if dirn=="gt" else "น้อยกว่า"} {x} mL คือข้อใด (P(Z &lt; 0.25) = 0.5987, P(Z &lt; 0.5) = 0.6915, P(Z &lt; 1) = 0.8413, P(Z &lt; 1.25) = 0.8944, P(Z &lt; 1.5) = 0.9332)',
      f'{p:.4f}',[f'{1-p:.4f}',f'{tab[0.5]:.4f}' if abs(p-0.6915)>1e-4 and abs(p-0.3085)>1e-4 else '0.1056',f'{1-tab[1.25]:.4f}' if abs(p-0.1056)>1e-4 else '0.0668','0.5000'],
      f'<ol><li>σ = √{var} = {sd:g}</li><li>z = ({x} – {mu})/{sd:g} = {(x-mu)/sd:g}</li><li>P = <b>{p:.4f}</b></li></ol>',1310+i))
# Q23
V[23]=[]
for i,(k,s,F) in enumerate([(3,1,{0:4,1:7,2:12,3:19}),(2,3,{0:2,1:5,2:9,3:14}),(2,1,{0:0,1:3,2:8,3:15}),(3,2,{0:1,1:6,2:11,3:16})]):
    # F'(kx) = f(x+s); ∫_s^{s+1} f = ∫_0^1 F'(kt)dt = (F(k)-F(0))/k
    val=Fr(F[k]-F[0],k)
    V[23].append(mc(f'ให้ F′({k}x) = f(x + {s}) โดย F(0) = {F[0]}, F(1) = {F[1]}, F(2) = {F[2]}, F(3) = {F[3]} ถ้า f ต่อเนื่องบน [{s}, {s+1}] แล้ว ∫<sub>{s}</sub><sup>{s+1}</sup> f(x) dx มีค่าเท่าใด',str(val),[str(F[k]-F[0]),str(Fr(F[1]-F[0],k)),str(F[1]-F[0]) if F[1]-F[0]!=val else str(val*2),str(val+1)],
      f'<ol><li>ให้ x = t + {s}: ∫ = ∫₀¹ f(t + {s})dt = ∫₀¹ F′({k}t)dt</li><li>= [F({k}t)/{k}]₀¹ = (F({k}) – F(0))/{k}</li><li>= ({F[k]} – {F[0]})/{k} = <b>{val}</b></li></ol>',1320+i))
# Q24 limits text
V[24]=[]
opts24=['ข้อความ ก. ถูกเพียงข้อเดียว','ข้อความ ค. ถูกเพียงข้อเดียว','ข้อความ ก. และ ข. ถูกเพียงสองข้อ','ข้อความ ก. และ ค. ถูกเพียงสองข้อ','ข้อความ ข. และ ค. ถูกเพียงสองข้อ']
for i,(fL,fR,f1,gL,gR,g1) in enumerate([(2,4,2,3,1,1),(1,3,3,3,1,1),(2,2,2,5,5,1),(0,4,0,3,-1,-1)]):
    a=(fL+gL==fR+gR); b=a and (f1+g1==fL+gL); c=(fL*gL==fR*gR)
    tv=(a,b,c)
    m={(1,0,0):0,(0,0,1):1,(1,1,0):2,(1,0,1):3,(0,1,1):4}
    key=m.get(tuple(int(x) for x in tv))
    opts=list(opts24)
    if key is None:
        ans='ข้อความทั้งสามถูกต้อง' if all(tv) else 'ไม่มีข้อความใดถูกต้อง'; opts[4]=ans; key=4
    V[24].append(mc(f'ที่ x = 1: lim<sub>x→1⁻</sub>f = {fL}, lim<sub>x→1⁺</sub>f = {fR}, f(1) = {f1}; lim<sub>x→1⁻</sub>g = {gL}, lim<sub>x→1⁺</sub>g = {gR}, g(1) = {g1} (f, g ต่อเนื่องที่จุดอื่นบน [–2, 5]) พิจารณา ก. lim<sub>x→1</sub>(f + g) หาค่าได้ ข. f + g ต่อเนื่องบน [–2, 5] ค. lim<sub>x→1</sub>(fg) หาค่าได้ ข้อใดถูกต้อง',
      opts[key],[o for o in opts if o!=opts[key]],f'<ol><li>f + g: ซ้าย {fL+gL}, ขวา {fR+gR} → ก. {"✔" if a else "✘"}</li><li>(f + g)(1) = {f1+g1} → ข. {"✔" if b else "✘"}</li><li>fg: ซ้าย {fL*gL}, ขวา {fR*gR} → ค. {"✔" if c else "✘"}</li><li>คำตอบ <b>{opts[key]}</b></li></ol>',1330+i))
# Q25 tangent slope text
V[25]=[]
for i,(x0,y0,x1) in enumerate([(2,4,6),(1,-2,5),(3,6,-1),(-2,3,4)]):
    s=Fr(0-y0,x1-x0)
    V[25].append(mc(f'เส้นสัมผัสกราฟ y = f(x) ที่จุด ({x0}, {y0}) ตัดแกน X ที่ x = {x1} ค่าของ f′({x0}) เท่ากับข้อใด',str(s),[str(-s),str(1/s),str(-1/s),str(Fr(y0,x0)) if Fr(y0,x0) not in (s,-s) else str(s*2)],
      f'<ol><li>f′({x0}) = ความชันเส้นสัมผัส ผ่าน ({x0}, {y0}) และ ({x1}, 0)</li><li>(0 – {y0})/({x1} – {x0})</li><li>= <b>{s}</b></li></ol>',1340+i))
# Q26 cos from sine ratio
V[26]=[]
for i,(a,b,c,ang) in enumerate([(3,5,7,'C'),(5,6,7,'B'),(2,3,4,'A'),(4,6,8,'C')]):
    d={'A':(b,c,a),'B':(a,c,b),'C':(a,b,c)}[ang]; val=(d[0]**2+d[1]**2-d[2]**2)/(2*d[0]*d[1])
    V[26].append(num(f'สามเหลี่ยม ABC สอดคล้องกับ sinA/{a} = sinB/{b} = sinC/{c} จงหาค่า cos{ang} (ทศนิยม 2 ตำแหน่ง)',round(val,2),f'<ol><li>a : b : c = {a} : {b} : {c}</li><li>cos{ang} = ({d[0]}² + {d[1]}² – {d[2]}²)/(2·{d[0]}·{d[1]})</li><li>= <b>{val:.2f}</b></li></ol>'))
# Q27
V[27]=[]
for i,(z1,z2,sign) in enumerate([((2,-1),(1,5),1),((5,3),(1,-2),-1),((1,2),(2,2),1),((4,1),(-1,-5),-1)]):
    w=complex(*z1)+sign*complex(*z2); val=abs(w)**2
    fz=lambda z:f'{z[0]} {"+" if z[1]>=0 else "–"} {abs(z[1])}i'
    expr='z₁² + 2z₁z₂ + z₂²' if sign==1 else 'z₁² – 2z₁z₂ + z₂²'
    V[27].append(num(f'ถ้า z₁ = {fz(z1)} และ z₂ = {fz(z2)} แล้ว |{expr}| มีค่าเท่าใด',round(val,2),f'<ol><li>{expr} = (z₁ {"+" if sign==1 else "–"} z₂)²</li><li>z₁ {"+" if sign==1 else "–"} z₂ = {w.real:g} {"+" if w.imag>=0 else "–"} {abs(w.imag):g}i, |·|² = {val:g}</li><li>คำตอบ <b>{val:g}</b></li></ol>'))
# Q28
V[28]=[]
for i,(m,am,n,an,b) in enumerate([(4,-9,10,-21,2),(3,-1,9,-13,3),(5,-8,12,-22,2),(2,0,8,-12,2)]):
    d=Fr(an-am,n-m); a1=am-(m-1)*d
    S=Fr(b)**a1/(1-Fr(b)**d)
    V[28].append(num(f'ลำดับเลขคณิตมี a<sub>{m}</sub> = {am} และ a<sub>{n}</sub> = {an} ถ้า {b}<sup>a₁</sup> + {b}<sup>a₂</sup> + … = s/t เป็นเศษส่วนอย่างต่ำ (s, t จำนวนเต็มบวก) จงหา s + t',S.numerator+S.denominator,
      f'<ol><li>d = ({an} – ({am}))/({n} – {m}) = {d}, a₁ = {a1}</li><li>อนุกรมเรขาคณิต พจน์แรก {b}<sup>{a1}</sup>, อัตราส่วน {b}<sup>{d}</sup></li><li>S = {S} → s + t = <b>{S.numerator+S.denominator}</b></li></ol>'))
# Q29
V[29]=[]
for i,(nA,AB,AC,ABC,ask) in enumerate([(50,30,25,12,'A-(BuC)'),(60,22,35,15,'A-(BuC)'),(45,20,18,7,'AnB-C'),(70,40,30,25,'A-(BuC)')]):
    if ask=='A-(BuC)': val=nA-(AB+AC-ABC); q='A – (B ∪ C)'; ex=f'n(A ∩ (B ∪ C)) = {AB} + {AC} – {ABC} = {AB+AC-ABC} → {nA} – {AB+AC-ABC}'
    else: val=AB-ABC; q='(A ∩ B) – C'; ex=f'n(A ∩ B) – n(A ∩ B ∩ C) = {AB} – {ABC}'
    V[29].append(num(f'ให้ n(A) = {nA}, n(A ∩ B) = {AB}, n(A ∩ C) = {AC}, n(A ∩ B ∩ C) = {ABC} จงหาจำนวนสมาชิกของเซต {q}',val,f'<ol><li>{ex}</li><li>= <b>{val}</b></li></ol>'))
# Q30
V[30]=[]
from itertools import permutations
for i,(ns,nd,cond) in enumerate([(3,3,'first'),(4,2,'none'),(3,2,'first'),(5,3,'last')]):
    slots=[(d,h) for d in range(nd) for h in range(2)]; c=0
    for p in permutations(slots,ns):
        if len({s[0] for s in p})<nd: continue
        if cond=='first' and p[0][0]==nd-1: continue
        if cond=='last' and p[0][0]==0: continue
        c+=1
    days=['จันทร์','อังคาร','พุธ'][:nd]
    cs={'first':f' และวิชาแรก (คณิตศาสตร์) ต้องอ่านก่อนวัน{days[-1]}','none':'','last':f' และวิชาคณิตศาสตร์ต้องไม่อ่านในวัน{days[0]}'}[cond]
    V[30].append(num(f'นักเรียนแบ่งเวลาอ่าน {ns} วิชา ใน {nd} วัน ({", ".join(days)}) แต่ละวิชาอ่านครึ่งวัน (เช้าหรือบ่าย) ของวันใดวันหนึ่งเพียงครั้งเดียว และไม่มีสองวิชาในช่วงเดียวกัน ทุกวันต้องอ่านอย่างน้อยหนึ่งวิชา{cs} มีวิธีจัดตารางกี่วิธี',c,
      f'<ol><li>มี {2*nd} ช่วงเวลา วาง {ns} วิชาแบบเรียงสับเปลี่ยน</li><li>ตัดกรณีที่มีวันว่าง{" และกรณีที่ขัดเงื่อนไขวิชาคณิตศาสตร์" if cond!="none" else ""} (ใช้หลักเพิ่มเข้า–ตัดออก)</li><li>ได้ <b>{c}</b> วิธี</li></ol>'))
json.dump({str(k):v for k,v in V.items()},open('/home/claude/gen/out/68-math1_var.json','w'),ensure_ascii=False)
print({k:len(v) for k,v in V.items()})
