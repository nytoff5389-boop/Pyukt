# สร้างภาพสมองสำหรับหน้า brain.html: ภาพฐาน (ไม่ไฮไลต์) + แผนที่ป้าย (label map) ของ Brodmann area
# จากภาพ Anatomography บน Wikimedia Commons (CC BY-SA 2.1 jp) ที่ใช้มุมกล้องเดียวกัน → ดึงส่วนสีแดงของแต่ละภาพเป็น mask
#   python3 brain_masks.py <dl_dir>
import sys, os, json, numpy as np, cv2
from PIL import Image
DL = sys.argv[1].rstrip('/') + '/'; OUT = os.path.dirname(os.path.abspath(__file__)) + '/../../brain/'; os.makedirs(OUT, exist_ok=True)
S = 1200
def load(f, shift=(0, 0), flip=False):
    im = Image.open(DL + f).convert('RGB')
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if im.size[0] != S: im = im.resize((S, S), Image.LANCZOS)
    a = np.asarray(im).astype(np.int16)
    if shift != (0, 0): a = np.roll(np.roll(a, shift[1], 0), shift[0], 1)
    return a
def redmask(a, minA=150):
    r = a[..., 0] - np.maximum(a[..., 1], a[..., 2])
    m = (r > 70).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, k), cv2.MORPH_CLOSE, k)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)   # ตัดจุดเล็ก ๆ ทิ้ง
    keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > minA: keep[lab == i] = 1
    return keep.astype(bool)
B = (0, 2)   # ชุดภาพ "Brodmann area N lateral.jpg" (600px) เลื่อนให้ตรงกับชุด "BAxx - lateral view.png"
LAT = {'4': ('Brodmann_area_4_lateral.jpg', B), '312': ('BA312_-_Primary_Somatosensory_Cortex_-_lateral_view.png', (0, 0)),
       '9': ('Brodmann_area_9_lateral.jpg', B), '10': ('Brodmann_area_10_lateral.jpg', B), '11': ('Brodmann_area_11_lateral.jpg', B),
       '44': ('Brodmann_area_44_lateral.jpg', B), '45': ('Brodmann_area_45_lateral.jpg', B),
       '22': ('BA22_-_lateral_view.png', (0, 0)), '39': ('BA39_-_lateral_view.png', (0, 0)), '40': ('BA40_-_lateral_view.png', (0, 0)),
       '17': ('BA17_Primary_visual_cortex_-_lateral_view.png', (0, 0))}
MED = {'17': ('BA17_Primary_visual_cortex_-_medial_view.png', (0, 0)), '312': ('BA312_-_Primary_Somatosensory_Cortex_-_medial_view.png', (0, 0)),
       '4': ('Brodmann_area_4_medial.jpg', 'F'), '9': ('Brodmann_area_9_medial.jpg', 'F'), '10': ('Brodmann_area_10_medial.jpg', 'F')}   # ชุด 600px ด้าน medial กลับซ้าย–ขวา
