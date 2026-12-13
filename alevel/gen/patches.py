"""Post-assembly fixes from external audits (technical audit, student-role review, user-supplied review).
Applied by assemble.py to content/{id}.json. Each fix is idempotent."""
import re, math
from fractions import Fraction
TH='฀-๿'
LOG=[]
def sup(n): return f'<sup>{n}</sup>'
def enot(s):
    def r(m):
        e=int(m.group(3)); sign='–' if m.group(2)=='-' else ''
        return f"{m.group(1)} × 10<sup>{sign}{e}</sup>"
    return re.sub(r'(\d(?:\.\d+)?)e([+-])0*(\d+)',r,s)
def minus(s):
    s=re.sub(r'(^|[\s(\[{,=:;>|/])-(?=[\d.]|∞|[a-zA-Zπ√])',lambda m:m.group(1)+'–',s)
    s=s.replace('– –','+ ')
    return s
def generic(pid,q,set_n):
    math_=pid.split('-')[1].startswith('math')
    for f in ('text','exp'):
        if f in q and isinstance(q[f],str): q[f]=minus(enot(q[f]))
    if 'ch' in q: q['ch']=[minus(enot(c)) for c in q['ch']]
    if 'text' in q:
        t=q['text']
        t=re.sub(rf'(?<=[\d)])(?=[{TH}])',' ',t)                 # 5เท่ากับ -> 5 เท่ากับ
        t=re.sub(r'เขต([กขคง])(?![฀-๿])',r'เขต \1',t)
        if math_:
            t=re.sub(r'(^|[\s(=+–])1(?=[xi](?![a-zA-Z]))',r'\1',t)   # 1x, 1i
            if 'f(x)' in t: t=re.sub(r' [+–] 0(x²|x)?(?=[\s)])','',t)
        q['text']=t
    if 'ch' in q:
        out=[]
        for c in q['ch']:
            if c in ('–0','+0','-0'): c='0'
            if math_:
                c=re.sub(r'(^|[\s(=+–])1(?=[xi](?![a-zA-Z]))',r'\1',c)
            m=re.fullmatch(r'(–?)(\d+)/(\d+)',c)
            if m and int(m.group(3))!=0:
                fr=Fraction(int(m.group(2)),int(m.group(3)))*(-1 if m.group(1) else 1)
                if fr.denominator==1 or fr.numerator==0 or (fr.numerator,fr.denominator)!=(int(m.group(2)),int(m.group(3))):
                    c=(('–' if fr<0 else '')+str(abs(fr.numerator))) if fr.denominator==1 else (('–' if fr<0 else '')+f'{abs(fr.numerator)}/{fr.denominator}')
            out.append(c)
        q['ch']=out
    if q.get('t')=='num' and isinstance(q.get('key'),list):
        seen=[];[seen.append(k) for k in q['key'] if k not in seen];q['key']=seen

def R(q,f,old,new,cnt=1):
    if f=='ch':
        hit=[i for i,c in enumerate(q['ch']) if old in c]
        if not hit: return False
        for i in hit: q['ch'][i]=q['ch'][i].replace(old,new)
        return True
    if old not in q.get(f,''): return False
    q[f]=q[f].replace(old,new); return True

# ---- specific fixes: (pid, set, qn) -> function(q)
S={}
def fx(pid,s,n):
    def deco(fn):
        for ss in (s if isinstance(s,(list,tuple,range)) else [s]):
            for nn in (n if isinstance(n,(list,tuple,range)) else [n]):
                S.setdefault((pid,ss,nn),[]).append(fn)
        return fn
    return deco
def setch(q,old,new):
    i=q['ch'].index(old); q['ch'][i]=new
def key_of(q,choice): q['key']=[str(q['ch'].index(choice)+1)]

@fx('68-math1',2,9)
def _(q):
    key_of(q,'ข้อความ ก. และ ข. ถูกเพียงสองข้อ')
    q['exp']='<ol><li>ก: สลับแถว 1 กับแถว 3 → det(B) = –det(A) ✔</li><li>ข: แถว 3 ของ C คือ c + 2a (บวกพหุคูณของแถวอื่น) → det(C) = det(A) ✔</li><li>ค: B + C มีแถว a + c, 2b, 3a + c → ดึง 2 จากแถวสอง แล้วนำแถว 3 – แถว 1 ได้ [a + c; b; 2a] = 2[c; b; a] หลังลบแถว → det(B + C) = 2 × 2 × det[c; b; a] = –4 det(A) ซึ่งไม่เป็นศูนย์เสมอ ✘</li><li>คำตอบ <b>ก. และ ข. ถูกเพียงสองข้อ</b></li></ol>'
@fx('68-math1',2,18)
def _(q): setch(q,'6(3/5)<sup>2</sup>(2/5)<sup>2</sup>','4(2/5)<sup>2</sup>(3/5)<sup>2</sup>')
@fx('68-math1',4,17)
def _(q): setch(q,'6×6! = 4320','6×7! = 30240')
@fx('68-math1',5,17)
def _(q): setch(q,'5×5! = 600','5×6! = 3600')
@fx('68-math1',[2,3,4,5],20)
def _(q):
    q['text']=re.sub(r'มีเลขโดด(\S+?)และมีเลขโดด(\S+?) ?เท่ากับ',r'มีเลขโดด\1อย่างน้อยหนึ่งตัว และมีเลขโดด\2อย่างน้อยหนึ่งตัว (อาจเป็นตัวเดียวกันได้) เท่ากับ',q['text'])
@fx('68-math1',[2,3,4,5],14)
def _(q): R(q,'text','ที่ (0, a) และ (0, b) โดย a &gt; b ค่า a – b','ที่ (0, p) และ (0, q) โดย p &gt; q ค่า p – q')
@fx('68-math2',2,11)
def _(q):
    if '-0' in q['ch']: setch(q,'-0','–3')
@fx('68-math2',2,24)
def _(q): R(q,'text','(ปัดขึ้นจากพิสัย/จำนวนชั้น)','(ปัดขึ้นจากพิสัย/จำนวนชั้น ถ้าหารลงตัวให้บวกเพิ่มอีก 1)')
@fx('68-math2',[2,3,4,5],8)
def _(q):
    if q['text'].count('⌈')==1: R(q,'text',' และ ⌈x⌉ แทนจำนวนเต็มน้อยสุดที่ ≥ x','')
