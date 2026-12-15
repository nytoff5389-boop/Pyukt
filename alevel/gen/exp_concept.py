# -*- coding: utf-8 -*-
"""เฉลยละเอียดชุดที่ 1 (ต้นฉบับ) ของวิชาเนื้อหา พร้อมลิงก์อ่านเพิ่มและลิงก์ YouTube ต่อข้อ
D = {ข้อ: (แนวคิด, [บรรทัดวิธีคิด], คำตอบ, คำค้น YouTube, คำค้นอ่านเพิ่ม)}
ลิงก์อ่านเพิ่มชี้ไปหน้าค้นหา Wikipedia ภาษาไทย (ถ้าคำค้นเป็นภาษาอังกฤษใช้ en)"""
import json, re
from urllib.parse import quote_plus

def links(yt, rd):
    h = '<div class="xlinks">'
    if rd and rd.startswith('wikt:'):
        w = rd[5:]
        h += f'<a href="https://en.wiktionary.org/w/index.php?search={quote_plus(w)}" target="_blank" rel="noopener">🔗 พจนานุกรม: {w} (Wiktionary)</a>'
    elif rd:
        lang = 'th' if re.search('[ก-๙]', rd) else 'en'
        h += f'<a href="https://{lang}.wikipedia.org/w/index.php?search={quote_plus(rd)}" target="_blank" rel="noopener">🔗 อ่านเพิ่ม: {rd}</a>'
    if yt:
        h += f'<a href="https://www.youtube.com/results?search_query={quote_plus(yt)}" target="_blank" rel="noopener">▶ YouTube: {yt}</a>'
    return h + '</div>'

def X(idea, lines, ans, yt=None, rd=None):
    h = '<div class="sol"><div class="idea"><b>แนวคิด</b> ' + idea + '</div><div class="h">วิธีคิด</div>'
    h += '<div class="stp">' + ''.join('<div class="ln">' + x + '</div>' for x in lines) + '</div>'
    h += '<div class="ans"><b>ตอบ</b> ' + ans + '</div>' + links(yt, rd) + '</div>'
    return h

def save(pid, D):
    fp = f'/home/claude/pyukt/alevel/content/{pid}.json'
    try: C = json.load(open(fp))
    except FileNotFoundError: C = {'exp': {}, 'sets': []}
    C.setdefault('exp', {})
    for k, v in D.items(): C['exp'][str(k)] = X(*v)
    json.dump(C, open(fp, 'w'), ensure_ascii=False)
    print(pid, 'exp', len(C['exp']))
