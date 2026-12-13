#!/usr/bin/env python3
"""Build review/solutions.html: a workbook for external agents to REWRITE step-by-step solutions
in Thai teaching style. Output they return = JSON list -> gen/solutions/<name>.json (imported by gen/patches.py)."""
import json, glob, os, html
D=os.path.dirname(os.path.abspath(__file__)); BASE='https://nytoff5389-boop.github.io/Pyukt/alevel/'
E=html.escape
SUBJ=('math1','math2','phy','chem','sci')
CSS=open(os.path.join(D,'style.css'),encoding='utf-8').read().split('/* v6')[1].split('*/',1)[1]
CSS+="""body{font-family:Sarabun,Tahoma,sans-serif;max-width:1000px;margin:auto;padding:16px;line-height:1.7;color:#111}
.q{border:1px solid #bbb;border-radius:8px;padding:10px 14px;margin:14px 0}.id{font:700 14px monospace;color:#1E3A8A}
.key{background:#e6f7e6;padding:1px 8px;border-radius:4px;font-weight:700}img{max-width:100%;border:1px solid #ddd}
.cur{background:#fafafa;border:1px dashed #999;padding:6px 12px;margin-top:6px}pre{background:#0f172a;color:#e2e8f0;padding:12px;border-radius:8px;overflow:auto;font-size:13px}
h2{border-bottom:3px solid #333;margin-top:36px} .rule li{margin:4px 0} ol.ch li.c{background:#e6f7e6;font-weight:700}"""
GUIDE="""<section id="guide"><h1>สมุดเขียนเฉลยใหม่ (Solution rewrite workbook) — A-Level 2568/2569 คณิต ฟิสิกส์ เคมี วิทย์</h1>
<p><b>งานของคุณ (EN summary for AI agents):</b> Rewrite every solution below so a Thai Grade-12 student can follow it without a tutor,
in the layout used by Thai teaching materials (IPST/สสวท. textbooks and Thai tutor summary sheets): given data → what to find → idea/formula →
<b>วิธีทำ</b> with ONE equation per line (formula first, then substitute numbers, then simplify line by line, continuation lines start with "=") → <b>ตอบ</b>.
Verify every number yourself; if the answer key is wrong, say so in the "flag" field. Write in Thai; keep symbols/units in standard notation.</p>
<h2>กติกาการเขียน (ตามแบบสื่อการสอนไทย)</h2><ol class="rule">
<li><b>โจทย์กำหนด</b>: ดึงตัวเลขพร้อมหน่วยจากโจทย์ แปลงหน่วยให้พร้อมใช้ (°C → K, cm → m, L → m³)</li>
<li><b>สิ่งที่ต้องหา</b>: เขียนเป็นสัญลักษณ์ + คำ</li>
<li><b>แนวคิด</b>: 1–2 ประโยค บอกว่าใช้หลักการ/สูตรอะไร และทำไมเลือกสูตรนั้น</li>
<li><b>วิธีทำ</b>: แบ่งเป็นขั้น มีชื่อขั้นสั้น ๆ เช่น "ขั้นที่ 1 ดุลสมการ"; บรรทัดแรกของแต่ละขั้นเขียน<u>สูตร</u>ก่อน บรรทัดถัดไป<u>แทนค่า</u> แล้วคำนวณทีละบรรทัด บรรทัดต่อเนื่องขึ้นต้นด้วย "= "</li>
<li><b>ห้ามแสดงเครื่องหมาย / และห้ามใช้ลูกศร (→ ⇒) เชื่อมขั้นตอน</b> (ผู้ใช้กำหนด) — เศษส่วนต้องแสดงเป็นเศษส่วนซ้อนเท่านั้น: ในไฟล์ JSON ให้พิมพ์ a/b หรือ (…)/(…) เป็น<u>รหัส</u> ระบบจะแปลงเป็นเศษส่วนซ้อนเสมอ (ดูตัวอย่างในหน้านี้ที่แสดงผลแล้ว); หน่วยใช้ m·s<sup>–1</sup> ไม่ใช้ m/s; เชื่อมขั้นตอนด้วยคำว่า "จะได้" หรือขึ้นบรรทัดใหม่ (ลูกศรใช้ได้เฉพาะสมการเคมีและตัวเชื่อม p → q ในตรรกศาสตร์)</li>
<li>รากที่สองเขียน √(…); ยกกำลังใช้ &lt;sup&gt; หรือ ² ³; ห้อยใช้ &lt;sub&gt;; ลบใช้ "–"</li>
<li><b>สูตรที่ใช้ + ทริคทำข้อสอบไว</b>: ทุกข้อให้ระบุสูตรหลักที่ใช้ และทริค/ทางลัดที่ใช้ทำข้อสอบได้เร็ว <u>ทริคต้องมีอยู่จริงและมีแหล่งอ้างอิง</u> (ห้ามคิดขึ้นเอง) ใส่ URL ที่เปิดได้จริง เช่น หนังสือ OpenStax, Wikipedia, สสวท., เว็บติวที่น่าเชื่อถือ ถ้าหาแหล่งไม่ได้ให้เว้นว่าง</li>
<li>ข้อความหมายเหตุ (เหตุผลตัดคำตอบ, ข้อควรระวัง) ใส่ในวงเล็บเป็นบรรทัดแยก</li>
<li>ข้อปรนัยแนวเลือกข้อความถูก/ผิด ให้ตรวจทีละตัวเลือก (ก. ✔/✘ เพราะ…)</li>
<li><b>ตอบ</b>: ค่าสุดท้ายพร้อมหน่วย (และเลขตัวเลือกถ้าเป็นปรนัย)</li></ol>
<h2>รูปแบบไฟล์ที่ต้องส่งกลับ (JSON)</h2>
<pre>[
  {"id": "69-math1/S2/Q1",
   "giv": "ปกติวิ่ง 30 นาที ด้วยอัตรา x นาที/km ...",
   "find": "เวลาที่ต้องใช้เพิ่ม",
   "idea": "ระยะทาง = เวลา ÷ อัตรา ...",
   "steps": [ {"label": "ขั้นที่ 1 ตั้งสมการ", "lines": ["30/x – 30/(x + 1) = 1"]},
              {"label": "ขั้นที่ 2 แก้สมการ", "lines": ["30 = x² + x", "x² + x – 30 = 0", "(x + 6)(x – 5) = 0", "x = 5"]} ],
   "ans": "6 นาที",
   "formula": {"name": "สมการกำลังสอง", "lines": ["ax² + bx + c = 0", "x = (–b ± √(b² – 4ac))/(2a)"], "src": "https://en.wikipedia.org/wiki/Quadratic_formula"},
   "trick": {"text": "ลองแยกตัวประกอบก่อน ...", "src": "https://..."},
   "flag": ""   // ถ้าพบว่าเฉลย/โจทย์ผิด อธิบายที่นี่ เช่น "key ควรเป็นข้อ 3 เพราะ ..."
  }
]</pre>
<p>ID ใช้รูปแบบ <code>&lt;ปี&gt;-&lt;วิชา&gt;/S&lt;ชุด&gt;/Q&lt;ข้อ&gt;</code> ตามที่แสดงในแต่ละข้อด้านล่าง (S1 = ข้อสอบจริงจากภาพ)</p>
<h2>ตัวอย่างเฉลยที่เขียนตามแบบแล้ว</h2>
{EX}
</section>"""
def keytxt(q):
    k=q['key']
    if k=='FREE' or k==['FREE']: return 'FREE'
    if q['t']=='sub': return ' / '.join(f"{i+1}) "+('FREE' if kk=='FREE' or kk[0]=='FREE' else ('ใช่' if kk[0]=='1' else 'ไม่ใช่')) for i,kk in enumerate(k))
    seen=[];[seen.append(x) for x in k if x not in seen]
    return ' หรือ '.join(str(int(x)) if isinstance(x,float) and x==int(x) else str(x) for x in seen)