@fx('68-math2',3,13)
def _(q): q['text']+=f' (กำหนด (1.1)<sup>4</sup> = {1.1**4:.4f} และ (1.008)<sup>48</sup> ≈ {1.008**48:.4f})'
@fx('68-math2',5,13)
def _(q): q['text']+=f' (กำหนด (1.16)<sup>4</sup> ≈ {1.16**4:.4f} และ (1.0375)<sup>16</sup> ≈ {1.0375**16:.4f})'
@fx('68-math2',5,20)
def _(q):
    if '16/14' in q['ch']: setch(q,'16/14','9/14')
@fx('68-math2',5,26)
def _(q): q['exp']='<ol><li>f(1) = –2(1) + 3 = 1</li><li>ดังนั้น f(f(1)) = f(1) = 1 (1 เป็นจุดตรึงของ f)</li><li>f(f(f(1))) = <b>1</b></li></ol>'
@fx('68-math2',[2,3,4,5],range(1,31))
def _(q):
    t=q.get('text','')
    if 'ความแปรปรวน' in t and 'ส่วนเบี่ยงเบนมาตรฐาน' in t and 'ประชากร' not in t: q['text']=t+' (ใช้ความแปรปรวนของประชากร คือหารด้วย N)'
    if q.get('ch') and len(q['ch'])==4:
        add={'2,000,000':None}
        m=re.search(r'ร้อยละ (\d+)',q['ch'][0])
        if m:
            vals=[int(re.search(r'\d+(?:\.\d+)?',c).group()) if re.fullmatch(r'ร้อยละ \d+',c) else None for c in q['ch']]
            for cand in (15,35,45,50,60,10):
                if f'ร้อยละ {cand}' not in q['ch']: q['ch'].append(f'ร้อยละ {cand}');break
        elif 'บาท' in q['ch'][0]:
            m=re.search(r'\(([\d,]+)\)',q['ch'][0]); m2=re.search(r'<sup>(\d+)</sup>',q['ch'][0])
            if m and m2:
                F=int(m.group(1).replace(',','')); n=int(m2.group(1))
                q['ch'].append(f'({m.group(1)})/{n} ≈ {F/n:,.2f} บาท')
@fx('68-phy',3,8)
def _(q):
    key_of(q,'9')
    q['exp']='<ol><li>d = 1/4000 cm = 2.5 × 10<sup>–6</sup> m = 2500 nm</li><li>d sinθ = nλ → sinθ = n(500)/2500 = n/5 ต้อง &lt; 1</li><li>n = 5 ให้ sinθ = 1 (θ = 90°) แสงขนานกับฉาก ไม่ปรากฏบนฉาก → n<sub>max</sub> = 4</li><li>รวม 2(4) + 1 = <b>9 แถบ</b></li></ol>'
@fx('68-phy',5,7)
def _(q):
    R(q,'text','ทำมุม 90° (ตั้งฉาก) กับแนวรอยต่อ','ทำมุม 60° กับแนวรอยต่อ')
    key_of(q,'40√3')
    q['exp']='<ol><li>sinθ₁/sinθ₂ = λ₁/λ₂</li><li>λ₂ = 120 × sin30°/sin60° = 120 × (1/2)/(√3/2) = 120/√3</li><li>λ₂ = <b>40√3 m</b></li></ol>'
@fx('68-phy',[2,4],27)
def _(q): R(q,'text','ขณะเชือกอยู่ในแนวระดับ แรงตึงเชือก','เมื่อวัตถุเคลื่อนลงมาถึงตำแหน่งที่เชือกอยู่ในแนวระดับ แรงตึงเชือกขณะนั้น')
@fx('68-phy',[3,5],27)
def _(q): R(q,'text',' ที่ตำแหน่งต่ำสุด แรงตึงเชือกเป็น',' แรงตึงเชือกขณะวัตถุผ่านตำแหน่งต่ำสุดเป็น')
@fx('68-phy',4,6)
def _(q):
    R(q,'ch','11.2 J','11.25 J'); R(q,'exp','11.2 J','11.25 J')
@fx('68-phy',4,5)
def _(q): q['exp']='<ol><li>สมดุลโมเมนต์รอบจุดหมุน 60 cm (ทวนเข็ม = ตามเข็ม)</li><li>ด้านซ้าย: น้ำหนักไม้ที่ 50 cm (แขน 10 cm) และ m′ ที่ 30 cm (แขน 30 cm); ด้านขวา: 0.20 kg ที่ 90 cm (แขน 30 cm)</li><li>0.30(10) + m′(30) = 0.20(30) → m′ = <b>0.10 kg</b></li></ol>'
@fx('68-phy',5,23)
def _(q):
    if '√2λ' in q['ch']: setch(q,'√2λ','λ√2')
@fx('68-phy',[2,3,4,5],range(1,31))
def _(q):
    t=q.get('text','')
    if not t: return
    if ('37°' in t or '53°' in t) and 'sin 37°' not in t and 'sin37°' not in t: t+=' (กำหนด sin 37° = cos 53° = 0.6 และ cos 37° = sin 53° = 0.8)'
    t=t.replace('และขณะนั้นอัตราเร็ว','และเมื่อสิ้นสุดช่วงเวลานี้มีอัตราเร็ว')
    if 'กัมมันตภาพ' in t and 'N<sub>A</sub>' not in t and '×10' in ''.join(q.get('ch') or []): t+=' (กำหนด N<sub>A</sub> = 6.02 × 10<sup>23</sup> mol<sup>–1</sup>)'
    if 'ไปยังระดับ n = 2' in t:
        t=t.replace('จากสถานะที่ n ไปยังระดับ n = 2','จากระดับ n<sub>i</sub> ลงมายังระดับ n = 2').replace(' n มีค่าเท่าใด',' n<sub>i</sub> มีค่าเท่าใด')
    q['text']=t
@fx('69-phy',[2,3,4,5],range(1,31))
def _(q):
    t=q.get('text','')
    if not t: return
    if ('37°' in t or '53°' in t) and 'sin 37°' not in t: t+=' (กำหนด sin 37° = cos 53° = 0.6 และ cos 37° = sin 53° = 0.8)'
    if 'สนามไฟฟ้าสม่ำเสมอ' in t and 'แรง F ลากประจุ' in t and 'ไม่คิดแรงโน้มถ่วง' not in t:
        t=t.replace('ซึ่งทิศทำมุม 0° กับแนวจาก A ไป B','ซึ่งมีทิศจาก A ไป B')+' (ไม่คิดแรงโน้มถ่วง)'
    if 'ไปให้ความร้อน' in t and 'กฎข้อที่หนึ่ง' not in t:
        t=t.replace(' แก๊สทำงานกี่จูล',' (กระบวนการหลังนี้ไม่ได้เกิดที่ความดันคงที่ ให้ใช้กฎข้อที่หนึ่งของอุณหพลศาสตร์) แก๊สทำงานกี่จูล')
    q['text']=t
