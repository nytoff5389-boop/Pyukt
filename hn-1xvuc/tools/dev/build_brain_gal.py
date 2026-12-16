# สร้างแกลเลอรีหน้า brain.html → hn-1xvuc/brain/g/*.webp + brain/gal.json
#   python3 build_brain_gal.py <ns_dir>   (ns_dir มี dl/, info.json, ns.pdf)
import sys, os, json
from PIL import Image, ImageSequence
NS = sys.argv[1].rstrip('/') + '/'; DL = NS + 'dl/'
OUT = os.path.dirname(os.path.abspath(__file__)) + '/../../brain/g/'; os.makedirs(OUT, exist_ok=True)
INFO = json.load(open(NS + 'info.json'))
def info(fn):
    k = fn.replace('_', ' ')
    i = INFO.get(k) or INFO.get(k.replace("'", '’')) or INFO.get(k.replace('.png', '.svg')) or {}
    import html
    return {'lic': i.get('lic', ''), 'by': html.unescape(i.get('artist') or '')[:140], 'page': i.get('page', 'https://commons.wikimedia.org/wiki/File:' + fn)}
def still(fn, slug, w=900):
    im = Image.open(DL + fn).convert('RGB'); im.thumbnail((w, w), Image.LANCZOS)
    im.save(OUT + slug + '.webp', quality=82); return slug + '.webp'
