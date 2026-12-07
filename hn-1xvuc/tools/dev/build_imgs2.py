# สร้าง skin_imgs.js ใหม่: รูปจากสไลด์บทที่ 2 มาก่อน ตามด้วยรูปจาก Wikimedia Commons ที่มีอยู่แล้ว
import json, shutil
from PIL import Image
SP = '/tmp/claude-0/-home-user-px5/e455ab95-9ae1-5645-a207-3556ba250b90/scratchpad/'
D = '/home/user/pyukt/hn-1xvuc/'
SRC = SP + 'sfig2/'
SL = {
 'skin': [(87, 'ภาพตัดผิวหนัง 3 ชั้น: epidermis · dermis · hypodermis พร้อมขน ต่อม หลอดเลือด และปลายประสาท'),
          (105, 'ผิวหนังกับรูขุมขน ต่อมไขมัน (oil gland) ต่อมเหงื่อ หลอดเลือด และเส้นประสาท'),
          (106, 'ภาพเนื้อเยื่อจริง: Epidermis · Papillary dermis · Reticular dermis'),
          (104, 'ชั้นของผิวหนังและเซลล์ที่พบในแต่ละชั้น'),
          (71, 'ผิวหนังประกอบด้วยเนื้อเยื่อหลายชนิด: epithelial · connective · muscle · nerve'),
          (89, 'ข่ายหลอดเลือดในชั้นหนังแท้ (dermis)'),
          (125, 'หุ่นจำลองผิวหนัง: stratum basale · sebaceous gland · arrector pili · sweat gland')],
 'epidermis': [(91, 'หนังกำพร้า 5 ชั้น: stratum basale → spinosum → granulosum → lucidum → corneum และเซลล์ในแต่ละชั้น'),
               (92, 'ผิวหนังชนิดหนา (trichrome) ใต้กล้องจุลทรรศน์ เห็นครบ 5 ชั้น'),
               (98, 'ภาพเนื้อเยื่อหนังกำพร้า: stratum corneum มี 15–30 ชั้น เซลล์จาก basale ขึ้นมาใช้เวลา 15–35 วัน'),
               (102, 'ลักษณะเซลล์ของแต่ละชั้น: keratinocyte · melanocyte · Langerhans cell · Merkel cell')],
 'hair': [(114, 'โครงสร้างขน: hair shaft · hair root · hair bulb · papilla · arrector pili · sebaceous gland'),
          (115, 'ภาพตัดรากขน: cuticle · cortex · medulla · hair papilla · root sheath'),
          (116, 'ขนกับต่อมไขมัน กล้ามเนื้อโคนขน (hair erector muscle) และต่อมเหงื่อ'),
          (117, 'ขนมีสีกับขนหงอก: melanocyte ที่ hair papilla สร้าง melanin pigment')],
 'nail': [(109, 'ส่วนของเล็บ: nail plate · nail groove · lunule · eponychium (cuticle)'),
          (110, 'เล็บมองจากด้านบนและภาพตัดตามยาว: nail root · nail bed · hyponychium · phalanx'),
          (112, 'เล็บ (ภาพจริง)')],
 'glands': [(122, 'ต่อมของผิวหนัง: eccrine sweat gland · apocrine sweat gland · sebaceous gland'),
            (124, 'ตำแหน่งต่อมเหงื่อ ต่อมไขมัน และปลายประสาทรับความรู้สึกในผิวหนัง'),
            (126, 'การอุดตันของต่อมไขมัน: รูขุมขนปกติ → สิวหัวดำ → สิวหัวขาว → papule → nodule')],
 'e-ssq': [(21, 'Simple squamous epithelium — เซลล์แบนเรียงชั้นเดียว'),
           (22, 'พบที่ผนัง Bowman’s capsule ในไต และผนังภายในหลอดเลือด'),
           (19, 'เปรียบเทียบเนื้อเยื่อบุผิวชนิดต่าง ๆ')],
 'e-scu': [(24, 'Simple cuboidal epithelium ใต้กล้องจุลทรรศน์ — ท่อที่บุด้วยเซลล์ลูกบาศก์ชั้นเดียว')],
 'e-sco': [(26, 'Simple columnar epithelium — แผนภาพและภาพเนื้อเยื่อ'),
           (27, 'Simple columnar epithelium ใต้กล้องจุลทรรศน์ นิวเคลียสอยู่ใกล้ฐานเซลล์')],
 'e-pseudo': [(30, 'หลอดลม (trachea) 1200×: cilia · goblet cells · basement membrane'),
              (29, 'Pseudostratified ciliated columnar epithelium — แผนภาพและภาพเนื้อเยื่อ')],
 'e-sqnk': [(37, 'พบที่ช่องปาก คอหอย หลอดอาหาร (ชนิดชื้น) พร้อมภาพเนื้อเยื่อ'),
            (33, 'Stratified squamous epithelium: ชั้นบนเป็นเซลล์แบน ชั้นล่างเป็นเซลล์ลูกบาศก์')],
 'e-sqk': [(39, 'Stratified squamous keratinizing epithelium — มีชั้น stratum corneum (keratin) ด้านบน')],
 'e-scub': [(41, 'พบที่ท่อของต่อมน้ำลาย ต่อมน้ำนม ต่อมเหงื่อ'),
            (42, 'เนื้อเยื่อบุผิว 9 ชนิด (ข้อ 8 = stratified cuboidal)')],
 'e-scol': [(42, 'เนื้อเยื่อบุผิว 9 ชนิด (ข้อ 7 = stratified columnar)')],
 'e-trans': [(47, 'Transitional epithelium: กระเพาะปัสสาวะว่าง (เซลล์บนเป็นโดม) กับตอนยืด (เซลล์บนแบน)'),
             (46, 'ระบบทางเดินปัสสาวะ: ไต · ureter · urinary bladder · urethra')],
 'e-gland': [(51, 'Goblet cells — ต่อมเซลล์เดียว (unicellular gland) แทรกในเยื่อบุผิว'),
             (50, 'การจำแนกต่อมมีท่อ (exocrine gland) ตามจำนวนเซลล์')],
 'c-loose': [(57, 'เซลล์และเส้นใยใน loose connective tissue'),
             (60, 'fibroblast · macrophage · mast cell · plasma cell · fat cell · เส้นใย collagen/elastic/reticular'),
             (66, 'ภาพเนื้อเยื่อ: elastic fibers · collagen fibers · fibroblast nuclei'),
             (63, 'เม็ดเลือดขาว (leukocytes) ที่พบใน connective tissue'),
             (54, 'เนื้อเยื่อบุผิว (epithelium) วางอยู่บน connective tissue'),
             (72, 'ชั้นของลำไส้เล็ก: ชั้น submucosa เป็น loose connective tissue'),
             (67, 'Elastic connective tissue และ reticular tissue')],
 'c-dirr': [(75, 'Dense irregular connective tissue และตัวอย่าง: joint capsule'),
            (76, 'เยื่อบุช่องท้อง (peritoneum)'),
            (77, 'เยื่อหุ้มหัวใจ (fibrous pericardium)')],
 'c-dreg': [(79, 'Dense regular connective tissue: collagen fibers ขนานกัน พบที่เส้นเอ็น (tendon)')],
 'c-adipose': [(82, 'Adipose tissue: adipocytes และ nucleus ที่ถูกดันไปชิดขอบเซลล์'),
               (80, 'เนื้อเยื่อไขมันใต้ผิวหนัง (hypodermis) และภาพเนื้อเยื่อ')],
}
BY = 'สไลด์บทที่ 2 · ผศ.พัชรินทร์ ไรเดน มหาวิทยาลัยพายัพ'
old = json.load(open(SP + 'oldimgs.json'))
out, used = {}, set()
for k, L in SL.items():
    arr = []
    for pg, cap in L:
        fn = 'k2-%03d' % pg
        if fn not in used:
            shutil.copy(SRC + 's%03d.jpg' % pg, D + 'timg/%s.jpg' % fn)
            im = Image.open(SRC + 's%03d.jpg' % pg).convert('RGB'); im.thumbnail((200, 200)); im.save(D + 'timg/%s-t.jpg' % fn, quality=76)
            used.add(fn)
        arr.append({'src': 'timg/%s.jpg' % fn, 'th': 'timg/%s-t.jpg' % fn, 'cap': cap, 'by': BY, 'pg': pg})
    for x in old.get(k, []):
        x = dict(x); x['src_c'] = 1; arr.append(x)
    out[k] = arr
js = ('// รูปประกอบหน้าเนื้อเยื่อ (ใช้รูปแทนโมเดล 3D ทุกหัวข้อ) — รูปจากสไลด์บทที่ 2 มาก่อน (pg = หน้าสไลด์) ตามด้วยรูปจาก Wikimedia Commons\n'
      '// src/th = ไฟล์ในโฟลเดอร์ timg · รูปจาก Commons มี by/lic/url = ผู้สร้าง สัญญาอนุญาต และหน้าต้นฉบับ (src_c = 1)\n'
      'export const IMGS = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
open(D + 'skin_imgs.js', 'w', encoding='utf-8').write(js)
print({k: len(v) for k, v in out.items()}, len(out))
