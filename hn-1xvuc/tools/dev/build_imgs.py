import json, os, re, hashlib
from PIL import Image

SP = '/tmp/claude-0/-home-user-px5/e455ab95-9ae1-5645-a207-3556ba250b90/scratchpad/'
OUT = '/home/user/pyukt/hn-1xvuc/timg/'
os.makedirs(OUT, exist_ok=True)
info = json.load(open(SP + 'allinfo.json'))

# หัวข้อ -> [(ชื่อไฟล์บน Commons, คำบรรยาย)]
PLAN = {
    'nail': [
        ('Blausen 0406 FingerNailAnatomy.png', 'กายวิภาคของเล็บ ภาพตัดตามยาวปลายนิ้ว (nail plate, nail bed, lunula, cuticle, nail root)'),
    ],
    'e-ssq': [
        ('Simple squamous epithelium -- Smart-Servier.jpg', 'Simple squamous epithelium — เซลล์แบนเรียงชั้นเดียว (ภาพวาด)'),
        ('Epithelial Tissues Simple Squamous Epithelium (41722161301).jpg', 'Simple squamous epithelium ใต้กล้องจุลทรรศน์ (มองจากด้านบน)'),
        ('403 Epithelial Tissue.jpg', 'เปรียบเทียบรูปร่างเซลล์เยื่อบุผิว squamous · cuboidal · columnar'),
    ],
    'e-scu': [
        ('Simple cuboidal epithelium -- Smart-Servier.jpg', 'Simple cuboidal epithelium — เซลล์ทรงลูกบาศก์ชั้นเดียว (ภาพวาด)'),
        ('Epithelial Tissues Simple Cuboidal Epithelium (39914419200).jpg', 'Simple cuboidal epithelium ใต้กล้องจุลทรรศน์ (ท่อไต)'),
        ('403 Epithelial Tissue.jpg', 'เปรียบเทียบรูปร่างเซลล์เยื่อบุผิว squamous · cuboidal · columnar'),
    ],
    'e-sqnk': [
        ('Stratified squamous epithelium -- Smart-Servier.jpg', 'Stratified squamous epithelium — เซลล์หลายชั้น ชั้นบนสุดแบน (ภาพวาด)'),
        ('Epithelial Tissues Stratified Squamous Epithelium (40230838950).jpg', 'Stratified squamous non-keratinizing epithelium ใต้กล้องจุลทรรศน์ — บุผิวหลายชั้นรอบช่องว่าง (ชนิดชื้น)'),
        ('Histology of stratified squamous non keratinised epithelium.jpg', 'ภาพวาดจากกล้องจุลทรรศน์: ชั้นล่าง columnar → กลาง polygonal → บนสุด squamous'),
    ],
    'e-scub': [
        ('Epithelium-cuboidal strat1.jpg', 'Stratified cuboidal epithelium ใต้กล้องจุลทรรศน์ (ท่อต่อม)'),
        ('Epithelium-cuboidal strat2.jpg', 'Stratified cuboidal epithelium — เซลล์ทรงลูกบาศก์ 2–3 ชั้นล้อมรอบช่องท่อ'),
    ],
    'e-scol': [
        ('Stratified columnar epithelium 1 -- Smart-Servier.png', 'Stratified columnar epithelium — ชั้นบนสุดเป็นเซลล์ทรงสูง (ภาพวาด)'),
        ('Epithelium-columnar strat2.jpg', 'Stratified columnar epithelium ใต้กล้องจุลทรรศน์'),
    ],
    'c-loose': [
        ('Connective Tissue Loose Aerolar (41743649122).jpg', 'Loose (areolar) connective tissue ใต้กล้องจุลทรรศน์ — เส้นใยและเซลล์อยู่หลวม ๆ'),
        ('Areolar1.jpg', 'Areolar connective tissue — collagen fiber (เส้นหนาสีชมพู) และ elastic fiber (เส้นบางสีเข้ม)'),
    ],
    'c-dirr': [
        ('Blausen 0296 DenseIrregularCT.png', 'Dense irregular connective tissue — มัดเส้นใยคอลลาเจนวางหลายทิศทาง (ภาพวาด)'),
        ('Dense irregular.jpg', 'Dense irregular connective tissue ใต้กล้องจุลทรรศน์ (ชั้นหนังแท้)'),
    ],
    'c-dreg': [
        ('Dense regular1.jpg', 'Dense regular connective tissue ใต้กล้องจุลทรรศน์ (เอ็น) — เส้นใยขนานกัน นิวเคลียสไฟโบรบลาสต์แทรกเป็นแถว'),
        ('Tendon anatomy 1 -- Smart-Servier.png', 'โครงสร้างของเอ็น (tendon) จากมัดใหญ่ถึงเส้นใยคอลลาเจน'),
    ],
    'c-adipose': [
        ('409 Adipose Tissue.jpg', 'Adipose tissue — เซลล์ไขมันมีหยดไขมันใหญ่ นิวเคลียสถูกดันไปชิดขอบ'),
        ('Connective Tissue Adipose (41066513194) (cropped).jpg', 'Adipose tissue ใต้กล้องจุลทรรศน์ — เซลล์ดูกลวงเพราะไขมันถูกละลายออกตอนเตรียมสไลด์'),
    ],
}


def short_by(a):
    a = re.sub(r'\s+', ' ', a).strip()
    a = re.sub(r'\.?\s*When using this image.*$', '', a)
    a = a.replace('Berkshire Community College Bioscience Image Library', 'Berkshire Community College Bioscience Image Library')
    return a[:90]


done = {}
out = {}
for topic, items in PLAN.items():
    L = []
    for title, cap in items:
        v = info[title]
        src = SP + v['raw']
        slug = re.sub(r'[^a-z0-9]+', '-', title.lower().rsplit('.', 1)[0]).strip('-')[:48]
        if title not in done:
            im = Image.open(src)
            if im.mode in ('RGBA', 'LA', 'P'):
                im = im.convert('RGBA'); bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3]); im = bg
            else:
                im = im.convert('RGB')
            im.thumbnail((1800, 1800), Image.LANCZOS)
            im.save(OUT + slug + '.jpg', quality=82, optimize=True, progressive=True)
            t = im.copy(); t.thumbnail((200, 200), Image.LANCZOS); t.save(OUT + slug + '-t.jpg', quality=75, optimize=True)
            done[title] = slug
        L.append({'src': 'timg/' + slug + '.jpg', 'th': 'timg/' + slug + '-t.jpg', 'cap': cap, 'by': short_by(v['artist']),
                  'lic': v['lic'], 'url': v['page']})
    out[topic] = L

js = ('// รูปจริงจาก Wikimedia Commons สำหรับหัวข้อที่ยังไม่มีโมเดล 3D ที่ศิลปินปั้น — แสดงแทนโมเดลบนเวที (ซูมด้วยสองนิ้วได้)\n'
      '// src/th = ไฟล์ที่ย่อขนาดแล้วในโฟลเดอร์ timg · by/lic/url = ผู้สร้าง สัญญาอนุญาต และหน้าต้นฉบับ\n'
      'export const IMGS = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
open('/home/user/pyukt/hn-1xvuc/skin_imgs.js', 'w', encoding='utf-8').write(js)
print('wrote', sum(len(x) for x in out.values()), 'entries,', len(done), 'files')