def anim(fn, slug, w=360, maxf=48):
    im = Image.open(DL + fn); fr = [f.convert('RGB') for f in ImageSequence.Iterator(im)]
    st = max(1, -(-len(fr) // maxf)); fr = fr[::st]
    for f in fr: f.thumbnail((w, w), Image.LANCZOS)
    d = im.info.get('duration', 80) * st
    fr[0].save(OUT + slug + '.webp', save_all=True, append_images=fr[1:], duration=d, loop=0, quality=72, method=4)
    return slug + '.webp'
G = {}
def add(key, kind, fn, slug, cap):
    f = (anim if kind == 'a' else still)(fn, slug)
    G.setdefault(key, []).append(dict(f=f, cap=cap, **info(fn)))
A = [  # (area, kind, file, slug, caption)
 ('4', 'a', 'Brodmann_area_4_animation.gif', 'ba4-a', 'BA4 — หมุน 3 มิติ'),
 ('4', 's', 'Precentral_gyrus_-_lateral_view.png', 'precentral', 'Precentral gyrus (ที่อยู่ของ BA4)'),
 ('312', 'a', 'BA312_-_Primary_Somatosensory_Cortex_-_animation.gif', 'ba312-a', 'BA3,1,2 — หมุน 3 มิติ'),
 ('312', 's', 'Postcentral_gyrus_-_lateral_view.png', 'postcentral', 'Postcentral gyrus (ที่อยู่ของ BA3,1,2)'),
 ('41', 's', 'Brodmann_area_41_inside_lateral_sulcus.png', 'ba41-in', 'BA41 บน transverse temporal gyrus (Heschl) — เปิด lateral sulcus ดู'),
 ('41', 's', 'Brodmann_41_42.png', 'ba4142', 'BA41 และ 42'),
 ('41', 's', 'Human_brain_view_on_transverse_temporal_and_insular_gyri_description.JPG', 'heschl-real', 'สมองจริง: ถ่าง lateral sulcus เห็น transverse temporal gyri + insula'),
 ('42', 's', 'Brodmann_area_42_inside_lateral_sulcus.png', 'ba42-in', 'BA42 (auditory association) — ล้อมรอบ BA41'),
 ('42', 's', 'Brodmann_41_42.png', 'ba4142', 'BA41 และ 42'),
 ('17', 'a', 'BA17_Primary_visual_cortex_-_animation.gif', 'ba17-a', 'BA17 — หมุน 3 มิติ (ส่วนใหญ่อยู่ด้าน medial รอบ calcarine sulcus)'),
 ('17', 's', 'BA17_Primary_visual_cortex_-_medial_view.png', 'ba17-med', 'BA17 ด้าน medial'),
 ('22', 'a', 'BA22_-_animation.gif', 'ba22-a', 'BA22 — หมุน 3 มิติ'),
 ('22', 's', 'Brodmann_area_22_inside_lateral_sulcus.png', 'ba22-in', 'BA22 ต่อเนื่องเข้าไปใน lateral sulcus'),
 ('39', 'a', 'BA39_-_animation.gif', 'ba39-a', 'BA39 (angular gyrus) — หมุน 3 มิติ'),
 ('40', 'a', 'BA40_-_animation.gif', 'ba40-a', 'BA40 (supramarginal gyrus) — หมุน 3 มิติ'),
 ('44', 'a', 'Brodmann_area_44_animation.gif', 'ba44-a', 'BA44 (pars opercularis) — หมุน 3 มิติ'),
 ('44', 's', "Broca's_area_-_BA44_and_BA45.png", 'broca', "Broca's area = BA44 + BA45"),
 ('45', 'a', 'Brodmann_area_45_animation.gif', 'ba45-a', 'BA45 (pars triangularis) — หมุน 3 มิติ'),
 ('45', 's', "Broca's_area_-_BA44_and_BA45.png", 'broca', "Broca's area = BA44 + BA45"),
 ('43', 's', 'Brodmann_area_43.png', 'ba43', 'BA43 (primary gustatory) — บริเวณ operculum ลึกลงไปถึง insula'),
 ('43', 's', 'Brodmann_areas_inside_of_lateral_sulcus.png', 'insula-ba', 'Brodmann areas ภายใน lateral sulcus (insula/operculum)'),
 ('9', 'a', 'Brodmann_area_9_animation.gif', 'ba9-a', 'BA9 — หมุน 3 มิติ'),
 ('10', 'a', 'Brodmann_area_10_animation_small.gif', 'ba10-a', 'BA10 (frontopolar) — หมุน 3 มิติ'),
 ('11', 'a', 'Brodmann_area_11_animation.gif', 'ba11-a', 'BA11 (orbitofrontal) — หมุน 3 มิติ'),
 ('11', 's', 'Brodmann_area_11_frontal.jpg', 'ba11-f', 'BA11 มองจากด้านหน้า/ล่าง'),
 ('map', 's', 'Gray726-Brodman.png', 'gray726', 'แผนที่ Brodmann ด้าน lateral (Gray 726)'),
 ('map', 's', 'Gray727-Brodman.png', 'gray727', 'แผนที่ Brodmann ด้าน medial (Gray 727)'),
 ('map', 's', 'Human_brain_lateral_view_description.JPG', 'real-lat', 'สมองจริงด้าน lateral พร้อมชื่อ gyrus/sulcus'),
 ('frontal', 'a', 'Frontal_lobe_animation.gif', 'lobe-f', 'Frontal lobe'),
 ('parietal', 'a', 'Parietal_lobe_animation.gif', 'lobe-p', 'Parietal lobe'),
 ('temporal', 'a', 'Temporal_lobe_animation.gif', 'lobe-t', 'Temporal lobe'),
 ('occipital', 'a', 'Occipital_lobe_animation.gif', 'lobe-o', 'Occipital lobe'),
 ('limbic', 'a', 'Limbic_lobe_animation.gif', 'lobe-l', 'Limbic lobe'),
]
for a in A: add(*a)
# รูปจากชีทแล็บ บทที่ 5 The Nervous I
import pymupdf
d = pymupdf.open(NS + 'ns.pdf')
LAB = [(0, (206, 208, 488, 410), 'ภาพที่ 1 — Lateral view (lobe, sulcus, fissure)'), (0, (179, 458, 488, 690), 'ภาพที่ 2 — หุ่นจำลองด้าน lateral'),
       (1, (167, 84, 561, 379), 'ภาพที่ 3 — หุ่นจำลองผ่าซีก (midsagittal)'), (1, (196, 433, 544, 695), 'ภาพที่ 4 — Lateral ventricle, Corpus callosum, Fourth ventricle')]
for i, (pg, b, cap) in enumerate(LAB):
    pm = d[pg].get_pixmap(clip=pymupdf.Rect(*b), dpi=220)
    im = Image.frombytes('RGB', (pm.width, pm.height), pm.samples); im.thumbnail((1100, 1100), Image.LANCZOS)
    f = f'lab{i + 1}.webp'; im.save(OUT + f, quality=84)
    G.setdefault('lab', []).append({'f': f, 'cap': cap, 'lic': 'ชีทปฏิบัติการ', 'by': 'ปฏิบัติการ บทที่ 5 The Nervous I', 'page': ''})
json.dump(G, open(OUT + '../gal.json', 'w'), ensure_ascii=False, indent=0)
print({k: len(v) for k, v in G.items()})