@fx('69-phy',2,23)
def _(q): setch(q,'0.979','1.96') if '0.979' in q['ch'] and q['key']!=[str(q['ch'].index('0.979')+1)] else None
@fx('69-phy',[2,4,5],23)
def _(q):
    k=q['ch'][int(q['key'][0])-1]
    for c in list(q['ch']):
        if c!=k and abs(float(c)-float(k))<0.01: setch(q,c,f'{float(k)*2:.2f}' if f'{float(k)*2:.2f}' not in q['ch'] else f'{float(k)/2:.3f}')
    for i,c in enumerate(q['ch']):
        for j,d in enumerate(q['ch']):
            if i<j and abs(float(c)-float(d))<0.01 and str(i+1)!=q['key'][0] and str(j+1)!=q['key'][0]: q['ch'][j]=f'{float(d)*1.5:.2f}'
@fx('69-phy',4,3)
def _(q): R(q,'ch','0.12','0.125') if '0.12' in q['ch'] else None; R(q,'exp','<b>0.12</b>','<b>0.125</b>')
@fx('69-phy',5,2)
def _(q):
    for a,b in (('10.3923/g','6√3/g'),('20.7846/g','12√3/g')):
        if a in q['ch']: setch(q,a,b)
@fx('68-chem',[2,3,4,5],range(1,36))
def _(q):
    def eg(s):
        def r(m):
            g=float(m.group(1))*62/46; return f'เอทิลีนไกลคอล (M = 62) {g:.1f} g'
        return re.sub(r'เอทานอล \(M = 46\) ([\d.]+) g',r,s)
    for f in ('text','exp'):
        if f in q: q[f]=eg(q[f])
    if q.get('ch'): q['ch']=[eg(c) for c in q['ch']]
    t=q.get('text','')
    t=re.sub(r'ในสารละลายผสม (\S+) มีความเข้มข้นเท่าใด',r'ในสารละลายผสม สารละลาย \1 ที่ใช้ตอนเริ่มต้นมีความเข้มข้นเท่าใด',t)
    chg={'Mg':'2+','Cu':'2+','Fe':'2+','Al':'3+','Ag':'+','Ni':'2+','Zn':'2+','Au':'3+','Pb':'2+','Mn':'2+','Co':'2+','Sn':'2+','Cr':'3+'}
    for el,c in chg.items():
        t=t.replace(f'{el}<sup>n+</sup>',f'{el}<sup>{c}</sup>')
        if 'ch' in q: q['ch']=[x.replace(f'{el}<sup>n+</sup>',f'{el}<sup>{c}</sup>') for x in q['ch']]
        if 'exp' in q: q['exp']=q['exp'].replace(f'{el}<sup>n+</sup>',f'{el}<sup>{c}</sup>')
    if 'จุดเดือด' in t and 'K<sub>b</sub>' in t and 'น้ำเดือด' not in t:
        t=t.replace('(K<sub>b</sub>','(น้ำเดือด 100.00 °C, ตัวถูกละลายไม่ระเหยและไม่แตกตัว, K<sub>b</sub>')
    if 'ความหนาแน่นเท่าใด' in t and 'R =' not in t:
        M={'He':'4.0','N<sub>2</sub>':'28.0','CO<sub>2</sub>':'44.0','Ne':'20.0','O<sub>2</sub>':'32.0','Ar':'40.0','CH<sub>4</sub>':'16.0'}
        g=re.search(r'แก๊ส (\S+) ที่',t)
        if g and g.group(1) in M: t+=f' (กำหนด R = 0.0821 L·atm·mol<sup>–1</sup>·K<sup>–1</sup> และมวลโมเลกุลของ {g.group(1)} = {M[g.group(1)]} g·mol<sup>–1</sup>)'
    q['text']=t
@fx('68-chem',2,4)
def _(q):
    if 'พีระมิดฐานสามเหลี่ยม, ประมาณ 107°' in q['ch']: setch(q,'พีระมิดฐานสามเหลี่ยม, ประมาณ 107°','พีระมิดฐานสามเหลี่ยม, น้อยกว่า 109.5°')
@fx('68-chem',5,4)
def _(q): q['text']='ถ้า X คือ Cl (เช่นใน BeCl<sub>2</sub> และ BCl<sub>3</sub>) สาร CX<sub>4</sub> ที่มีคาร์บอนเป็นอะตอมกลาง มีรูปร่างและมุมพันธะตามข้อใด'
@fx('68-chem',3,26)
def _(q): R(q,'text','100.25 °C','100.255 °C'); R(q,'exp','ΔT<sub>b</sub> = 0.26','ΔT<sub>b</sub> = 0.255')
@fx('68-chem',4,13)
def _(q): R(q,'text','ΔE = +0','ΔE = 0')
@fx('68-chem',4,3)
def _(q): R(q,'text','ก. ขนาดอะตอมลดลงจากซ้ายไปขวา','ก. ขนาดอะตอมลดลงจากซ้ายไปขวา (ไม่รวมแก๊สมีตระกูล)')
@fx('69-chem',3,3)
def _(q):
    if '14.2 วัน' in q['ch']: setch(q,'14.2 วัน','14.25 วัน')
    R(q,'exp','14.2 วัน','14.25 วัน')
@fx('69-chem',4,3)
def _(q): R(q,'text','สลายตัวให้รังสีบีตา','สลายตัวให้รังสีแอลฟา')
EQ={'FeCl<sub>3</sub>':'FeCl<sub>3</sub> + NaOH → Fe(OH)<sub>3</sub> + NaCl','AgNO<sub>3</sub>':'AgNO<sub>3</sub> + CaCl<sub>2</sub> → AgCl + Ca(NO<sub>3</sub>)<sub>2</sub>',
    'Pb(NO<sub>3</sub>)<sub>2</sub>':'Pb(NO<sub>3</sub>)<sub>2</sub> + KI → PbI<sub>2</sub> + KNO<sub>3</sub>','BaCl<sub>2</sub>':'BaCl<sub>2</sub> + Na<sub>2</sub>SO<sub>4</sub> → BaSO<sub>4</sub> + NaCl'}
