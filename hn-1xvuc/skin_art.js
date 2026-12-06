// โมเดล 3D ที่ศิลปินปั้น (Sketchfab) — แสดงเป็นค่าเริ่มต้นของหัวข้อนั้น สลับไปโมเดลจำลองที่มีป้ายชื่อได้
// ไฟล์ใน tart/ บีบอัดแบบ meshopt (ไม่ลดรายละเอียด ไม่แก้รูปทรง) — โมเดล NoDerivs ใช้ตามต้นฉบับ
const SIEBEN = { by: 'Sieben Medical Art', lic: 'CC BY-NC-ND 4.0', licurl: 'https://creativecommons.org/licenses/by-nc-nd/4.0/', nd: true };
export const ART = {
  skin: { f: 'tart/skin-iqcenter.glb', name: 'Anatomy of the Skin', by: 'iqcenter', lic: 'CC BY 4.0', licurl: 'https://creativecommons.org/licenses/by/4.0/', url: 'https://sketchfab.com/3d-models/anatomy-of-the-skin-bf864eec8ba4422c83817b12613a6e64', view: [0.55, 0.42, 1] },
  epidermis: { f: 'tart/epidermis-sieben.glb', name: 'Epithelium of the Skin', ...SIEBEN, url: 'https://sketchfab.com/3d-models/epithelium-of-the-skin-reduced-file-size-3e37ced587c346a3b1e08c8e2586e1bf', view: [0.5, 0.35, 1] },
  'e-sco': { f: 'tart/duodenum-sieben.glb', name: 'Epithelium of the Duodenum', ...SIEBEN, url: 'https://sketchfab.com/3d-models/epithelium-of-the-duodenum-reduced-file-size-5085c74a8ec74c5d911726a4f2247eaf', view: [0.5, 0.35, 1] },
  'e-gland': { f: 'tart/colon-sieben.glb', name: 'Epithelium of the Colon (goblet cells)', ...SIEBEN, url: 'https://sketchfab.com/3d-models/epithelium-of-the-colon-reduced-file-size-37437a8fe99f48eda1bc8dd26aa80e02', view: [0.5, 0.35, 1] },
  'e-pseudo': { f: 'tart/trachea-sieben.glb', name: 'Epithelium of the Trachea', ...SIEBEN, url: 'https://sketchfab.com/3d-models/epithelium-of-the-trachea-reduced-file-size-e6a90e7f97da4b72a3f49d2b6b3a04bd', view: [0.5, 0.4, 1] },
  'e-trans': { f: 'tart/bladder-sieben.glb', name: 'Epithelium of the Bladder', ...SIEBEN, url: 'https://sketchfab.com/3d-models/epithelium-of-the-bladder-reduced-file-size-d7a4772c99334b88a86cc8862ba2c48d', view: [0.5, 0.35, 1] },
};
