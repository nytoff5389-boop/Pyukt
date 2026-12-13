#!/usr/bin/env python3
"""Build static audit pages (alevel/review/*.html) from data/*.json so external
reviewers / AI agents can check every question, key and explanation."""
import json, glob, os, html
BASE = 'https://nytoff5389-boop.github.io/Pyukt/alevel/'
D = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(D, 'review'); os.makedirs(OUT, exist_ok=True)
E = html.escape
CSS = """body{font-family:Sarabun,Tahoma,sans-serif;max-width:980px;margin:auto;padding:16px;line-height:1.6;color:#111}
h1{font-size:24px}h2{border-bottom:3px solid #333;margin-top:40px}h3{background:#eef;padding:4px 8px}
.q{border:1px solid #ccc;border-radius:8px;padding:10px 14px;margin:12px 0}.id{font:600 13px monospace;color:#555}
.key{background:#e6f7e6;padding:2px 8px;border-radius:4px;font-weight:700}.ok{color:#080;font-weight:700}
ol.ch{margin:4px 0}ol.ch li.c{background:#e6f7e6;font-weight:700}img{max-width:100%;border:1px solid #ddd}
.exp{background:#fafafa;border-left:4px solid #888;padding:4px 10px;margin-top:6px}.meta{font-size:13px;color:#666}
table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px 8px}code{background:#f3f3f3}"""
GUIDE = """<section id="guide"><h2>คำแนะนำสำหรับผู้ตรวจ (Instructions for reviewers / AI agents)</h2>
<p><b>EN:</b> This page lists every question of a Thai A-Level practice paper (TCAS 2568/2569) with its answer key and step-by-step explanation.
Set 1 = original official ทปอ. paper (question is an image crop; the official key is from the answer page of the PDF).
Sets 2–5 = modified variants written by an AI; field <code>from</code> = the original question it is modelled on.
Please check: (1) the key is mathematically/factually correct, (2) exactly one choice is correct for <code>mc</code>,
(3) the explanation is correct and consistent with the key, (4) numerical answers (<code>num</code>) are exact, (5) the question text is unambiguous.</p>
<p>Choice numbering: choices are numbered 1..5 in the order shown; <b>key</b> is the choice number (or the numeric value for <code>num</code>).
<code>sub</code> = yes/no sub-items (1 = ใช่/yes, 2 = ไม่ใช่/no). <code>FREE</code> = the official body awarded the point to everyone.</p>
<p><b>Report format</b> (one line per issue):<br><code>ID | ปัญหา (key wrong / ambiguous / explanation error / typo) | ค่าที่ถูกต้อง | เหตุผลสั้น ๆ</code><br>
e.g. <code>69-math1/S2/Q7 | key wrong | 3 | 2x+1=7 gives x=3, not 4</code></p>
<p>Raw machine-readable data: <code>data/&lt;paper&gt;.json</code> in the same site.</p></section>"""

def keytxt(q):
    k = q['key']
    if k == 'FREE' or k == ['FREE']: return 'FREE (ฟรีทุกคน)'
    if q['t'] == 'sub':
        return ' / '.join(f"{i+1}) {'ใช่' if kk[0]=='1' else 'ไม่ใช่'}" if kk != 'FREE' and kk[0] != 'FREE' else f"{i+1}) FREE" for i, kk in enumerate(k))
    seen = []
    [seen.append(x) for x in k if x not in seen]
    return ' หรือ '.join(str(int(x)) if isinstance(x, float) and x == int(x) else str(x) for x in seen)

