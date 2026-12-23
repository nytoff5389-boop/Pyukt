# PayapD+

เว็บอ่านสรุปและฝึกทำข้อสอบ (static site บน GitHub Pages ไม่มีขั้นตอน build)

| path | คืออะไร |
|---|---|
| `/` | หน้าแรก วิชา ข้อสอบ ผลการเรียน ค้นหา ดาวน์โหลด PDF (`index.html`, `app/main.js`) และเคมีฟิสิกส์ PHB102 (`app/chem-*.js`, `chem/`) |
| `/anatomy/` | กายวิภาคศาสตร์ BI112 |
| `/calc/` | การคำนวณทางเภสัชกรรม PHT111 |
| `/bio/` | ชีวเคมี PHB104 |
| `/alevel/` | คลังข้อสอบ A-Level ปี 2568 และ 2569 |
| `/hn-1xvuc/`, `/guitar/`, `/prompt/` | เว็บแยก มีหน้าตาของตัวเอง |

## ส่วนกลาง (`/ui/`)

- `site.js` รายชื่อวิชา บท และ PDF (`SUBJ`) ส่วนหัว ส่วนท้าย หน้าอ่าน หน้าเลือกข้อสอบ หน้าทำข้อสอบ หน้าผลสอบ เพิ่มบทใหม่แก้ที่ `SUBJ` ที่เดียว
- `site.css` สีและขนาดทุกค่าอยู่ใน `:root` ด้านบนสุด
- `gate.js` หน้าใส่รหัส ต้องเป็นสคริปต์แรกของหน้า
- ฟอนต์ IBM Plex Sans Thai (หัวเรื่อง เมนู ปุ่ม) และ IBM Plex Sans Thai Looped (เนื้อความ)

## ข้อมูลในเครื่องผู้ใช้ ห้ามเปลี่ยนชื่อ key

`payap.v1` เคมีฟิสิกส์, `payap.bio.v1`, `anatomeow.v1`, `jinoon.v1` คำนวณ, `alevel.v1`, `payap.theme`

ก่อน commit รัน `sh bump.sh` เพื่ออัปเลข `?v=` ภาพถ่ายมาจาก Wikimedia Commons ดูที่มาใน `ui/credits.js`
