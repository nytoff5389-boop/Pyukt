# ตัดเฉพาะบริเวณรูปจากสไลด์ (รวมรูปทุกชิ้นบนหน้า + ป้ายสั้น ๆ) ตัดแถบหัวข้อ/ข้อความยาวออก
import pymupdf as fitz, sys, json
from PIL import Image, ImageStat
import io
d = fitz.open('/home/user/pyukt/hn-1xvuc/tissues.pdf'); OUT = sys.argv[1]
pages = [int(x) for x in sys.argv[2].split(',')]
res = {}
for pno in pages:
    p = d[pno - 1]; W, H = p.rect.width, p.rect.height
    rich = []
    for info in p.get_image_info():
        r = fitz.Rect(info['bbox']) & p.rect
        if r.width < 30 or r.height < 30 or (r.width > W * .97 and r.height > H * .97): continue
        im = Image.open(io.BytesIO(p.get_pixmap(clip=r, matrix=fitz.Matrix(.5, .5)).tobytes('png'))).convert('L')
        if sum(ImageStat.Stat(im).stddev) < 12: continue      # แถบสีเรียบ (หัวข้อ) ไม่ใช่รูป
        rich.append(r)
    if not rich: print(pno, 'no images'); continue
    c = fitz.Rect(rich[0])
    for r in rich[1:]: c |= r
    for _ in range(2):
        for b in p.get_text('blocks'):
            br = fitz.Rect(b[:4]); t = b[4].strip()
            if not t or len(t) > 45 or br.y0 < H * .12: continue
            if fitz.Rect(c.x0 - 40, c.y0 - 25, c.x1 + 40, c.y1 + 25).intersects(br): c |= br
        for dr in p.get_drawings():
            r = fitz.Rect(dr['rect'])
            if r.width * r.height > W * H * .3 or r.y0 < H * .1: continue
            if fitz.Rect(c.x0 - 25, c.y0 - 25, c.x1 + 25, c.y1 + 25).intersects(r) and r.width < 260 and r.height < 200: c |= r
    c = fitz.Rect(c.x0 - 5, c.y0 - 5, c.x1 + 5, c.y1 + 5) & fitz.Rect(0, 0, W, H * .955)
    z = min(4.0, 2000 / max(c.width, c.height))
    pix = p.get_pixmap(matrix=fitz.Matrix(z, z), clip=c, alpha=False)
    fn = 's%03d.jpg' % pno; pix.save(OUT + fn, jpg_quality=88)
    im = Image.open(OUT + fn); im.thumbnail((360, 360)); im.save(OUT + 's%03d-t.jpg' % pno, quality=78)
    res[pno] = [pix.width, pix.height]; print(pno, pix.width, pix.height, flush=True)
json.dump(res, open(OUT + 'index.json', 'w'))