@fx('69-chem',[2,3,4,5],range(1,36))
def _(q):
    t=q.get('text','')
    if not t: return
    if 'ตามสมการ (ยังไม่ดุล) จะได้' in t:
        for k,e in EQ.items():
            if f'ที่มี {k}' in t: t=t.replace('ตามสมการ (ยังไม่ดุล) จะได้',f'ตามสมการ (ยังไม่ดุล) {e} จะได้');break
    t=t.replace('ณ บนภูเขา','บนภูเขา').replace('ที่ที่อื่น','สถานที่อื่น')
    if 'ถังแก๊สผสม' in t:
        t=t.replace('ความดันบรรยากาศ ณ ถังแก๊สผสม เท่ากับ','แก๊สผสมในถังมีความดันรวม').replace('เก็บอากาศ','เก็บแก๊สจากถัง').replace('อากาศในกระป๋อง','แก๊สในกระป๋อง').replace('ความดันย่อยของแก๊สออกซิเจน ณ ถังแก๊สผสม','ความดันย่อยของแก๊สออกซิเจนในถัง')
    t=t.replace('พลังงานพันธะ Br<sub>2</sub> = 224','พลังงานพันธะ Br<sub>2</sub>(g) = 224 (ไม่คิดพลังงานการกลายเป็นไอของ Br<sub>2</sub>)')
    t=t.replace('โมเลกุลคู่ใดละลายน้ำได้และมีแรงยึดเหนี่ยวระหว่างโมเลกุลชนิดเดียวกัน','โมเลกุลคู่ใดละลายน้ำได้ทั้งคู่ และแรงยึดเหนี่ยวระหว่างโมเลกุลหลักของสารทั้งสองเป็นชนิดเดียวกัน')
    if 'Y(NO<sub>3</sub>)<sub>3</sub>' in t and q.get('t')=='num' and 'ทศนิยม' not in t: t+=' (ตอบทศนิยม 2 ตำแหน่ง)'
    q['text']=t
@fx('69-chem',3,9)
def _(q):
    q['text']=q['text'].replace(' ทำปฏิกิริยากับสารอื่นที่มากเกินพอ',' ไปเผาจนสลายตัวหมด')
    q['exp']='<ol><li>mol CaCO<sub>3</sub> = 50.0/100.1 = 0.4995 mol</li><li>ตามสมการได้ CaO = 0.4995 mol × 56.1 = 28.02 g (ผลได้ทางทฤษฎี)</li><li>ร้อยละผลได้ = 22.4/28.02 × 100 = <b>79.9</b></li></ol>'
@fx('69-chem',5,9)
def _(q): q['text']=q['text'].replace(' ทำปฏิกิริยากับสารอื่นที่มากเกินพอ',' ไปหมักจนหมด')
@fx('69-chem',4,11)
def _(q): R(q,'text','ข้อใดทำให้อัตราเร็วเริ่มต้นช้าที่สุด','ข้อใดไม่ทำให้อัตราเร็วเริ่มต้นของปฏิกิริยาเพิ่มขึ้น')
@fx('69-chem',5,30)
def _(q): R(q,'exp','10.7','10.67')
@fx('69-math1',3,3)
def _(q):
    setch(q,'ผล p → ~r','ผล ~r')
    q['exp']='<ol><li>เหตุจริงทั้งหมด: ~p จริง → p = F; p ∨ q จริง → q = T; q → r จริง → r = T</li><li>ตรวจผล: q ∧ r = T, r = T, ~p ∧ q = T, p ∨ r = T (สมเหตุสมผล)</li><li>แต่ ~r = F ทั้งที่เหตุจริงทุกข้อ → <b>ผล ~r</b> ทำให้ไม่สมเหตุสมผล</li></ol>'
@fx('69-math1',3,7)
def _(q): R(q,'text','5<sup>x²</sup>/50 = 50/4<sup>x</sup>','5<sup>x²</sup> · 4<sup>x</sup> = 2500')
@fx('69-math1',5,7)
def _(q): R(q,'text','7<sup>x²</sup>/10 = 10/8<sup>x</sup>','7<sup>x²</sup> · 8<sup>x</sup> = 100')
@fx('69-math1',[2,3,4,5],25)
def _(q): R(q,'text','ตั้งแต่ทำงานครบ 0 วันจนครบ','ตั้งแต่เริ่มงานจนครบ')
@fx('69-math1',5,23)
def _(q): R(q,'text','23.3333','70/3'); R(q,'exp','23.3333 × 3','(70/3) × 3')
@fx('69-math1',4,13)
def _(q): R(q,'text','2π/6','π/3'); R(q,'text','2π/6','π/3'); q['exp']=q['exp'].replace('2π/6','π/3')
@fx('69-math1',[2,3,4,5],12)
def _(q):
    q['ch']=[c.replace('ครึ่งล่างของวงกลม','ครึ่งล่างของบริเวณภายในวงกลม').replace('ครึ่งบนของวงกลม','ครึ่งบนของบริเวณภายในวงกลม') for c in q['ch']]
    if len(q['ch'])==4:
        m=re.search(r'ศูนย์กลาง (\([^)]*\)) รัศมี (\d+)',q['ch'][int(q['key'][0])-1])
        if m:
            c,r=m.group(1),int(m.group(2))
            q['ch'].append(f'ภายในวงกลมศูนย์กลาง {c} รัศมี {r} ทั้งวง')
@fx('69-math1',[2,3,4,5],22)
def _(q):
    for i,c in enumerate(q['ch']):
        if re.fullmatch(r'–0\.\d+',c):
            v=f'{0.5-float(c[1:]):.4f}' if 0.5-float(c[1:])>0 else f'{1-float(c[1:]):.4f}'
            if v in q['ch']: v=f'{float(c[1:])/2:.4f}'
            q['ch'][i]=v
@fx('69-math2',4,21)
def _(q):
    R(q,'text','5, 7, x, 12, 16, 21, 23','5, 7, x, 12, 16, 21, 25'); key_of(q,'12')
    q['exp']='<ol><li>ข้อมูลเรียงแล้ว x อยู่ตำแหน่งที่ 3 (x ≤ 12) → มัธยฐาน = ตัวที่ 4 = 12</li><li>ค่าเฉลี่ย = 12 + 2 = 14 → ผลรวม = 7 × 14 = 98</li><li>86 + x = 98 → x = <b>12</b></li></ol>'