def merge(a0, a1):
    # แทนที่ส่วนสีแดงของ a0 ด้วย a1 (ขยาย mask 4px) แล้ว inpaint สีแดงที่ยังเหลือในร่อง
    import cv2
    a0 = np.asarray(a0, float); a1 = np.asarray(a1, float)
    def red(a, t): return (a[..., 0] - np.maximum(a[..., 1], a[..., 2])) > t
    m = cv2.dilate(red(a0, 30).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    b = a0.copy(); b[m] = a1[m]
    left = cv2.dilate((red(b, 25) & ((b[..., 1] < 120))).astype(np.uint8), np.ones((5, 5), np.uint8))
    b = cv2.inpaint(b.clip(0, 255).astype(np.uint8), left, 4, cv2.INPAINT_TELEA)
    return b.astype(float)
def median_base(files):
    # ค่ามัธยฐานต่อพิกเซลจากหลายภาพชุดเดียวกัน โดยตัดพิกเซลที่เป็นสีแดง (ขยาย 9px) ทิ้ง → ภาพสมองสะอาด ไม่มีคราบไฮไลต์
    st = np.stack([np.asarray(load(f), float) for f in files])
    bad = np.stack([cv2.dilate(((a[..., 0] - np.maximum(a[..., 1], a[..., 2])) > 55).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0 for a in st])
    st[bad] = np.nan
    out = np.nanmedian(st, 0)
    hole = np.isnan(out[..., 0])
    out = np.nan_to_num(out).clip(0, 255).astype(np.uint8)
    if hole.any(): out = cv2.inpaint(out, hole.astype(np.uint8), 4, cv2.INPAINT_TELEA)
    return out.astype(float)
def build(view, D, basepair):
    imgs = {k: load(f, flip=True) if sh == 'F' else load(f, sh) for k, (f, sh) in D.items()}
    masks = {k: redmask(a, 1500 if k == '11' else 150) for k, a in imgs.items()}
    base = median_base(basepair)
    for k, m in masks.items(): print(view, k, int(m.sum()))
    return base.clip(0, 255).astype(np.uint8), masks
lat_base, lat_m = build('lat', LAT, ('BA22_-_lateral_view.png', 'BA39_-_lateral_view.png', 'BA40_-_lateral_view.png', 'BA312_-_Primary_Somatosensory_Cortex_-_lateral_view.png', 'BA17_Primary_visual_cortex_-_lateral_view.png'))
med_base, med_m = build('med', MED, ('BA17_Primary_visual_cortex_-_medial_view.png', 'BA312_-_Primary_Somatosensory_Cortex_-_medial_view.png'))
Image.fromarray(lat_base).save(DL + '../lat_base.png'); Image.fromarray(med_base).save(DL + '../med_base.png')
print('ok')

# ---- 41, 42, 43: ไม่มีภาพไฮไลต์บน Commons → วาดตำแหน่งโดยประมาณตามแผนที่ของ Brodmann (Gray726) ----
#  43 = subcentral area: ปลายล่างของ precentral/postcentral gyrus เหนือ lateral fissure
#  41/42 = transverse temporal (Heschl's) gyri บนผิวบนของ superior temporal gyrus (ส่วนใหญ่อยู่ลึกใน fissure) → แสดงเป็นแถบขอบบนของ STG
bl = lat_base.astype(int); brain = (bl[..., 0] - bl[..., 2]) > 35
m22 = lat_m['22']; top = np.full(S, 10 ** 6)
ys, xs = np.nonzero(m22)
for x in range(S):
    c = ys[xs == x]
    if len(c): top[x] = c.min()
Y, X = np.mgrid[0:S, 0:S]
band = m22 & (Y - top[None, :] < 34)
def lens(cx, rx, dmax):   # รูปเลนส์ตามขอบบนของ STG: ลึกสุดตรงกลาง บางลงที่ปลาย
    u = np.clip(1 - ((X - cx) / rx) ** 2, 0, None)
    return m22 & (Y - top[None, :] < dmax * np.sqrt(u)) & (np.abs(X - cx) < rx)
lat_m['41'] = lens(622, 30, 30)
lat_m['42'] = lens(683, 32, 26) & ~lat_m['41']
poly = np.array([(552, 463), (563, 449), (585, 444), (612, 446), (628, 440), (641, 431), (647, 444), (626, 458), (600, 463), (575, 468)], np.int32)
m43 = np.zeros((S, S), np.uint8); cv2.fillPoly(m43, [poly], 1)
lat_m['43'] = m43.astype(bool) & brain & ~m22
for k in ('41', '42', '43'): print('lat', k, int(lat_m[k].sum()))

# ---- ส่งออก: ภาพฐาน (webp) + label map (PNG, ค่าพิกเซล = ลำดับ area) + กรอบตัดภาพ ----
ORDER = ['4', '312', '9', '10', '11', '44', '45', '22', '39', '40', '17', '41', '42', '43']   # ลำดับหลังทับลำดับก่อน
def export(view, base, M, box):
    x0, y0, x1, y1 = box
    lab = np.zeros((S, S), np.uint8)
    for i, k in enumerate(ORDER):
        if k in M: lab[M[k]] = (i + 1) * 16   # ค่าพิกเซล = (ลำดับ+1)×16 → ทนต่อการปัดค่าสีของเบราว์เซอร์
    Image.fromarray(base[y0:y1, x0:x1]).save(OUT + f'{view}.webp', quality=86)
    Image.fromarray(base[y0:y1, x0:x1]).resize(((x1 - x0) // 4, (y1 - y0) // 4), Image.LANCZOS).save(OUT + f'{view}-t.jpg', quality=78)
    Image.fromarray(lab[y0:y1, x0:x1]).save(OUT + f'{view}-lab.png', optimize=True)
    cen = {}
    for i, k in enumerate(ORDER):
        if k in M and M[k].any():
            yy, xx = np.nonzero(M[k][y0:y1, x0:x1]); j = np.argmin((yy - yy.mean()) ** 2 + (xx - xx.mean()) ** 2)   # จุดในพื้นที่ที่ใกล้จุดศูนย์กลางที่สุด
            cen[k] = [round(xx[j] / (x1 - x0), 4), round(yy[j] / (y1 - y0), 4)]
    return {'w': x1 - x0, 'h': y1 - y0, 'cen': cen}
meta = {'order': ORDER, 'lat': export('lat', lat_base, lat_m, (190, 80, 1110, 720)), 'med': export('med', med_base, med_m, (90, 80, 1010, 720))}
# ---- มุมมอง lobe: ภาพชุด "Cerebrum - X lobe - lateral view.png" (900px, กล้องเดียวกัน) ----
S = 900
LOB = ['frontal', 'parietal', 'temporal', 'occipital']
li = {k: load(f'Cerebrum_-_{k}_lobe_-_lateral_view.png', flip=True) for k in LOB}   # กลับซ้าย–ขวาให้หน้าผากอยู่ซ้ายเหมือนมุม lat
lm = {k: redmask(a) for k, a in li.items()}
lb = merge(li['frontal'], li['parietal']).clip(0, 255).astype(np.uint8)
ORDER = LOB
meta['lobes'] = LOB
meta['lob'] = export('lob', lb, lm, (20, 140, 880, 700))
json.dump(meta, open(OUT + 'meta.json', 'w'))
print(json.dumps(meta)[:400])
