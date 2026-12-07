# สร้าง img_data.js (BIMGS) สำหรับหน้ากระดูก/กล้ามเนื้อ: รูปจากสไลด์/สมุด (map.json จาก mapimgs.py) + รูปจาก Commons (cfill.json จาก cfill.py)
#   python3 build_bimgs.py <scratch_dir>   (ต้องมี bimg/, map.json, cfill.json, topics.json ใน scratch_dir)
import json, sys, os, shutil, subprocess, time, urllib.parse
from PIL import Image, ImageSequence
SP = sys.argv[1].rstrip('/') + '/'
D = os.path.dirname(os.path.abspath(__file__)) + '/../../'
OUT = D + 'bimg/'; os.makedirs(OUT, exist_ok=True)
M = json.load(open(SP + 'map.json')); C = json.load(open(SP + 'cfill.json')) if os.path.exists(SP + 'cfill.json') and not os.environ.get('NOC') else {}
T = json.load(open(SP + 'topics.json')); TI = {t['id']: t for t in T}
MDATA_SEC = {}
for t in T:
    if t['kind'] == 'mus': MDATA_SEC.setdefault(t.get('sec'), []).append(t['id'])
UA = 'anatomy-study-site/1.0 (educational; contact via site)'


def slide_item(it, t):
    f = it['f']
    if not os.path.exists(OUT + f + '.jpg'):
        shutil.copy(SP + 'bimg/' + f + '.jpg', OUT + f + '.jpg'); shutil.copy(SP + 'bimg/' + f + '-t.jpg', OUT + f + '-t.jpg')
    cap = it.get('cap') or ''
    return {'src': 'bimg/%s.jpg' % f, 'th': 'bimg/%s-t.jpg' % f, 'cap': cap, 'from': it['src'], 'pg': it['pg']}


def commons_item(tid, c, t):
    fn = 'c-' + tid.replace('_', '-'); gif = c['title'].lower().endswith('.gif'); ext = '.gif' if gif else '.jpg'
    if not os.path.exists(OUT + fn + ('.webp' if gif else ext)):
        raw = SP + 'craw/' + fn; os.makedirs(SP + 'craw', exist_ok=True)
        if not os.path.exists(raw) or os.path.getsize(raw) < 5000:
            u = 'https://commons.wikimedia.org/w/thumb.php?' + urllib.parse.urlencode({'f': c['title'].replace(' ', '_'), 'w': c['w'] if c['title'].lower().endswith('.gif') else min(c['w'], 1600)})
            for k in range(5):
                r = subprocess.run(['curl', '-sS', '-A', UA, '-o', raw, '-w', '%{http_code} %{content_type}', u], capture_output=True, text=True)
                if r.stdout.startswith('200') and 'image' in r.stdout: break
                print('  retry', r.stdout, c['title'], flush=True); time.sleep(10 * (k + 1))
            else:
                return None
            time.sleep(1)
        im = Image.open(raw)
        if gif:   # ภาพหมุน 3D แบบเคลื่อนไหว: เก็บไฟล์ GIF เดิม ทำ thumbnail จากเฟรมแรก
            frames, durs = [], []; n = getattr(im, 'n_frames', 1); stepf = max(1, n // 48)   # GIF ใหญ่มาก → แปลงเป็น animated WebP 520px ≤ ~60 เฟรม
            for k, f in enumerate(ImageSequence.Iterator(im)):
                if k % stepf: continue
                fr = f.convert('RGBA'); bg = Image.new('RGB', fr.size, (255, 255, 255)); bg.paste(fr, mask=fr.split()[3]); bg.thumbnail((520, 520)); frames.append(bg); durs.append(max(40, f.info.get('duration', 80) * stepf))
            frames[0].save(OUT + fn + '.webp', save_all=True, append_images=frames[1:], duration=durs, loop=0, quality=72, method=4)
            im.seek(0); im = im.convert('RGBA'); bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3])
            bg.thumbnail((220, 220)); bg.save(OUT + fn + '-t.jpg', quality=74); im = None
        elif im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA'); bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3]); im = bg
        elif True: im = im.convert('RGB')
        if im is not None:
          im.thumbnail((1600, 1600)); im.save(OUT + fn + '.jpg', quality=84)
          im.thumbnail((220, 220)); im.save(OUT + fn + '-t.jpg', quality=74)
    title = c['title'].rsplit('.', 1)[0]
    return {'src': 'bimg/%s%s' % (fn, '.webp' if gif else ext), 'th': 'bimg/%s-t.jpg' % fn, 'cap': ('ภาพหมุน 3D: ' if gif else '') + title + ' (ภาพจำลอง 3D ไฮไลต์ตำแหน่ง)' if 'anatomograph' in (c['artist'] + c['title']).lower() or 'bodyparts3d' in c['artist'].lower() or 'database' in c['artist'].lower() or 'life science' in c['artist'].lower() else title,
            'by': c['artist'] or 'Wikimedia Commons', 'lic': c['lic'], 'url': c['page'], 'from': 'Wikimedia Commons'}


out = {}
for t in T:
    L = [slide_item(it, t) for it in M.get(t['id'], [])]
    c = C.get(t['id'])
    if c:
        ci = commons_item(t['id'], c, t)
        if ci: L.insert(1 if L else 0, ci)       # รูปภายนอกเป็นรูปที่ 2 (รูปแรกยังเป็นของสไลด์/สมุด)
    out[t['id']] = L
# หมวดกล้ามเนื้อที่หน้าสไลด์ไม่มีรูป → รวมรูปแรกของกล้ามเนื้อในหมวด
EXTRA = {'m-all': ['e1-02', 'e2-17'], 'mtypes': ['e1-05']}
for t in T:
    if out[t['id']]: continue
    if t['id'] in EXTRA:
        out[t['id']] = [slide_item({'f': f, 'pg': '%s:%d' % (f[1], int(f[3:])), 'src': 'สไลด์ระบบกล้ามเนื้อ EP.%s หน้า %d' % (f[1], int(f[3:]))}, t) for f in EXTRA[t['id']]]
        continue
    seen, L = set(), []
    for mid in MDATA_SEC.get(t['id'], []):
        for it in out.get(mid, [])[:1]:
            if it['src'] in seen: continue
            seen.add(it['src']); L.append(dict(it, cap=it['cap'] or TI[mid]['en']))
    out[t['id']] = L[:10]
js = ('// รูปประกอบหน้ากระดูก/กล้ามเนื้อ (ทุกหัวข้อ ยกเว้นท่าทาง) — สร้างด้วย tools/dev/build_bimgs.py\n'
      '// รูปจากสมุดสรุป Anatomy เล่ม 2 / สไลด์ระบบกล้ามเนื้อ EP.1–2 (pg = หน้าที่เปิดได้) + รูปเสริมจาก Wikimedia Commons (by/lic/url)\n'
      'export const BIMGS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('],"', '],\n"') + ';\n')
open(D + 'img_data.js', 'w', encoding='utf-8').write(js)
print('topics', len(out), 'empty', [k for k, v in out.items() if not v], 'commons', sum(1 for v in out.values() for x in v if x.get('url')))
