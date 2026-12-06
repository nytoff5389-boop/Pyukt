// โมเดล 3D ที่ศิลปินปั้น (Sketchfab) — ใช้เวอร์ชันรายละเอียดเต็ม แสดงเป็นค่าเริ่มต้นของหัวข้อนั้น สลับไปโมเดลจำลองที่มีป้ายชื่อได้
// ไฟล์ใน tart/ บีบอัดแบบ meshopt + webp (ไม่ลดรายละเอียด ไม่แก้รูปทรง) — โมเดล NoDerivs ใช้ตามต้นฉบับ
// view = ทิศมุมกล้องเริ่มต้น (เลือกจากการเรนเดอร์ดูแล้ว ให้เห็นโครงสร้างสำคัญ)
const SIEBEN = { by: 'Sieben Medical Art', lic: 'CC BY-NC-ND 4.0', licurl: 'https://creativecommons.org/licenses/by-nc-nd/4.0/', nd: true };
const SKIN = { f: 'tart/skin-carranza.glb', name: 'Skin Diagram Cross-Section', by: 'carranzamerojennifer', lic: 'CC BY 4.0', licurl: 'https://creativecommons.org/licenses/by/4.0/', url: 'https://sketchfab.com/3d-models/skin-diagram-cross-section-2a3ce982ddad4380a030a4fa406f251b', view: [0.6, 0.35, 1] };
export const ART = {
  skin: SKIN,
  hair: { ...SKIN, view: [0.9, 0.3, 0.6] },
  glands: { ...SKIN, view: [1, 0.15, 0.25] },
  epidermis: { f: 'tart/epidermis-sieben-full.glb', name: 'Epithelium of the skin: The Epidermis', ...SIEBEN, url: 'https://sketchfab.com/3d-models/epithelium-of-the-skin-the-epidermis-d3b554d33c3d4008a1fbbd12927fc2d1', view: [0.5, 0.35, 1] },
  'e-sco': { f: 'tart/duodenum-sieben-full.glb', name: 'Epithelium of the Duodenum', ...SIEBEN, url: 'https://sketchfab.com/3d-models/epithelium-of-the-duodenum-9e24c98f1e924d40a274acb03428fab4', view: [-0.6, 0.5, 1] },
  'e-gland': { f: 'tart/colon-sieben-full.glb', name: 'Epithelium of the Colon (goblet cells)', ...SIEBEN, url: 'https://sketchfab.com/3d-models/epithelium-of-the-colon-8973d00c48b848c08beb9d1ff01bdb0e', view: [-0.5, 0.4, -1] },
  'e-pseudo': { f: 'tart/trachea-sieben-full.glb', name: 'Epithelium of the Trachea', by: 'Sieben Medical Art', lic: 'CC BY 4.0', licurl: 'https://creativecommons.org/licenses/by/4.0/', url: 'https://sketchfab.com/3d-models/epithelium-of-the-trachea-cb418d1b3f234f04bd3e17075970b222', view: [0.5, 0.4, 1] },
  'e-trans': { f: 'tart/bladder-sieben-full.glb', name: 'Epithelium of the Bladder', ...SIEBEN, url: 'https://sketchfab.com/3d-models/epithelium-of-the-bladder-a5174dcebd2e478d88b65a85a500c344', view: [0.5, 0.35, 1] },
};
