# ตัดรูปประกอบจากสไลด์/สมุด สำหรับหน้ากระดูก-กล้ามเนื้อ → bimg/*.jpg + index JSON
#   python3 figx.py <out_dir> <index.json>
# สไลด์กล้ามเนื้อ (muscle_ep1/2.pdf): ตัดบริเวณรูปทั้งหน้า (รวมป้ายชื่อในรูป) 1 ไฟล์ต่อหน้า
# สมุดกระดูก (notebook.pdf): ตัดทีละรูป (รวมรูปที่วางชิดกัน) พร้อมคำบรรยาย "จากรูป …" ที่อยู่ข้าง ๆ
import pymupdf as fitz, sys, json, io, os
from PIL import Image, ImageStat
H = os.path.dirname(os.path.abspath(__file__)) + '/../../'
OUT, IDX = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
MAXPX = 1600


def rich(p, r):
    im = Image.open(io.BytesIO(p.get_pixmap(clip=r, matrix=fitz.Matrix(.5, .5)).tobytes('png'))).convert('L')
    return sum(ImageStat.Stat(im).stddev) >= 12


def save(p, c, fn):
    z = min(4.0, MAXPX / max(c.width, c.height))
    pix = p.get_pixmap(matrix=fitz.Matrix(z, z), clip=c, alpha=False)
    pix.save(OUT + fn + '.jpg', jpg_quality=82)
    im = Image.open(OUT + fn + '.jpg'); im.thumbnail((220, 220)); im.save(OUT + fn + '-t.jpg', quality=74)
    return [pix.width, pix.height]


def groups(rs, gap):
    rs = [fitz.Rect(r) for r in rs]; ch = True
    while ch:
        ch = False
        for i in range(len(rs)):
            for j in range(i + 1, len(rs)):
                a = rs[i]
                if fitz.Rect(a.x0 - gap, a.y0 - gap, a.x1 + gap, a.y1 + gap).intersects(rs[j]):
                    rs[i] = a | rs[j]; rs.pop(j); ch = True; break
            if ch: break
    return sorted(rs, key=lambda r: (round(r.y0 / 40), r.x0))


idx = {}
# ---------- สไลด์กล้ามเนื้อ ----------
for ep, pdf in (('1', 'muscle_ep1.pdf'), ('2', 'muscle_ep2.pdf')):
    d = fitz.open(H + pdf)
    for pno in range(1, len(d) + 1):
        p = d[pno - 1]; W, Hh = p.rect.width, p.rect.height
        rs = [fitz.Rect(i['bbox']) & p.rect for i in p.get_image_info()]
        rs = [r for r in rs if r.width >= 30 and r.height >= 30 and not (r.width > W * .97 and r.height > Hh * .97) and rich(p, r)]
        if not rs: continue
        c = fitz.Rect(rs[0])
        for r in rs[1:]: c |= r
        for _ in range(2):
            for b in p.get_text('blocks'):
                br = fitz.Rect(b[:4]); t = b[4].strip()
                if not t or len(t) > 45 or br.y0 < Hh * .12: continue
                if fitz.Rect(c.x0 - 40, c.y0 - 25, c.x1 + 40, c.y1 + 25).intersects(br): c |= br
            for dr in p.get_drawings():
                r = fitz.Rect(dr['rect'])
                if r.width * r.height > W * Hh * .3 or r.y0 < Hh * .1: continue
                if fitz.Rect(c.x0 - 25, c.y0 - 25, c.x1 + 25, c.y1 + 25).intersects(r) and r.width < 260 and r.height < 200: c |= r
        c = fitz.Rect(c.x0 - 5, c.y0 - 5, c.x1 + 5, c.y1 + 5) & fitz.Rect(0, 0, W, Hh * .955)
        if c.width < 60 or c.height < 50: continue
        title = ' '.join(b[4].strip().replace('\n', ' ') for b in p.get_text('blocks') if b[1] < Hh * .2)[:120]
        fn = 'e%s-%02d' % (ep, pno)
        idx[ep + ':' + str(pno)] = [{'f': fn, 'wh': save(p, c, fn), 'title': title, 'text': p.get_text()[:1500]}]
        print(fn, flush=True)

# ---------- สมุดกระดูก ----------
d = fitz.open(H + 'notebook.pdf')
for pno in range(3, len(d) + 1):
    p = d[pno - 1]; W, Hh = p.rect.width, p.rect.height
    rs = [fitz.Rect(i['bbox']) & p.rect for i in p.get_image_info()]
    rs = [r for r in rs if r.width >= 45 and r.height >= 45 and rich(p, r)]
    blocks = [(fitz.Rect(b[:4]), b[4].strip().replace('\n', ' ')) for b in p.get_text('blocks') if b[4].strip()]
    out = []
    for k, g in enumerate(groups(rs, 12)):
        # คำบรรยาย: บล็อก "จากรูป" ที่อยู่ขวาหรือใต้รูป ใกล้ที่สุด
        cands = []
        for br, t in blocks:
            if not t.startswith('จากรูป'): continue
            right = br.x0 >= g.x1 - 20 and br.y0 < g.y1 and br.y1 > g.y0 - 30
            below = br.y0 >= g.y1 - 10 and br.y0 - g.y1 < 60 and br.x0 < g.x1 and br.x1 > g.x0
            if right or below: cands.append((abs(br.x0 - g.x1) + abs(br.y0 - g.y0) if right else br.y0 - g.y1, br, t))
        cap = ''
        if cands:
            cands.sort(key=lambda x: x[0]); br0 = cands[0][1]; cap = cands[0][2]
            # ต่อบรรทัดถัดไปที่อยู่ในคอลัมน์เดียวกัน (คำบรรยายยาวหลายบล็อก)
            for br, t in sorted(blocks, key=lambda x: x[0].y0):
                if br.y0 > br0.y1 - 2 and br.y0 - br0.y1 < 14 and abs(br.x0 - br0.x0) < 8 and not t.startswith('จากรูป'):
                    cap += ' ' + t; br0 = br
        near = ' '.join(t for br, t in blocks if fitz.Rect(g.x0 - 30, g.y0 - 40, g.x1 + 30, g.y1 + 20).intersects(br))
        c = fitz.Rect(g.x0 - 3, g.y0 - 3, g.x1 + 3, g.y1 + 3) & p.rect
        fn = 'nb-%02d-%d' % (pno, k + 1)
        out.append({'f': fn, 'wh': save(p, c, fn), 'cap': cap[:400], 'near': near[:500]})
    idx['nb:' + str(pno)] = out
    print('nb', pno, len(out), flush=True)
json.dump(idx, open(IDX, 'w'), ensure_ascii=False, indent=0)