def block(pid,s,q,groups):
    qid=f"{pid}/S{s['n']}/Q{q['n']}"; h=[f'<div class="q" id="{qid}"><div class="id">{qid}</div>']
    if q.get('text'): h.append(f"<p><b>{q['n']}.</b> {q['text']}</p>")
    for p in q.get('img',[]): h.append(f'<p><img loading="lazy" src="{BASE}{p}" alt="{qid}"><br><a href="{BASE}{p}">{BASE}{p}</a></p>')
    if q.get('ch'): h.append('<ol class="ch">'+''.join(f'<li class="{"c" if str(i+1) in q["key"] else ""}">{c}</li>' for i,c in enumerate(q['ch']))+'</ol>')
    h.append(f'<div>เฉลย (key): <span class="key">{E(keytxt(q))}</span></div>')
    h.append(f'<div class="cur"><b>เฉลยปัจจุบัน (ให้เขียนใหม่):</b>{q.get("exp","")}</div></div>')
    return ''.join(h)
ex=[];body=[]
for f in sorted(glob.glob(os.path.join(D,'data','6*.json'))):
    d=json.load(open(f,encoding='utf-8'))
    if d['s'] not in SUBJ: continue
    body.append(f'<h2 id="{d["id"]}">{E(d["name"])} 25{d["y"]} ({d["id"]})</h2>')
    for s in d['sets']:
        body.append(f'<h3>ชุดที่ {s["n"]}</h3>')
        for q in s['q']:
            body.append(block(d['id'],s,q,d['groups']))
            if 'class="kv"' in q.get('exp','') and len(ex)<4: ex.append(block(d['id'],s,q,d['groups']).replace('เฉลยปัจจุบัน (ให้เขียนใหม่)','ตัวอย่างที่ถูกแบบ'))
toc='<p>'+' · '.join(f'<a href="#{os.path.basename(f)[:-5]}">{os.path.basename(f)[:-5]}</a>' for f in sorted(glob.glob(os.path.join(D,'data','6*.json'))) if os.path.basename(f)[3:-5] in SUBJ)+'</p>'
page=f'<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Solution rewrite workbook</title><style>{CSS}</style><script>'+open(os.path.join(D,'mathify.js'),encoding='utf-8').read().replace('</','<\\/')+'</script></head><body>'+GUIDE.replace('{EX}',''.join(ex))+toc+''.join(body)+'</body></html>'
open(os.path.join(D,'review','solutions.html'),'w',encoding='utf-8').write(page)
print('ok',len(page))