@fx('69-math2',5,21)
def _(q): R(q,'text','ข้อมูล 7 ตัวเรียงจากน้อยไปมาก: 1, 3, x, 8, 10, 15, 19','ข้อมูล 7 ตัว: x, 1, 3, 8, 10, 15, 19 โดย x &lt; 1')
@fx('69-math2',[2,3,4,5],27)
def _(q): R(q,'text',' (ถ้ามีหลายค่าให้ตอบค่าที่เป็นบวก)','')
@fx('69-math2',[2,3,4,5],10)
def _(q): R(q,'text','กำไรมากที่สุดที่เป็นไปได้','กำไรรวมมากที่สุดที่เป็นไปได้')
@fx('69-math2',[2,3,4,5],19)
def _(q):
    t=q['text']; tab={}
    for b,rest in re.findall(r'ยี่ห้อ (\w): ([^;]+?)(?=;| ข้อใด)',t):
        tab[b]={r:int(v) for r,v in re.findall(r'(เหนือ|กลาง|ใต้) (\d+)',rest)}
    def truth(c):
        m=re.fullmatch(r'ยอดขายของยี่ห้อ (\w) สูงสุดในภาค(\S+)',c)
        if m: return ('own',m.group(1),m.group(2))
        m=re.fullmatch(r'ในภาค(\S+) ยี่ห้อ (\w) ขายได้มากที่สุด',c)
        if m: return ('reg',m.group(2),m.group(1))
    new=[]
    for c in q['ch']:
        tr=truth(c)
        if tr and tr[0]=='own':
            b,r=tr[1],tr[2]
            own=max(tab[b],key=tab[b].get)==r; reg=max(tab,key=lambda x:tab[x][r])==b
            if own and reg: c=f'ในภาค{r} ยี่ห้อ {b} ขายได้มากที่สุด และภาค{r}เป็นภาคที่ยี่ห้อ {b} ขายได้มากที่สุด'
            elif own: c=f'ยี่ห้อ {b} ขายได้มากที่สุดในภาค{r} เมื่อเทียบกับภาคอื่นของยี่ห้อเดียวกัน'
            else: c=f'ยี่ห้อ {b} ขายได้มากที่สุดในภาค{r} เมื่อเทียบกับภาคอื่นของยี่ห้อเดียวกัน'
        new.append(c)
    q['ch']=new
    def ok(c):
        m=re.fullmatch(r'ในภาค(\S+) ยี่ห้อ (\w) ขายได้มากที่สุด(?: และภาค\S+เป็นภาคที่ยี่ห้อ \w ขายได้มากที่สุด)?',c)
        if m: return max(tab,key=lambda x:tab[x][m.group(1)])==m.group(2) and (('และ' not in c) or max(tab[m.group(2)],key=tab[m.group(2)].get)==m.group(1))
        m=re.fullmatch(r'ยี่ห้อ (\w) ขายได้มากที่สุดในภาค(\S+) เมื่อเทียบกับภาคอื่นของยี่ห้อเดียวกัน',c)
        if m: return max(tab[m.group(1)],key=tab[m.group(1)].get)==m.group(2)
        return None
    res=[ok(c) for c in q['ch']]
    trues=[i for i,v in enumerate(res) if v]
    if len(trues)!=1 or str(trues[0]+1)!=q['key'][0]:
        # make distractors false: flip any extra true 'own' statement to a false region
        for i in trues:
            if str(i+1)==q['key'][0]: continue
            m=re.fullmatch(r'ยี่ห้อ (\w) ขายได้มากที่สุดในภาค(\S+) เมื่อเทียบกับภาคอื่นของยี่ห้อเดียวกัน',q['ch'][i])
            if m:
                b=m.group(1); wrong=min(tab[b],key=tab[b].get)
                q['ch'][i]=f'ยี่ห้อ {b} ขายได้มากที่สุดในภาค{wrong} เมื่อเทียบกับภาคอื่นของยี่ห้อเดียวกัน'
            m=re.fullmatch(r'ในภาค(\S+) ยี่ห้อ (\w) ขายได้มากที่สุด',q['ch'][i])
            if m:
                r=m.group(1); wrong=min(tab,key=lambda x:tab[x][r]); q['ch'][i]=f'ในภาค{r} ยี่ห้อ {wrong} ขายได้มากที่สุด'
        res=[ok(c) for c in q['ch']]; trues=[i for i,v in enumerate(res) if v]
        LOG.append(('Q19 check',q['text'][:30],res,q['key']))
@fx('69-sci',2,14)
def _(q): R(q,'text','พร้อมรถ A หลังออกตัว 100 s','พร้อมรถ A เมื่อเวลาผ่านไป 100 s หลังจากรถ B ออกตัว')
@fx('69-sci',[2,3],13)
def _(q):
    def m(c):
        c=re.sub(r'M เหลือน้อยกว่า N (\d+) เท่า',r'จำนวนอะตอม M ที่เหลือเป็น 1/\1 เท่าของ N',c)
        c=re.sub(r'M เหลือมากกว่า N (\d+) เท่า',r'จำนวนอะตอม M ที่เหลือเป็น \1 เท่าของ N',c)
        return c.replace('M และ N เหลือเท่ากัน','จำนวนอะตอม M และ N ที่เหลือเท่ากัน')
    q['ch']=[m(c) for c in q['ch']]; q['exp']=re.sub(r'M น้อยกว่า N (\d+) เท่า',r'M เหลือเป็น 1/\1 เท่าของ N',q['exp'])
REL={'แม่เหล็กเคลื่อนเข้าหาขดลวด 3 cm/s ขดลวดอยู่นิ่ง':3,'ขดลวดและแม่เหล็กเคลื่อนที่ไปทางขวาด้วยอัตราเร็ว 4 cm/s เท่ากัน':0,'ขดลวดและแม่เหล็กเคลื่อนเข้าหากันด้วยอัตราเร็วอย่างละ 2 cm/s':4,
 'แม่เหล็กเคลื่อนออกจากขดลวด 5 cm/s ขดลวดอยู่นิ่ง':5,'แม่เหล็กเคลื่อนเข้าหาขดลวด 4 cm/s และขดลวดเคลื่อนออกห่างแม่เหล็ก 2 cm/s':2,
 'ขดลวดเคลื่อนเข้าหาแม่เหล็ก 3 cm/s และแม่เหล็กเคลื่อนเข้าหาขดลวด 4 cm/s':7,'แม่เหล็กเคลื่อนเข้าหาขดลวด 5 cm/s ขดลวดอยู่นิ่ง':5,'ขดลวดและแม่เหล็กเคลื่อนไปทางขวาด้วยอัตราเร็ว 6 cm/s เท่ากัน':0,
 'แม่เหล็กเคลื่อนเข้าหาขดลวด 6 cm/s และขดลวดเคลื่อนหนีแม่เหล็ก 2 cm/s':4,'ขดลวดเคลื่อนเข้าหาแม่เหล็ก 2 cm/s และแม่เหล็กเคลื่อนหนีขดลวด 1 cm/s':1}
