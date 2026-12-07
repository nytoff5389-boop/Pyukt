# จับคู่รูปที่ตัดจากสไลด์/สมุด (figx.py) กับแต่ละหัวข้อ กระดูก/กล้ามเนื้อ ตาม pg ของหัวข้อ
#   python3 mapimgs.py <bidx.json> <topics.json> <out.json>
# topics.json = [{id, en, th, pg:[...]}] (ดึงจาก data.js/data_m.js ด้วย node)
import json, re, sys
idx = json.load(open(sys.argv[1])); T = json.load(open(sys.argv[2]))
SKIP = {'e1-21', 'e2-06', 'nb-03-1', 'nb-10-3', 'e1-23'}   # รูปที่ไม่ใช่ภาพประกอบ (ข้อความล้วน/กรอบวิดีโอว่าง/ภาพคน)
GEN = {'bone', 'bones', 'muscle', 'muscles', 'the', 'of', 'and', 'm', 'group', 'joint', 'joints', 'process', 'part', 'parts'}
BOOKT = {'1': 'สไลด์ระบบกล้ามเนื้อ EP.1', '2': 'สไลด์ระบบกล้ามเนื้อ EP.2'}


def words(s):
    return [w for w in re.findall(r'[a-z]{3,}', s.lower()) if w not in GEN]


def stem(w):
    return w[:6] if len(w) > 6 else w


out = {}
for t in T:
    kw = {stem(w) for w in words(t['en'])}
    res = []
    for ref in t['pg']:
        s = str(ref)
        if ':' in s:
            ep, n = s.split(':')
            for it in idx.get(s, []):
                if it['f'] in SKIP: continue
                res.append((0, {'f': it['f'], 'pg': s, 'cap': '', 'src': BOOKT.get(ep, '') + ' หน้า ' + n}))
        else:
            for it in idx.get('nb:' + s, []):
                if it['f'] in SKIP: continue
                txt = (it['cap'] + ' ' + it['near']).lower()
                score = sum(1 for k in kw if k in txt)
                res.append((-score, {'f': it['f'], 'pg': int(s), 'cap': it['cap'], 'src': 'สมุดสรุป Anatomy เล่ม 2 หน้า ' + s, 'm': score}))
    seen, L = set(), []
    nb = [r for r in res if 'm' in r[1]]
    if nb and any(r[1]['m'] for r in nb):
        nb = sorted([r for r in nb if r[1]['m']], key=lambda r: r[0])   # มีรูปที่คำบรรยายตรงชื่อ → ใช้เฉพาะรูปนั้น
    else:
        fp = nb[0][1]['pg'] if nb else None
        nb = [r for r in nb if r[1]['pg'] == fp][:3]                      # ไม่ตรงชื่อ → รูปบนหน้าแรกที่อ้างถึง
    for _, it in [r for r in res if 'm' not in r[1]] + nb:
        if it['f'] in seen: continue
        seen.add(it['f']); it.pop('m', None); L.append(it)
    out[t['id']] = L[:6]
json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False, indent=0)
print('topics', len(out), 'empty', [k for k, v in out.items() if not v])
print({n: sum(1 for v in out.values() if len(v) == n) for n in range(7)})