def qblock(pid, s, q, groups):
    qid = f"{pid}/S{s['n']}/Q{q['n']}"
    h = [f'<div class="q" id="{E(qid)}"><div class="id">{E(qid)} · type={q["t"]}' + (f' · from=Q{q["from"]}' if q.get('from') else '') + '</div>']
    if q.get('g') and q['g'] in groups:
        g = groups[q['g']]
        h.append('<div class="meta">บทอ่าน/ข้อมูลร่วม (shared passage ' + E(q['g']) + '):</div>')
        for p in (g if isinstance(g, list) else [g]):
            h.append(f'<img loading="lazy" src="{BASE}{E(p)}" alt="passage {E(q["g"])}">' if str(p).startswith('img/') else f'<p>{E(str(p))}</p>')
    if q.get('pass'):
        h.append('<div class="meta">ข้อความที่ใช้ร่วมกัน:</div><blockquote>' + q['pass'] + '</blockquote>')
    if q.get('text'):
        h.append(f'<p><b>{q["n"]}.</b> {q["text"].replace(chr(10), "<br>")}</p>')
    if q.get('fig'):
        h.append('<div class="fig">' + q['fig'] + '</div>')
    for p in q.get('img', []):
        h.append(f'<p><a href="{BASE}{E(p)}">{BASE}{E(p)}</a><br><img loading="lazy" src="{BASE}{E(p)}" alt="question {q["n"]}"></p>')
    if q.get('imgsrc'):
        h.append(f'<div class="meta">image source: {E(q["imgsrc"])}</div>')
    if q.get('ch'):
        h.append('<ol class="ch">' + ''.join(f'<li class="{"c" if str(i+1) in q["key"] else ""}">{c}</li>' for i, c in enumerate(q['ch'])) + '</ol>')
    h.append(f'<div>คำตอบ (key): <span class="key">{E(keytxt(q))}</span></div>')
    if q.get('exp'):
        h.append(f'<div class="exp"><b>เฉลยละเอียด:</b> {q["exp"]}</div>')
    h.append('</div>')
    return ''.join(h)

def page(title, body):
    return f'<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(title)}</title><link rel="stylesheet" href="../paper-fonts.css"><style>{CSS}</style><script>'+open(os.path.join(D,'mathify.js'),encoding='utf-8').read().replace('</','<\\/')+f'</script></head><body>{body}</body></html>'

rows = []
for f in sorted(glob.glob(os.path.join(D, 'data', '6*.json'))):
    d = json.load(open(f, encoding='utf-8'))
    pid = d['id']; nq = sum(len(s['q']) for s in d['sets'])
    body = [f'<p><a href="index.html">← รายการทั้งหมด</a></p><h1>ตรวจทาน: {E(d["name"])} A-Level 25{d["y"]} ({pid})</h1>',
            f'<p class="meta">แหล่งต้นฉบับ: <a href="{E(d["src"]["url"])}">{E(d["src"]["name"])}</a> · เวลา {d["time"]} นาที · {len(d["sets"])} ชุด · {nq} ข้อ · raw: <a href="../data/{pid}.json">data/{pid}.json</a></p>',
            GUIDE, '<p>' + ' · '.join(f'<a href="#{pid}-S{s["n"]}">ชุด {s["n"]} ({len(s["q"])} ข้อ)</a>' for s in d['sets']) + '</p>']
    for s in d['sets']:
        body.append(f'<h2 id="{pid}-S{s["n"]}">ชุดที่ {s["n"]} — {E(s.get("desc", ""))}</h2>')
        body += [qblock(pid, s, q, d['groups']) for q in s['q']]
    open(os.path.join(OUT, pid + '.html'), 'w', encoding='utf-8').write(page(f'Review {pid}', ''.join(body)))
    rows.append(f'<tr><td><a href="{pid}.html">{pid}</a></td><td>{E(d["name"])}</td><td>25{d["y"]}</td><td>{len(d["sets"])}</td><td>{nq}</td></tr>')
idx = ('<h1>A-Level 2568/2569 — หน้าตรวจทานโจทย์และเฉลย (Audit pages)</h1>' + GUIDE +
       '<table><tr><th>Paper</th><th>วิชา</th><th>ปี</th><th>ชุด</th><th>ข้อรวม</th></tr>' + ''.join(rows) + '</table>')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(page('A-Level review index', idx))
print('wrote', len(rows), 'papers')