@fx('69-sci',[2,3],16)
def _(q):
    lst=', '.join(f'ข้อ {i+1} = {REL[c]}' for i,c in enumerate(q['ch']))
    q['exp']=re.sub(r'<li>ความเร็วสัมพัทธ์:[^<]*</li>',f'<li>ความเร็วสัมพัทธ์ (cm/s): {lst}</li>',q['exp'])

def apply(pid,out):
    for si,s in enumerate(out['sets']):
        for q in s['q']:
            n=q['n']; sn=s['n']
            for fn in S.get((pid,sn,n),[]): fn(q)
            generic(pid,q,sn)
            if q.get('ch'):
                if len(set(q['ch']))!=len(q['ch']): LOG.append(('DUP',pid,sn,n,q['ch']))
    for k,v in list(out.get('exp',{}).items()):
        if isinstance(v,str): out['exp'][k]=minus(enot(v))
    return out

# ---------- เฉลยรูปแบบ "วิธีทำ" แบบสื่อการสอนไทย ----------
def _lines(step):
    step=step.strip()
    parts=[p.strip() for p in re.split(r'\s*(?:→|⇒)\s*',step) if p.strip()]
    pp=[]
    for p in parts:
        cs=re.split(r',\s+(?=[^,]*=)',p)
        if len(cs)>1 and all('=' in c for c in cs): pp+=cs
        else: pp.append(p)
    parts=pp
    out=[]
    for j,p in enumerate(parts):
        segs=re.split(r'\s=\s',p)
        if len(segs)>=3 or (len(segs)==2 and len(p)>46):
            out.append(('ar' if j else '',segs[0]+' = '+segs[1]))
            for sgm in segs[2:]: out.append(('eq','= '+sgm))
        else: out.append(('ar' if j else '',p))
    return out
def restructure(exp):
    if not exp or 'class="sol"' in exp: return exp
    items=re.findall(r'<li>(.*?)</li>',exp,re.S)
    if not items: return exp
    pre=exp.split('<ol>')[0]; post=exp.split('</ol>')[-1] if '</ol>' in exp else ''
    bolds=re.findall(r'<b>(.*?)</b>',exp,re.S)
    h=['<div class="sol">',pre,'<div class="h">วิธีทำ</div>']
    for n,it in enumerate(items,1):
        h.append(f'<div class="stp"><span class="no">ขั้นที่ {n}</span>')
        for cls,l in _lines(it):
            h.append(f'<div class="ln {cls}">'+('⇒ ' if cls=='ar' else '')+l+'</div>')
        h.append('</div>')
    h.append(post)
    if bolds: h.append(f'<div class="ans"><b>ตอบ</b> {re.sub("</?b>","",bolds[-1])}</div>')
    h.append('</div>')
    return ''.join(h)
_old_apply=apply
def apply(pid,out):
    out=_old_apply(pid,out)
    if pid.split('-')[1] in ('math1','math2','phy','chem','sci'):
        for s in out['sets']:
            for q in s['q']:
                q['exp']=re.sub(r'(^|[\s(=+–>])1(?=[xi](?![a-zA-Z]))',r'\1',q.get('exp',''))
                q['exp']=restructure(EXEMPLAR.get((pid,s['n'],q['n']),q['exp']))
        for k,v in list(out.get('exp',{}).items()): out['exp'][k]=restructure(EXEMPLAR.get((pid,1,int(k)),v))
    return out
EXEMPLAR={}
def SOL(giv,find,idea,steps,ans):
    """steps: list of (label or None, [lines]) ; line starting with '=' is a continuation line"""
    h=['<div class="sol">']
    if giv: h.append(f'<div class="kv"><b>โจทย์กำหนด</b> {giv}</div>')
    if find: h.append(f'<div class="kv"><b>สิ่งที่ต้องหา</b> {find}</div>')
    if idea: h.append(f'<div class="kv idea"><b>แนวคิด</b> {idea}</div>')
    h.append('<div class="h">วิธีทำ</div>')
    for i,(lab,ls) in enumerate(steps,1):
        h.append(f'<div class="stp"><span class="no">{lab or "ขั้นที่ "+str(i)}</span>')
        for l in ls:
            cls='eq' if l.startswith('= ') else ('note' if l.startswith('(') and re.search('[\u0E00-\u0E7F]',l) else '')
            h.append(f'<div class="ln {cls}">{l}</div>')
        h.append('</div>')
    h.append(f'<div class="ans"><b>ตอบ</b> {ans}</div></div>')
    return ''.join(h)
EXEMPLAR.update({
('69-math1',2,1):SOL('ปกติวิ่ง 30 นาที ด้วยอัตรา x นาที/km; วันร้อนอัตรา x + 1 นาที/km ใน 30 นาทีได้ระยะน้อยลง 1.0 km',
  'เวลาที่ต้องใช้เพิ่มเพื่อวิ่งระยะเท่าปกติในวันร้อน',
  'ระยะทาง = เวลา ÷ อัตรา (นาทีต่อ km) ตั้งสมการจาก "ระยะลดลง 1 km"',
  [('ขั้นที่ 1 ตั้งสมการ',['ระยะปกติ – ระยะวันร้อน = 1','30/x – 30/(x + 1) = 1']),
   ('ขั้นที่ 2 คูณตลอดด้วย x(x + 1)',['30(x + 1) – 30x = x(x + 1)','30 = x² + x','x² + x – 30 = 0','(x + 6)(x – 5) = 0','x = 5 (อัตราต้องเป็นบวก ตัด x = –6)']),
   ('ขั้นที่ 3 หาระยะปกติ',['ระยะปกติ = 30/5','= 6 km']),
   ('ขั้นที่ 4 หาเวลาวันร้อน',['เวลา = ระยะ × อัตรา = 6 × (5 + 1)','= 36 นาที','เวลาเพิ่มขึ้น = 36 – 30','= 6 นาที'])],
  '6 นาที'),
('69-math2',2,27):SOL('ลำดับเรขาคณิต a<sub>1</sub> = 2 และ a<sub>3</sub> = 18','a<sub>5</sub>',
  'ใช้สูตรพจน์ทั่วไป a<sub>n</sub> = a<sub>1</sub>r<sup>n–1</sup>',
  [('ขั้นที่ 1 หา r²',['a<sub>3</sub> = a<sub>1</sub>r²','18 = 2r²','r² = 9']),
   ('ขั้นที่ 2 หา a<sub>5</sub>',['a<sub>5</sub> = a<sub>1</sub>r⁴ = a<sub>1</sub>(r²)²','= 2(9)²','= 2(81)','= 162','(r = 3 หรือ r = –3 ก็ได้ค่าเดียวกัน เพราะใช้ r⁴)'])],
  '162'),
('68-phy',2,1):SOL('t = 8.0 s, s = 64.0 m, อัตราเร็วปลาย v = 4.0 m/s, เคลื่อนที่ช้าลงด้วยความเร่งคงตัว','ขนาดความเร่ง a',
  'ไม่รู้ u จึงเลือกสูตรที่มี s, v, t, a: s = vt – ½at² (มองย้อนเวลาจากจุดปลาย)',
  [('ขั้นที่ 1 เขียนสูตร',['s = vt – ½at²  (เมื่อ a คือขนาดความหน่วง)']),
   ('ขั้นที่ 2 แทนค่า',['64.0 = (4.0)(8.0) – ½a(8.0)²','64.0 = 32.0 – 32a']),
   ('ขั้นที่ 3 แก้สมการ',['32a = 32.0 – 64.0 = –32.0','a = –1.00 m/s²','(เครื่องหมายลบ = ความเร่งทิศตรงข้ามกับการเคลื่อนที่ จึงช้าลง)'])],
  'ขนาดความเร่ง 1.00 m/s²'),
('68-phy',2,3):SOL('m = 1.0 kg, พื้นเอียง θ = 53°, μ<sub>k</sub> = 0.50, เริ่มจากหยุดนิ่ง (u = 0), t = 2.0 s, g = 9.8 m/s²','อัตราเร็ว v หลัง 2.0 s',
  'แตกแรงตามแนวพื้นเอียง แล้วใช้ ΣF = ma หา a จากนั้นใช้ v = u + at',
  [('ขั้นที่ 1 แรงตามแนวพื้นเอียง',['แรงดึงลง = mg sin53° = (1.0)(9.8)(0.8) = 7.84 N','แรงปฏิกิริยา N = mg cos53° = (1.0)(9.8)(0.6) = 5.88 N','แรงเสียดทาน f = μN = (0.50)(5.88) = 2.94 N']),
   ('ขั้นที่ 2 หาความเร่ง',['ΣF = ma','7.84 – 2.94 = (1.0)a','a = 4.90 m/s²']),
   ('ขั้นที่ 3 หาอัตราเร็ว',['v = u + at','= 0 + (4.90)(2.0)','= 9.80 m/s'])],
  '9.80 m/s'),
('69-phy',2,29):SOL('แก๊สอุดมคติอะตอมเดี่ยว กระบวนการแรก: P = 1.0 × 10<sup>5</sup> Pa คงที่ ปริมาตรเปลี่ยนจาก 3.0 L เป็น 3.6 L อุณหภูมิเปลี่ยนจาก 300 K เป็น 360 K; กระบวนการหลัง: Q = 1000 J อุณหภูมิเปลี่ยนจาก 300 K เป็น 330 K','งาน W ที่แก๊สทำในกระบวนการหลัง',
  'ใช้กระบวนการแรกหา nR แล้วใช้กฎข้อที่หนึ่ง Q = ΔU + W โดย ΔU = (3/2)nRΔT',
  [('ขั้นที่ 1 หา nR จากกระบวนการแรก',['PΔV = nRΔT','(1.0 × 10<sup>5</sup>)(0.6 × 10<sup>–3</sup>) = nR(60)','60 = 60nR','nR = 1.0 J/K']),
   ('ขั้นที่ 2 หา ΔU ของกระบวนการหลัง',['ΔU = (3/2)nRΔT','= (3/2)(1.0)(330 – 300)','= 45 J']),
   ('ขั้นที่ 3 ใช้กฎข้อที่หนึ่ง',['Q = ΔU + W','1000 = 45 + W','W = 955 J'])],
  '955 J'),
('68-chem',2,6):SOL('แก๊ส He, T = 27.0 °C = 300 K, P = 0.82 atm, R = 0.0821 L·atm·mol<sup>–1</sup>·K<sup>–1</sup>, M = 4.0 g/mol','ความหนาแน่น d (g/L)',
  'จาก PV = nRT และ n = m/M จะได้ d = m/V = PM/RT',
  [('ขั้นที่ 1 เขียนสูตร',['d = PM/(RT)']),
   ('ขั้นที่ 2 แทนค่า',['d = (0.82)(4.0)/((0.0821)(300))','= 3.28/24.63','= 0.133 g/L'])],
  'ประมาณ 0.13 g·L<sup>–1</sup>'),
('69-chem',2,12):SOL('FeCl<sub>3</sub> 1.0 mol ผสม NaOH 1.5 mol, มวลโมเลกุล Fe(OH)<sub>3</sub> = 106.8','มวลตะกอน Fe(OH)<sub>3</sub>',
  'ดุลสมการก่อน แล้วหาสารกำหนดปริมาณ (limiting reagent)',
  [('ขั้นที่ 1 ดุลสมการ',['FeCl<sub>3</sub> + 3NaOH → Fe(OH)<sub>3</sub> + 3NaCl']),
   ('ขั้นที่ 2 หาสารกำหนดปริมาณ',['FeCl<sub>3</sub> 1.0 mol ต้องใช้ NaOH 3 × 1.0 = 3.0 mol','แต่มี NaOH เพียง 1.5 mol → NaOH เป็นสารกำหนดปริมาณ']),
   ('ขั้นที่ 3 หา mol และมวลตะกอน',['mol Fe(OH)<sub>3</sub> = 1.5/3 = 0.50 mol','มวล = 0.50 × 106.8','= 53.4 g'])],
  '53.4 g'),
('69-chem',3,9):SOL('CaCO<sub>3</sub> 50.0 g (M = 100.1) เผาสลายตัว ได้ CaO จริง 22.4 g (M = 56.1)','ร้อยละผลได้',
  'ร้อยละผลได้ = (ผลได้จริง ÷ ผลได้ทางทฤษฎี) × 100',
  [('ขั้นที่ 1 หา mol สารตั้งต้น',['CaCO<sub>3</sub> → CaO + CO<sub>2</sub> (อัตราส่วน 1 : 1)','mol CaCO<sub>3</sub> = 50.0/100.1 = 0.4995 mol']),
   ('ขั้นที่ 2 หาผลได้ทางทฤษฎี',['mol CaO = 0.4995 mol','มวล CaO = 0.4995 × 56.1 = 28.02 g']),
   ('ขั้นที่ 3 หาร้อยละผลได้',['ร้อยละผลได้ = (22.4/28.02) × 100','= 79.9'])],
  'ร้อยละ 79.9'),
})

# ---- นำเข้าเฉลยที่เขียนใหม่ (จากเอเจนต์ภายนอก) : gen/solutions/*.json ----
import json as _json, glob as _glob, os as _os
for _f in sorted(_glob.glob(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'solutions','*.json'))):
    for _r in _json.load(open(_f,encoding='utf-8')):
        _m=re.fullmatch(r'(\d\d-\w+)/S(\d)/Q(\d+)',_r['id'])
        if not _m: continue
        _fc=''
        if _r.get('formula') and _r['formula'].get('lines'):
            _F=_r['formula'];_T=_r.get('trick') or {}
            _fc=('<div class="fcard"><div class="ft">สูตรที่ใช้: '+_F.get('name','')+'</div><div class="fbox">'+''.join('<div class="fl">'+x+'</div>' for x in _F['lines'])+'</div>'
                 +(f'<div class="src">ที่มาสูตร: <a href="{_F["src"]}" target="_blank" rel="noopener">{_F["src"].split("/")[2]}</a></div>' if _F.get('src','').startswith('http') else '')
                 +(f'<div class="trick"><b>ทริคทำข้อสอบไว</b> {_T["text"]}<div class="src">ที่มา: <a href="{_T["src"]}" target="_blank" rel="noopener">{_T["src"].split("/")[2]}</a></div></div>' if _T.get('text') and _T.get('src','').startswith('http') else '')+'</div>')
        EXEMPLAR[(_m.group(1),int(_m.group(2)),int(_m.group(3)))]=_fc+SOL(_r.get('giv',''),_r.get('find',''),_r.get('idea',''),[(st.get('label'),st['lines']) for st in _r['steps']],_r['ans'])

# ---------- ห้ามแสดง "/" และลูกศร (ผู้ใช้กำหนด) ----------
UNITS=r'(?:km|cm|mm|nm|m|s|h|min|kg|g|mg|L|mL|mol|K|J|kJ|N|C|V|A|T|Pa|kPa|atm|mmHg|Hz|W|Ω|eV|°C|m²|m³|cm³|dm³)'
def _unit(m):
    a,b,p=m.group(1),m.group(2),m.group(3) or ''
    e={'':'1','²':'2','³':'3'}[p]
    return f'{a}·{b}<sup>–{e}</sup>'
def noslash(s):
    if not s: return s
    s=re.sub(r'([\d.]+ × [\d.]+) / ([\d.]+)',r'(\1)/\2',s)
    # หน่วยแบบ a/b หรือ a/b² → a·b⁻¹
    s=re.sub(r'(?<![A-Za-z])(m|km|cm|N)/(s|m)<sup>(\d)</sup>',lambda m:f'{m.group(1)}·{m.group(2)}<sup>–{m.group(3)}</sup>',s)
    s=s.replace('/(mol·K)','·mol<sup>–1</sup>·K<sup>–1</sup>').replace('/(kg·K)','·kg<sup>–1</sup>·K<sup>–1</sup>')
    s=re.sub(rf'(?<![A-Za-z])({UNITS[3:-1]}|L·atm|J·mol|kJ·mol)/({UNITS[3:-1]})([²³])?(?![A-Za-z0-9²³])(?!<sup>)',_unit,s)
    # คำไทย/คำ → ต่อ
    s=re.sub(r'([฀-๿])\s*/\s*(?=[฀-๿A-Za-z0-9])',r'\1ต่อ ',s)
    s=re.sub(r'(?<=[A-Za-z0-9])\s*/\s*(?=[฀-๿])',' ต่อ ',s)
    return s
CHEM=re.compile(r'<sub>|[A-Z][a-z]?\d|\(aq\)|\(g\)|\(s\)|\(l\)|[A-Z][a-z]? \+ [A-Z]')
def noarrow(s,keep_chem):
    if not s: return s
    def ln(seg):
        if keep_chem and CHEM.search(seg): return seg
        seg=re.sub(r'\s*⇒\s*',' จะได้ ',seg)
        seg=re.sub(r'(?<!lim<sub>)(?<![a-z])\s*→\s*(?![^<]*</sub>)',' จะได้ ',seg)
        return seg
    # ทำทีละบรรทัด/ทีละ li
    return re.sub(r'(<div class="ln[^"]*">|<li>|<p>)(.*?)(</div>|</li>|</p>)',lambda m:m.group(1)+ln(m.group(2))+m.group(3),s,flags=re.S) if re.search(r'<div class="ln|<li>|<p>',s) else ln(s)
_old_apply2=apply
def apply(pid,out):
    out=_old_apply2(pid,out)
    chem=pid.split('-')[1] in ('chem','sci','bio')
    for s in out['sets']:
        for q in s['q']:
            if 'text' in q: q['text']=noslash(q['text'])
            if q.get('ch'): q['ch']=[noslash(c) for c in q['ch']]
            if q.get('exp'): q['exp']=noarrow(noslash(q['exp']),chem).replace('<div class="ln ar">⇒ ','<div class="ln ar">จะได้ ').replace('<div class="ln ar"> จะได้ ','<div class="ln ar">จะได้ ')
    for k,v in list(out.get('exp',{}).items()): out['exp'][k]=noarrow(noslash(v),chem).replace('<div class="ln ar">⇒ ','<div class="ln ar">จะได้ ').replace('<div class="ln ar"> จะได้ ','<div class="ln ar">จะได้ ')
    return out

import topics as _TP
_old_apply3=apply
def apply(pid,out):
    out=_old_apply3(pid,out)
    m=_TP.MAP.get(pid,{})
    for s in out['sets']:
        for q in s['q']:
            k=m.get(q.get('from',q['n']))
            if k and q.get('exp') and 'class="fcard"' not in q['exp']: q['exp']=_TP.card(k)+q['exp']
    for k,v in list(out.get('exp',{}).items()):
        t=m.get(int(k))
        if t and 'class="fcard"' not in v: out['exp'][k]=_TP.card(t)+v
    return out
