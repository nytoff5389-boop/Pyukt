// HUMnoi · ระบบท่าทาง (Terms of movement) — ขยับโมเดลตามข้อต่อจริงจากตำแหน่งกระดูก
// กระดูก: หมุนทั้งชิ้นรอบจุดหมุนของข้อต่อ · กล้ามเนื้อ: บิดตามน้ำหนักทีละจุด (ส่วนที่ข้ามข้อต่อจึงยืด/งอตามไปด้วย)
// มุมของแต่ละท่าใช้ค่าช่วงการเคลื่อนไหวปกติ (normal ROM) ของผู้ใหญ่ตาม AAOS / CDC Normal Joint Study
// การเคลื่อนไหวใช้โปรไฟล์ความเร็วแบบ minimum-jerk (Flash & Hogan 1985) ซึ่งเป็นรูปแบบการเคลื่อนไหวของคนจริง
// ไหล่ใช้ scapulohumeral rhythm (Inman 1944 · GH : scapula ≈ 2 : 1) · ก้มตัวใช้ lumbopelvic rhythm (เอวนำ สะโพกตาม)

const DEG = Math.PI / 180;
const ease = k => (1 - Math.cos(Math.PI * k)) / 2;
const mj = k => { k = Math.min(1, Math.max(0, k)); return k * k * k * (10 - 15 * k + 6 * k * k); };   // minimum-jerk
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- รายการท่าทาง (ตามสรุปบทที่ 1) ----------
// frames: [วินาที, { op: องศา }, ป้ายระยะ]  ·  ทุกท่าเริ่มและจบที่ท่ามาตรฐาน แล้วเล่นไป-กลับ  ·  fn(t) = ท่าที่เคลื่อนต่อเนื่อง
// meas: มาตรวัดมุม { k: [op ที่รวมกันเป็นมุมที่แสดง], pos/neg: ชื่อทิศ, rom: [ต่ำสุด, สูงสุด] ของค่าปกติ, arc: วาดส่วนโค้งที่ข้อต่อ }
// trace: เส้นทางการเคลื่อนที่ของปลายส่วนที่ขยับ
const both = (k, d) => ({ [k + 'R']: d, [k + 'L']: d });
const fingers = (s, mcp, pip, dip) => Object.assign({}, ...[2, 3, 4, 5].map(k => ({ ['mcp' + k + s]: mcp, ['pip' + k + s]: pip, ['dip' + k + s]: dip })));
const toes = (g, l) => Object.assign({}, ...['R', 'L'].map(s => ({ ['toe1' + s]: g, ['toe2' + s]: l, ['toe3' + s]: l, ['toe4' + s]: l, ['toe5' + s]: l })));
const spread = (s, d) => ({ ['fab2' + s]: d, ['fab4' + s]: d, ['fab5' + s]: d * 1.6 });
export const MOVES = [
  { id: 'anat', g: 'ท่ามาตรฐานและแนวแบ่ง', joints: [
      ['ศีรษะและคอ', 'Neutral (0°)', 'ตามองตรงไปข้างหน้า ไม่ก้ม ไม่เงย ไม่หัน ไม่เอียง'],
      ['ขากรรไกร (TMJ)', 'Mandibular Elevation', 'ปากหุบ ฟันบน–ล่างสบกัน'],
      ['ลำตัว', 'Neutral (0°)', 'ลำตัวตั้งตรง ไม่ก้ม ไม่แอ่น ไม่เอียง ไม่บิด'],
      ['สะบัก', 'Neutral', 'ไหล่ไม่ยก ไม่กด ไม่ห่อ ไม่บีบสะบัก'],
      ['ข้อไหล่', 'Shoulder Adduction (0°)', 'แขนห้อยแนบข้างลำตัว ไม่ยก ไม่กาง ไม่หมุน'],
      ['ข้อศอก', 'Elbow Extension (0°)', 'เหยียดแขนตรง'],
      ['ปลายแขน', 'Forearm Supination', 'หงายฝ่ามือไปด้านหน้า กระดูก radius ขนานกับ ulna'],
      ['ข้อมือ', 'Neutral (0°)', 'ไม่งอ ไม่กระดก ไม่เอียง'],
      ['นิ้วมือ', 'Finger Extension · Adduction', 'นิ้วเหยียดตรงและชิดกัน'],
      ['นิ้วหัวแม่มือ', 'Thumb Extension · Reposition', 'อยู่ด้านข้าง (lateral) ของฝ่ามือ ชี้ออกห่างลำตัว'],
      ['ข้อสะโพก', 'Hip Extension (0°) · Neutral', 'ต้นขาแนวเดียวกับลำตัว ขาชิดขนานกัน ไม่หมุน'],
      ['ข้อเข่า', 'Knee Extension (0°)', 'เหยียดเข่าตรง ลูกสะบ้าหันไปด้านหน้า'],
      ['ข้อเท้า', 'Neutral (0°)', 'เท้าตั้งฉาก 90° กับขา ไม่กระดกขึ้นหรือลง'],
      ['เท้า', 'Neutral', 'ฝ่าเท้าราบ ปลายเท้าชี้ไปด้านหน้า ไม่บิดเข้าหรือออก'],
      ['นิ้วเท้า', 'Toe Extension (0°)', 'นิ้วเท้าเหยียดราบ'],
    ], t: 'Anatomical position', th: 'ท่ามาตรฐานทางกายวิภาคศาสตร์', view: 'front', pg: ['i:6', 'i:8'],
    def: ['ยืนตัวตรง', 'ตามองตรงไปข้างหน้า', 'แขนเหยียดตรงอยู่ข้างลำตัว', 'หงายฝ่ามือ หันฝ่ามือไปด้านหน้า', 'เท้าขนานกัน ปลายเท้าชี้ไปด้านหน้า'] },
  { id: 'pl-frontal', g: 'ท่ามาตรฐานและแนวแบ่ง', t: 'Frontal (coronal) plane', th: 'แนวแบ่งด้านหน้า–ด้านหลัง', view: 'right3', plane: 'frontal', pg: ['i:9', 'i:10'],
    def: ['แนวที่แบ่งร่างกายออกเป็นด้านหน้า (anterior) และด้านหลัง (posterior)'] },
  { id: 'pl-sagittal', g: 'ท่ามาตรฐานและแนวแบ่ง', t: 'Sagittal plane', th: 'แนวแบ่งซ้าย–ขวา', view: 'front3', plane: 'sagittal', pg: ['i:11', 'i:12'],
    def: ['แนวที่แบ่งร่างกายจากบนลงล่าง ทำให้แบ่งเป็นซ้ายและขวา', 'Midsagittal (median) plane = แบ่งซ้าย–ขวาเท่า ๆ กัน', 'Parasagittal plane = แบ่งสองซีกไม่เท่ากัน'] },
  { id: 'pl-transverse', g: 'ท่ามาตรฐานและแนวแบ่ง', t: 'Transverse (horizontal) plane', th: 'แนวแบ่งบน–ล่าง', view: 'front3', plane: 'transverse', pg: ['i:13'],
    def: ['แนวที่แบ่งร่างกายออกเป็นส่วนบน (superior) และส่วนล่าง (inferior)'] },

  { id: 'fx-shoulder', g: 'Flexion / Extension', jn: 'Shoulder', t: 'Shoulder Flexion / Extension · ข้อไหล่', r0: 'ข้อไหล่อยู่ที่ 0° (neutral) — แขนห้อยแนบข้างลำตัว ยังไม่ flexion และไม่ extension', th: 'ยกแขนไปด้านหน้า–เหยียดแขนไปด้านหลัง', view: 'right', pg: ['i:29', 'i:30'], trace: 'hand', mp: 'sagittal',
    frames: [[0.5, {}, ''], [1.6, both('shF', 180), 'Flexion'], [1.4, {}, ''], [1, both('shF', -60), 'Extension']],
    meas: { k: ['shFR'], pos: 'Flexion', neg: 'Extension', rom: [-60, 180], arc: { op: 'shFR', pb: 'humerus_R' } },
    rom: ['Flexion 0–180°', 'Extension 0–60°'],
    note: ['ยกแขนเกิน ~30° แล้ว กระดูกสะบัก (scapula) หมุนขึ้นช่วยด้วย อัตรา glenohumeral : scapula ≈ 2 : 1 (เช่น ยกแขน 180° = ข้อไหล่ 120° + สะบัก 60°) เรียกว่า scapulohumeral rhythm'] },
  { id: 'fx-elbow', g: 'Flexion / Extension', jn: 'Elbow', t: 'Elbow Flexion / Extension · ข้อศอก', r0: 'ข้อศอกอยู่ในท่า Elbow Extension (เหยียดตรง 0°) — ท่านี้จึงเริ่มจาก Extension แล้วงอเป็น Flexion', th: 'งอศอก–เหยียดศอก', view: 'right', focus: 'arm', pg: ['i:29', 'i:30'], trace: 'hand', mp: 'sagittal',
    frames: [[0.5, {}, 'Extension'], [1.3, both('elF', 145), 'Flexion']],
    meas: { k: ['elFR'], pos: 'Flexion', neg: 'Extension', rom: [0, 150], arc: { op: 'elFR', pb: 'humerus_R', fb: 'humerus_R' } },
    rom: ['Flexion 0–150°', 'Extension 0° (เหยียดตรง)'] },
  { id: 'fx-wrist', g: 'Flexion / Extension', jn: 'Wrist', t: 'Wrist Flexion / Extension · ข้อมือ', r0: 'ข้อมืออยู่ที่ 0° (neutral) — มือเหยียดตรงแนวเดียวกับปลายแขน ไม่งอและไม่กระดก', th: 'งอข้อมือ–กระดกข้อมือ', view: 'right', focus: 'forearm', pg: ['i:29'], trace: 'hand', mp: 'sagittal',
    frames: [[0.5, {}, ''], [1, both('wrF', 80), 'Flexion'], [1, {}, ''], [1, both('wrF', -70), 'Extension']],
    meas: { k: ['wrFR'], pos: 'Flexion', neg: 'Extension', rom: [-70, 80], arc: { op: 'wrFR', pb: 'radius_R', fb: 'radius_R' } },
    rom: ['Flexion 0–80°', 'Extension 0–70°'] },
  { id: 'fx-fingers', g: 'Flexion / Extension', jn: 'Finger', t: 'Finger Flexion / Extension · นิ้วมือ', r0: 'นิ้วมืออยู่ในท่า Finger Extension (เหยียดนิ้วตรง) — ท่านี้จึงเริ่มจาก Extension แล้วกำมือเป็น Flexion', th: 'กำมือ–แบมือ', view: 'right', focus: 'hand', pg: ['i:29'], trace: 'index',
    frames: [[0.5, {}, 'Extension'], [1.1, { ...fingers('R', 90, 100, 80), ...fingers('L', 90, 100, 80) }, 'Flexion']],
    meas: { k: ['pip3R'], pos: 'Flexion (PIP)', neg: 'Extension', rom: [0, 100] },
    rom: ['MCP flexion 0–90°', 'PIP flexion 0–100°', 'DIP flexion 0–90° (โมเดลแสดง 80° เพื่อไม่ให้ปลายนิ้วจมฝ่ามือ)'] },
  { id: 'fx-hip', g: 'Flexion / Extension', jn: 'Hip', t: 'Hip Flexion / Extension · ข้อสะโพก', r0: 'ข้อสะโพกอยู่ที่ 0° (neutral) — ต้นขาอยู่แนวเดียวกับลำตัว', th: 'ยกต้นขาไปด้านหน้า–เหยียดไปด้านหลัง', view: 'right', pg: ['i:29'], trace: 'foot', mp: 'sagittal',
    frames: [[0.5, {}, ''], [1.4, { hpFR: 120, knFR: 120 }, 'Flexion'], [1.3, {}, ''], [1, { hpFR: -20 }, 'Extension']],
    meas: { k: ['hpFR'], pos: 'Flexion', neg: 'Extension', rom: [-20, 120], arc: { op: 'hpFR', pb: 'femur_R' } },
    rom: ['Flexion 0–120° (งอเข่า)', 'Extension 0–20° (บางตำรา 30°)'],
    note: ['งอสะโพกเต็มที่ต้องงอเข่าด้วย ถ้าเหยียดเข่า กล้ามเนื้อ hamstrings จะตึงจนงอได้น้อยลง (~80–90°)'] },
  { id: 'fx-knee', g: 'Flexion / Extension', jn: 'Knee', t: 'Knee Flexion / Extension · ข้อเข่า', r0: 'ข้อเข่าอยู่ในท่า Knee Extension (เหยียดตรง 0°) — ท่านี้จึงเริ่มจาก Extension แล้วงอเป็น Flexion', th: 'งอเข่า–เหยียดเข่า', view: 'right', pg: ['i:29'], trace: 'foot', mp: 'sagittal',
    frames: [[0.5, {}, 'Extension'], [1.3, { knFR: 135 }, 'Flexion']],
    meas: { k: ['knFR'], pos: 'Flexion', neg: 'Extension', rom: [0, 135], arc: { op: 'knFR', pb: 'femur_R', fb: 'femur_R' } },
    rom: ['Flexion 0–135°', 'Extension 0°'] },
  { id: 'fx-trunk', g: 'Flexion / Extension', jn: 'Trunk', t: 'Trunk Flexion / Extension · ลำตัว', r0: 'ลำตัวตั้งตรง 0° (neutral) ตามแนวโค้งปกติของกระดูกสันหลัง', th: 'ก้มตัว–แอ่นตัว', view: 'right', pg: ['i:29'], trace: 'hand', mp: 'sagittal',
    frames: [[0.5, {}, ''], [0.8, { trF: 32, plF: 12 }, 'Flexion (ก้มตัว)'], [1, { trF: 50, plF: 62 }, 'Flexion (ก้มตัว)'], [1.6, {}, ''], [1, { trF: -25, plF: -5 }, 'Extension (แอ่นตัว)']],
    meas: { k: ['trF', 'plF'], pos: 'Flexion', neg: 'Extension', rom: [-30, 112], parts: [['trF', 'กระดูกสันหลังส่วนเอว'], ['plF', 'ข้อสะโพก']], arc: { op: 'plF' } },
    rom: ['Thoracolumbar flexion 0–80° · extension 0–25°'],
    note: ['ก้มตัวจริงเป็น lumbopelvic rhythm: ช่วงแรกกระดูกสันหลังส่วนเอวงอนำ ช่วงหลังสะโพกงอเป็นหลัก (สัดส่วนเอว : สะโพก ≈ 1.9 → 0.9 → 0.4)'] },
  { id: 'fx-neck', g: 'Flexion / Extension', jn: 'Neck', t: 'Neck Flexion / Extension · คอ', r0: 'ศีรษะและคออยู่ที่ 0° (neutral) — ตามองตรงไปข้างหน้า ไม่ก้มไม่เงย', th: 'ก้มหน้า–เงยหน้า', view: 'right', focus: 'head', pg: ['i:29'], trace: 'head', mp: 'sagittal',
    frames: [[0.5, {}, ''], [1.1, { hdF: 15, nkF: 35 }, 'Flexion'], [1.1, {}, ''], [1.1, { hdF: -20, nkF: -35 }, 'Extension']],
    meas: { k: ['hdF', 'nkF'], pos: 'Flexion', neg: 'Extension', rom: [-55, 50], arc: { op: 'nkF' } },
    rom: ['Cervical flexion 0–50°', 'Cervical extension 0–55°'],
    note: ['การก้ม–เงยกระจายหลายระดับ: ข้อต่อกะโหลก–C1 (พยักหน้า) และกระดูกคอส่วนล่าง'] },

  { id: 'ab-shoulder', g: 'Abduction / Adduction', jn: 'Shoulder', t: 'Shoulder Abduction / Adduction · แขน', r0: 'แขนแนบข้างลำตัว = Shoulder Adduction (0°) — ท่านี้จึงเริ่มจาก Adduction แล้วกางแขนเป็น Abduction', th: 'กางแขน–หุบแขน', view: 'front', pg: ['i:29', 'i:30'], trace: 'hand', mp: 'frontal',
    frames: [[0.5, {}, 'Adduction'], [1.6, both('shA', 180), 'Abduction']], phase: ['Abduction', 'Adduction'],
    meas: { k: ['shAR'], pos: 'Abduction', neg: 'Adduction', rom: [0, 180], arc: { op: 'shAR', pb: 'humerus_R' } },
    rom: ['Abduction 0–180°'],
    note: ['ช่วง 0–30° ส่วนใหญ่เป็นข้อไหล่ หลังจากนั้นสะบักหมุนขึ้น (upward rotation) ร่วมด้วย ≈ 1° ทุก 2° ของข้อไหล่'] },
  { id: 'ab-hip', g: 'Abduction / Adduction', jn: 'Hip', t: 'Hip Abduction / Adduction · ขา', r0: 'ขาสองข้างชิดขนานกัน ข้อสะโพกอยู่ที่ 0° (neutral)', th: 'กางขา–หุบขา', view: 'front', pg: ['i:29'], trace: 'foot', mp: 'frontal',
    frames: [[0.5, {}, ''], [1.1, { hpAR: 45 }, 'Abduction'], [1.1, {}, ''], [1, { hpAR: -30, hpFR: 18 }, 'Adduction']],
    meas: { k: ['hpAR'], pos: 'Abduction', neg: 'Adduction', rom: [-30, 45], arc: { op: 'hpAR', pb: 'femur_R' } },
    rom: ['Abduction 0–45°', 'Adduction 0–30° (ไขว้ไปด้านหน้าขาอีกข้าง)'] },
  { id: 'ab-wrist', g: 'Abduction / Adduction', jn: 'Wrist', t: 'Wrist Radial / Ulnar Deviation · ข้อมือ', r0: 'ข้อมืออยู่ที่ 0° (neutral) — มือไม่เอียงไปทางนิ้วโป้งหรือนิ้วก้อย', th: 'เอียงข้อมือไปทางนิ้วโป้ง–นิ้วก้อย', view: 'front', focus: 'forearm', trace: 'hand', extra: true, mp: 'frontal',
    frames: [[0.5, {}, ''], [1, both('wrD', 20), 'Radial deviation'], [1, {}, ''], [1, both('wrD', -30), 'Ulnar deviation']],
    meas: { k: ['wrDR'], pos: 'Radial deviation', neg: 'Ulnar deviation', rom: [-30, 20], arc: { op: 'wrDR', pb: 'radius_R', fb: 'radius_R' } },
    rom: ['Radial deviation (abduction) 0–20°', 'Ulnar deviation (adduction) 0–30°'] },
  { id: 'ab-fingers', g: 'Abduction / Adduction', jn: 'Finger', t: 'Finger Abduction / Adduction · นิ้วมือ', r0: 'นิ้วมือเหยียดชิดกัน = Finger Adduction — ท่านี้จึงเริ่มจาก Adduction แล้วกางนิ้วเป็น Abduction', th: 'กางนิ้ว–หุบนิ้ว', view: 'front', focus: 'hand', pg: ['i:29'],
    frames: [[0.5, {}, 'Adduction'], [1, { ...spread('R', 20), ...spread('L', 20) }, 'Abduction']], phase: ['Abduction', 'Adduction'],
    meas: { k: ['fab2R'], pos: 'Abduction', neg: 'Adduction', rom: [0, 20] },
    rom: ['MCP abduction ≈ 0–20° (วัดจากนิ้วกลางเป็นแกน)'] },

  { id: 'hz-shoulder', g: 'Abduction / Adduction', jn: 'Shoulder', t: 'Shoulder Horizontal Abduction / Adduction · แขน', r0: 'แขนห้อยแนบลำตัว (Shoulder Adduction 0°) — ท่านี้ต้องกางแขนถึงระดับไหล่ (90°) ก่อน แล้วจึงกวาดแขนในแนวระดับ', th: 'กางแขนระดับไหล่ แล้วกวาดไปด้านหน้า–ด้านหลัง', view: 'topfront', trace: 'hand', extra: true, mp: 'transverse',
    frames: [[0.5, {}, ''], [1.4, { ...both('shF', 90), ...both('shA', 90) }, 'Abduction (90°)'], [1.3, { ...both('shF', 90), ...both('shA', -40) }, 'Horizontal adduction'], [1.3, { ...both('shF', 90), ...both('shA', 90) }, 'Abduction (90°)'], [1, { ...both('shF', 90), ...both('shA', 130) }, 'Horizontal abduction']],
    rom: ['Horizontal adduction 0–130° (กวาดไปด้านหน้า ข้ามแนวกลางลำตัว)', 'Horizontal abduction 0–45° (กวาดไปด้านหลัง)', '(วัดจากท่ากางแขน 90° ในระนาบ transverse)'], src: 'ค่าโดยประมาณที่ใช้ทั่วไปในการวัดด้วย goniometer',
    note: ['เรียกอีกชื่อว่า horizontal flexion (ไปด้านหน้า) / horizontal extension (ไปด้านหลัง)', 'กล้ามเนื้อหลัก: pectoralis major, anterior deltoid (adduction) · posterior deltoid, infraspinatus, teres minor (abduction)'] },

  { id: 'rot-shoulder', g: 'Rotation', jn: 'Shoulder', t: 'Shoulder Internal / External Rotation · แขน', r0: 'ข้อไหล่ไม่หมุน 0° (neutral rotation) — ข้อพับศอกหันไปด้านหน้า', th: 'หมุนแขนเข้า–ออก', view: 'topfront', pg: ['i:31', 'i:32', 'i:33'], trace: 'hand', mp: 'transverse',
    frames: [[0.7, both('elF', 90), ''], [1.1, { ...both('elF', 90), ...both('shR', 70) }, 'Internal rotation'], [1.1, both('elF', 90), ''], [1.2, { ...both('elF', 90), ...both('shR', -90) }, 'External rotation']],
    meas: { k: ['shRR'], pos: 'Internal rotation', neg: 'External rotation', rom: [-90, 70], arc: { op: 'shRR', pb: 'humerus_R', at: 'E' } },
    rom: ['Internal rotation 0–70°', 'External rotation 0–90°', '(วัดขณะงอศอก 90° ให้ปลายแขนเป็นเข็มชี้)'] },
  { id: 'rot-hip', g: 'Rotation', jn: 'Hip', t: 'Hip Internal / External Rotation · ขา', r0: 'ข้อสะโพกไม่หมุน 0° (neutral rotation) — ลูกสะบ้าและปลายเท้าชี้ไปด้านหน้า', th: 'หมุนขาเข้า–ออก', view: 'topfront', focus: 'legs', pg: ['i:31', 'i:32'], trace: 'foot', mp: 'transverse',
    frames: [[0.5, {}, ''], [1, both('hpR', 45), 'Internal rotation'], [1, {}, ''], [1, both('hpR', -45), 'External rotation']],
    meas: { k: ['hpRR'], pos: 'Internal rotation', neg: 'External rotation', rom: [-45, 45], arc: { op: 'hpRR', pb: 'femur_R', at: 'K' } },
    rom: ['Internal rotation 0–45°', 'External rotation 0–45°'] },
  { id: 'rot-neck', g: 'Rotation', jn: 'Neck', t: 'Neck Rotation · คอ', r0: 'หน้าตรง ไม่หันซ้ายหรือขวา (0°)', th: 'หันหน้าไปทางขวา–ซ้าย', view: 'topfront', focus: 'head', pg: ['i:31'], trace: 'head', mp: 'transverse',
    frames: [[0.5, {}, ''], [1.2, { hdR: 35, nkR: 35 }, 'Rotation (หันขวา)'], [1.2, {}, ''], [1.2, { hdR: -35, nkR: -35 }, 'Rotation (หันซ้าย)']],
    meas: { k: ['hdR', 'nkR'], pos: 'หันขวา', neg: 'หันซ้าย', rom: [-70, 70], arc: { op: 'nkR' } },
    rom: ['Cervical rotation 0–70° ต่อข้าง'],
    note: ['ราวครึ่งหนึ่งของการหันหน้าเกิดที่ข้อต่อ atlas–axis (C1–C2) รอบ dens อีกครึ่งเกิดที่กระดูกคอส่วนล่าง'] },

  { id: 'rot-trunk', g: 'Rotation', jn: 'Trunk', t: 'Trunk Rotation · ลำตัว', r0: 'ลำตัวหันตรงไปด้านหน้า ไม่บิด (0°)', th: 'บิดลำตัวไปทางขวา–ซ้าย', view: 'topfront', trace: 'hand', extra: true, mp: 'transverse',
    frames: [[0.5, {}, ''], [1.2, { trR: 40 }, 'Rotation (บิดขวา)'], [1.2, {}, ''], [1.2, { trR: -40 }, 'Rotation (บิดซ้าย)']],
    meas: { k: ['trR'], pos: 'บิดขวา', neg: 'บิดซ้าย', rom: [-45, 45], arc: { op: 'trR' } },
    rom: ['Thoracolumbar rotation 0–45° ต่อข้าง'],
    note: ['การบิดลำตัวเกิดที่กระดูกสันหลังส่วนอก (thoracic) เป็นหลัก ส่วนเอว (lumbar) บิดได้น้อยเพราะทิศทางของ facet joint', 'กล้ามเนื้อหลัก: external oblique ด้านตรงข้าม + internal oblique ด้านเดียวกัน'] },

  { id: 'lat-neck', g: 'Lateral flexion', jn: 'Neck', t: 'Neck Lateral Flexion · คอ', r0: 'ศีรษะตั้งตรง ไม่เอียงไปด้านใด (0°)', th: 'เอียงคอไปด้านข้าง', view: 'front', focus: 'head', trace: 'head', extra: true, mp: 'frontal',
    frames: [[0.5, {}, ''], [1.1, { nkL: 40 }, 'Lateral flexion (ขวา)'], [1.1, {}, ''], [1.1, { nkL: -40 }, 'Lateral flexion (ซ้าย)']],
    meas: { k: ['nkL'], pos: 'เอียงขวา', neg: 'เอียงซ้าย', rom: [-40, 40], arc: { op: 'nkL' } },
    rom: ['Cervical lateral flexion 0–40/45° ต่อข้าง'] },
  { id: 'lat-trunk', g: 'Lateral flexion', jn: 'Trunk', t: 'Trunk Lateral Flexion · ลำตัว', r0: 'ลำตัวตั้งตรง ไม่เอียงไปด้านใด (0°)', th: 'เอียงตัวไปด้านข้าง', view: 'front', trace: 'hand', extra: true, mp: 'frontal',
    frames: [[0.5, {}, ''], [1.2, { trL: 35 }, 'Lateral flexion (ขวา)'], [1.2, {}, ''], [1.2, { trL: -35 }, 'Lateral flexion (ซ้าย)']],
    meas: { k: ['trL'], pos: 'เอียงขวา', neg: 'เอียงซ้าย', rom: [-35, 35], arc: { op: 'trL' } },
    rom: ['Thoracolumbar lateral flexion 0–35° ต่อข้าง'] },

  { id: 'sup-pron', g: 'ปลายแขน', jn: 'Forearm', t: 'Forearm Supination / Pronation · ปลายแขน', r0: 'ปลายแขนอยู่ในท่า Forearm Supination (หงายฝ่ามือ) — ฝ่ามือหันไปด้านหน้า กระดูก radius วางขนานกับ ulna ท่านี้จึงเริ่มจาก Supination แล้วคว่ำเป็น Pronation', th: 'หงายฝ่ามือ–คว่ำฝ่ามือ', view: 'topfront', focus: 'arms', pg: ['i:36'], trace: 'index', mp: 'transverse',
    frames: [[0.7, both('elF', 90), 'Supination'], [1.4, { ...both('elF', 90), ...both('pro', 160) }, 'Pronation']],
    meas: { k: ['proR'], off: -80, pos: 'Pronation', neg: 'Supination', rom: [-80, 80] },
    rom: ['Supination 0–80°', 'Pronation 0–80° (วัดจากท่านิ้วโป้งชี้ขึ้น · รวม ≈ 160°)'],
    note: ['กระดูก radius หมุนไขว้รอบ ulna โดย ulna อยู่กับที่'] },
  { id: 'th-fx', g: 'นิ้วหัวแม่มือ', jn: 'Thumb', t: 'Thumb Flexion / Extension · นิ้วหัวแม่มือ', r0: 'นิ้วหัวแม่มือเหยียดอยู่ด้านข้างของฝ่ามือ (Thumb Extension)', th: 'งอนิ้วโป้งเข้าหาฝ่ามือ–เหยียดออก', view: 'front', focus: 'hand', trace: 'thumb', extra: true, mp: 'frontal',
    frames: [[0.5, {}, ''], [1.1, { ...both('thO2', 15), ...both('thF', 50), ...both('thI', 80) }, 'Flexion'], [1.1, {}, ''], [1, { ...both('thO2', -20), ...both('thI', -20) }, 'Extension']],
    meas: { k: ['thIR'], pos: 'Flexion (IP)', neg: 'Extension (IP)', rom: [-20, 80] },
    rom: ['CMC flexion 0–15° · extension 0–20°', 'MCP flexion 0–50°', 'IP flexion 0–80° · extension 0–20°'],
    note: ['ในท่ามาตรฐาน นิ้วโป้งหมุนตั้งฉากกับนิ้วอื่นประมาณ 90° การงอ–เหยียดของนิ้วโป้งจึงเกิดในแนวขนานกับฝ่ามือ (frontal plane) ไม่ใช่ sagittal plane แบบนิ้วอื่น'] },
  { id: 'th-ab', g: 'นิ้วหัวแม่มือ', jn: 'Thumb', t: 'Thumb Abduction / Adduction · นิ้วหัวแม่มือ', r0: 'นิ้วหัวแม่มือแนบข้างนิ้วชี้ = Thumb Adduction — ท่านี้จึงเริ่มจาก Adduction แล้วกางเป็น Abduction', th: 'กางนิ้วโป้งออกมาด้านหน้าฝ่ามือ–หุบกลับ', view: 'right', focus: 'hand', trace: 'thumb', extra: true, mp: 'sagittal',
    frames: [[0.5, {}, 'Adduction'], [1.1, both('thA', 60), 'Abduction']], phase: ['Abduction', 'Adduction'],
    meas: { k: ['thAR'], pos: 'Abduction', neg: 'Adduction', rom: [0, 70] },
    rom: ['Palmar abduction 0–70° (ที่ข้อ CMC)'],
    note: ['Abduction ของนิ้วโป้ง = ยกนิ้วโป้งออกมาตั้งฉากกับฝ่ามือ (ไปด้านหน้า) ในแนว sagittal plane · Adduction = หุบกลับแนบนิ้วชี้'] },
  { id: 'opposition', g: 'นิ้วหัวแม่มือ', jn: 'Thumb', t: 'Thumb Opposition / Reposition · นิ้วหัวแม่มือ', r0: 'นิ้วหัวแม่มืออยู่ในท่า Reposition — เหยียดอยู่ด้านข้าง (lateral) ของฝ่ามือ ยังไม่แตะนิ้วอื่น', th: 'แตะนิ้วหัวแม่มือกับนิ้วอื่น', view: 'front', focus: 'hand', pg: ['i:37'],
    frames: [[0.5, {}, 'Reposition'], [1.2, { ...both('thO1', 70), ...both('thO2', 42), ...both('mcp5', 35), ...both('pip5', 30) }, 'Opposition']] },
  { id: 'circum', g: 'Circumduction', jn: 'Shoulder', t: 'Shoulder Circumduction · แขน', r0: 'แขนห้อยแนบข้างลำตัว (0°) แล้วจึงแกว่งเป็นวง', th: 'แกว่งแขนเป็นวง', view: 'front3', pg: ['i:38'], trace: 'hand',
    fn: t => { const a = t * 2 * Math.PI / 3.2; return { shFR: 60 + 50 * Math.sin(a), shAR: 50 + 45 * Math.cos(a) }; }, label: 'Circumduction',
    note: ['ปลายแขนวาดเป็นวงกลม ตัวแขนกวาดเป็นรูปกรวย (cone) โดยมีข้อไหล่เป็นยอดกรวย = flexion + abduction + extension + adduction ต่อเนื่องกัน'] },

  { id: 'foot-inv', g: 'การเคลื่อนไหวของเท้า', jn: 'Foot', t: 'Foot Inversion / Eversion · เท้า', r0: 'ฝ่าเท้าวางราบ ไม่บิดเข้าในหรือออกนอก (neutral)', th: 'หงายฝ่าเท้าเข้าใน–ออกนอก', view: 'front', focus: 'feet', pg: ['i:39', 'i:40'], mp: 'frontal',
    frames: [[0.5, {}, ''], [1, both('ftI', 35), 'Inversion'], [1, {}, ''], [1, both('ftI', -15), 'Eversion']],
    meas: { k: ['ftIR'], pos: 'Inversion', neg: 'Eversion', rom: [-15, 35] },
    rom: ['Inversion 0–35°', 'Eversion 0–15°'], note: ['เกิดที่ข้อต่อใต้ตาลัส (subtalar joint) เป็นหลัก'] },
  { id: 'foot-pd', g: 'การเคลื่อนไหวของเท้า', jn: 'Ankle', t: 'Ankle Plantar Flexion / Dorsiflexion · ข้อเท้า', r0: 'ข้อเท้าอยู่ที่ 0° (neutral) — เท้าตั้งฉาก 90° กับขา ไม่กระดกขึ้นหรือลง', th: 'กระดกข้อเท้าลง–ขึ้น', view: 'right', focus: 'feet', pg: ['i:39', 'i:40'], trace: 'foot', mp: 'sagittal',
    frames: [[0.5, {}, ''], [1.1, both('anD', -50), 'Plantar flexion'], [1.1, {}, ''], [1, both('anD', 20), 'Dorsiflexion']],
    meas: { k: ['anDR'], pos: 'Dorsiflexion', neg: 'Plantar flexion', rom: [-50, 20], arc: { op: 'anDR', pb: 'tibia_R', fb: 'tibia_R' } },
    rom: ['Plantar flexion 0–50°', 'Dorsiflexion 0–20°'] },
  { id: 'toe-fx', g: 'การเคลื่อนไหวของเท้า', jn: 'Toe', t: 'Toe Flexion / Extension · นิ้วเท้า', r0: 'นิ้วเท้าเหยียดราบ ชี้ไปด้านหน้า (0°)', th: 'งอนิ้วเท้าลง–กระดกนิ้วเท้าขึ้น', view: 'right', focus: 'feet', trace: 'foot', extra: true, mp: 'sagittal',
    frames: [[0.5, {}, ''], [1, toes(40, 35), 'Flexion'], [1, {}, ''], [1, toes(-65, -40), 'Extension']],
    meas: { k: ['toe1R'], pos: 'Flexion', neg: 'Extension', rom: [-70, 45] },
    rom: ['นิ้วหัวแม่เท้า (MTP) flexion 0–45° · extension 0–70°', 'นิ้วเท้าอื่น (MTP) flexion ≈ 0–40° · extension ≈ 0–40°'],
    note: ['การกระดกนิ้วเท้าขึ้น (extension ของ MTP) สำคัญตอนเดินช่วงปลายเท้ายกพ้นพื้น (toe-off)'] },

  { id: 'sc-elev', g: 'สะบัก (Shoulder girdle)', jn: 'Scapular', t: 'Scapular Elevation / Depression · สะบัก', r0: 'สะบักอยู่ตำแหน่งพัก (neutral) — ไหล่ไม่ยกและไม่กด', th: 'ยักไหล่ขึ้น–กดไหล่ลง', view: 'front', focus: 'arms', trace: 'shoulder', extra: true, mp: 'frontal',
    frames: [[0.5, {}, ''], [1, { ...both('clE', 28), ...both('shZ', -28) }, 'Elevation'], [1, {}, ''], [0.9, { ...both('clE', -8), ...both('shZ', 8) }, 'Depression']],
    meas: { k: ['clER'], pos: 'Elevation', neg: 'Depression', rom: [-10, 30] },
    rom: ['Elevation ≈ 0–30° · Depression ≈ 0–10° (มุมของกระดูกไหปลาร้าที่ข้อต่อ sternoclavicular)'], src: 'ค่าโดยประมาณของการเคลื่อนไหวที่ข้อต่อ sternoclavicular (SC)',
    note: ['ยักไหล่ = กระดูกไหปลาร้าหมุนขึ้นที่ข้อต่อ SC แล้วพาสะบักและแขนขึ้นไปทั้งชุด', 'กล้ามเนื้อหลัก: upper trapezius, levator scapulae (ยกขึ้น) · lower trapezius, pectoralis minor (กดลง)'] },
  { id: 'sc-prot', g: 'สะบัก (Shoulder girdle)', jn: 'Scapular', t: 'Scapular Protraction / Retraction · สะบัก', r0: 'สะบักอยู่ตำแหน่งพัก (neutral) — ไม่ห่อไหล่และไม่บีบสะบัก', th: 'ห่อไหล่ไปด้านหน้า–บีบสะบักเข้าหากัน', view: 'topfront', focus: 'arms', trace: 'shoulder', extra: true, mp: 'transverse',
    frames: [[0.5, {}, ''], [1, { ...both('clP', 20), ...both('shR', -20) }, 'Protraction'], [1, {}, ''], [1, { ...both('clP', -20), ...both('shR', 20) }, 'Retraction']],
    meas: { k: ['clPR'], pos: 'Protraction', neg: 'Retraction', rom: [-20, 20] },
    rom: ['Protraction ≈ 0–20° · Retraction ≈ 0–20° (มุมของกระดูกไหปลาร้าที่ข้อต่อ sternoclavicular)'], src: 'ค่าโดยประมาณของการเคลื่อนไหวที่ข้อต่อ sternoclavicular (SC)',
    note: ['Protraction (abduction ของสะบัก) = สะบักเลื่อนออกห่างแนวกลางหลัง เช่น ตอนดันของหรือชกไปข้างหน้า · กล้ามเนื้อหลัก serratus anterior', 'Retraction (adduction ของสะบัก) = บีบสะบักเข้าหากระดูกสันหลัง · กล้ามเนื้อหลัก rhomboids, middle trapezius'] },

  { id: 'jaw-open', g: 'ขากรรไกร (TMJ)', jn: 'Mandibular', t: 'Mandibular Depression / Elevation · อ้าปาก–หุบปาก', r0: 'ปากหุบ ฟันบน–ล่างสบกัน = Mandibular Elevation — ท่านี้จึงเริ่มจาก Elevation แล้วอ้าปากเป็น Depression', th: 'อ้าปาก (กดขากรรไกรล่างลง)–หุบปาก (ยกขากรรไกรล่างขึ้น)', view: 'right3', focus: 'head', trace: 'chin', extra: true, mp: 'sagittal',
    frames: [[0.5, {}, 'Elevation'], [1.2, { jwD: 24, jwP: 3 }, 'Depression']], phase: ['Depression', 'Elevation'],
    rom: ['อ้าปากได้กว้าง ≈ 40–50 mm (วัดระยะระหว่างปลายฟันหน้าบน–ล่าง)'], src: 'ค่าทั่วไปของผู้ใหญ่ (โดยประมาณ) — แต่ละคนต่างกัน',
    note: ['ช่วงแรกของการอ้าปากเป็นการหมุน (rotation) ของ condyle ในข้อต่อ TMJ ช่วงหลัง condyle เลื่อนไปด้านหน้า (translation) ตามแนว articular eminence', 'หุบปาก: masseter, temporalis, medial pterygoid · อ้าปาก: lateral pterygoid, digastric และกลุ่ม suprahyoid'] },
  { id: 'jaw-prot', g: 'ขากรรไกร (TMJ)', jn: 'Mandibular', t: 'Mandibular Protrusion / Retrusion · ยื่นคาง–หดคาง', r0: 'ขากรรไกรล่างอยู่ตำแหน่งปกติ ฟันสบกัน (Retrusion สุดเกือบเท่าท่าปกติ)', th: 'เลื่อนขากรรไกรล่างไปด้านหน้า–ถอยกลับ', view: 'right', focus: 'head', trace: 'chin', extra: true, mp: 'sagittal',
    frames: [[0.5, {}, 'Retrusion'], [1, { jwD: 4, jwP: 8 }, 'Protrusion']], phase: ['Protrusion', 'Retrusion'],
    rom: ['Protrusion ≈ 7–10 mm', 'Retrusion ≈ 1–2 mm'], src: 'ค่าทั่วไปของผู้ใหญ่ (โดยประมาณ) — แต่ละคนต่างกัน',
    note: ['ยื่นคาง: lateral pterygoid ทั้งสองข้างดึง condyle ไปด้านหน้า · หดคาง: temporalis ส่วนหลัง'] },
  { id: 'jaw-lat', g: 'ขากรรไกร (TMJ)', jn: 'Mandibular', t: 'Mandibular Lateral Deviation · เลื่อนคางไปด้านข้าง', r0: 'คางอยู่แนวกลาง ไม่เลื่อนไปด้านใด', th: 'เลื่อนขากรรไกรล่างไปทางขวา–ซ้าย', view: 'front', focus: 'head', trace: 'chin', extra: true, mp: 'frontal',
    frames: [[0.5, {}, ''], [1, { jwD: 4, jwL: 10 }, 'Lateral deviation (ขวา)'], [1, {}, ''], [1, { jwD: 4, jwL: -10 }, 'Lateral deviation (ซ้าย)']],
    rom: ['Lateral deviation ≈ 8–12 mm ต่อข้าง'], src: 'ค่าทั่วไปของผู้ใหญ่ (โดยประมาณ) — แต่ละคนต่างกัน',
    note: ['เลื่อนคางไปทางขวา: lateral pterygoid ด้านซ้ายดึง condyle ซ้ายไปด้านหน้า ขณะที่ condyle ขวาหมุนอยู่กับที่ (กลับกันเมื่อเลื่อนไปทางซ้าย)'] },
];
// ชื่อเต็มของจังหวะ เช่น Extension → Elbow Extension
const cap = x => x.replace(/(^|[\s/-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
export function moveFull(mv, lab) {
  if (!lab) return '';
  const m = lab.match(/^([^(]*?)(\s*\(.*\))?$/), base = m[1], rest = m[2] || '';
  if (!/^[A-Za-z]/.test(base)) return lab;
  return (mv && mv.jn ? mv.jn + ' ' : '') + cap(base) + rest;
}
export const moveName = m => m.t.split(' · ')[0];
export const moveSub = m => [m.t.split(' · ')[1], m.th].filter(Boolean).join(' · ');
export const MOVE_DEF = {
  Flexion: 'การงอเข้ามา เช่น งอแขน งอข้อมือ งอข้อศอก งอนิ้วมือ ก้มตัว งอเข่า',
  Extension: 'การเหยียดออกไป เช่น เหยียดแขน เหยียดเข่า เหยียดนิ้วมือ',
  Abduction: 'การกางออก เช่น กางแขน กางขา กางนิ้วมือ',
  Adduction: 'การหุบ เช่น หุบแขน หุบขา หุบนิ้วมือ',
  'Internal rotation': 'หรือ medial rotation · การหมุนแขนหรือขาเข้าหาแนวกลางตัว',
  'External rotation': 'หรือ lateral rotation · การหมุนแขนหรือขาออกนอกแนวกลางลำตัว',
  Rotation: 'การหมุนรอบแกนยาวของส่วนนั้น เช่น หันหน้าไปทางซ้าย–ขวา',
  'Lateral flexion': 'การเอียงคอหรือลำตัวไปด้านข้างในแนว frontal plane',
  'Radial deviation': 'หรือ abduction ของข้อมือ · เอียงมือไปทางนิ้วหัวแม่มือ (ด้าน radius)',
  'Ulnar deviation': 'หรือ adduction ของข้อมือ · เอียงมือไปทางนิ้วก้อย (ด้าน ulna)',
  Supination: 'การหงายฝ่ามือ', Pronation: 'การคว่ำฝ่ามือ',
  Opposition: 'การแตะกันระหว่างนิ้วหัวแม่มือและนิ้วอื่น ๆ',
  Circumduction: 'การหมุนหรือแกว่งแขนขาให้เป็นวง',
  Inversion: 'หงายฝ่าเท้าเข้าด้านใน', Eversion: 'หงายฝ่าเท้าออกด้านนอก',
  'Plantar flexion': 'การกระดกข้อเท้าลง', Dorsiflexion: 'การกระดกข้อเท้าขึ้น',
  'Horizontal adduction': 'หรือ horizontal flexion · กวาดแขนที่กางระดับไหล่ไปด้านหน้า เข้าหา/ข้ามแนวกลางลำตัว',
  'Horizontal abduction': 'หรือ horizontal extension · กวาดแขนที่กางระดับไหล่ไปด้านหลัง ออกห่างแนวกลางลำตัว',
  Elevation: 'การยกขึ้น เช่น ยักไหล่ หุบปาก (ยกขากรรไกรล่าง)', Depression: 'การกดลง เช่น กดไหล่ลง อ้าปาก (กดขากรรไกรล่าง)',
  Protraction: 'การเลื่อนไปด้านหน้า เช่น ห่อไหล่ (สะบักกางออกจากแนวกลางหลัง)', Retraction: 'การเลื่อนไปด้านหลัง เช่น บีบสะบักเข้าหากัน',
  Protrusion: 'ยื่นขากรรไกรล่างไปด้านหน้า', Retrusion: 'ถอยขากรรไกรล่างกลับไปด้านหลัง', 'Lateral deviation': 'เลื่อนขากรรไกรล่างไปด้านข้าง',
  Reposition: 'นำนิ้วหัวแม่มือกลับสู่ตำแหน่งเดิมจากท่า opposition',
};

// ---------- ตัวขยับโมเดล ----------
export function createPoser(T, { byName, bones, muscles, armMus, legMus }) {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
  const pts = (n, max = 3000) => { const m = byName[n]; if (!m) return []; const a = m.geometry.attributes.position, st = Math.max(1, a.count / max | 0), o = [];
    for (let i = 0; i < a.count; i += st) o.push(V().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld)); return o; };
  const cen = P => { const c = V(); P.forEach(p => c.add(p)); return c.divideScalar(Math.max(1, P.length)); };
  const ext = P => { let lo = 1e9, hi = -1e9; P.forEach(p => { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); }); return [lo, hi]; };
  const bot = (n, d) => { const P = pts(n), [lo] = ext(P); return cen(P.filter(p => p.y < lo + d)); };
  const top = (n, d) => { const P = pts(n), [, hi] = ext(P); return cen(P.filter(p => p.y > hi - d)); };

  // ---- จุดหมุนของข้อต่อ (คำนวณจากรูปทรงกระดูกจริง) ----
  const J = {}, SIDES = ['R', 'L'];
  for (const s of SIDES) {
    const lat = V(Math.sign(cen(pts('humerus_' + s, 300)).x) || (s === 'R' ? -1 : 1), 0, 0);
    const fP = pts('femur_' + s), [, fhi] = ext(fP), fTop = fP.filter(p => p.y > fhi - 0.045), mx = fTop.map(p => Math.abs(p.x)).sort((a, b) => a - b)[fTop.length >> 1];
    const cP = pts('clavicle_' + s), cx = cP.map(p => Math.abs(p.x)), cLo = Math.min(...cx), cHi = Math.max(...cx), sP = pts('scapula_' + s), [sLo] = ext(sP);
    const j = J[s] = { lat,
      S: top('humerus_' + s, 0.03), E: bot('humerus_' + s, 0.02), W: bot('radius_' + s, 0.012), rTop: top('radius_' + s, 0.012), uBot: bot('ulna_' + s, 0.012),
      H: cen(fTop.filter(p => Math.abs(p.x) <= mx)), K: bot('femur_' + s, 0.02), A: top('talus_' + s, 0.012), ST: cen(pts('talus_' + s)),
      SC: cen(cP.filter(p => Math.abs(p.x) < cLo + 0.012)), AC: cen(cP.filter(p => Math.abs(p.x) > cHi - 0.012)), IA: cen(sP.filter(p => p.y < sLo + 0.012)),
      TP: cen(pts('trapezium_' + s)), mcp: {}, pip: {}, dip: {}, tip: {}, mt: {}, ttip: {} };
    j.S.addScaledVector(lat, -0.012);   // ศูนย์กลางหัวกระดูก humerus อยู่ด้านในกว่าจุดสูงสุดเล็กน้อย
    for (let k = 1; k <= 5; k++) {
      j.mcp[k] = bot(`metacarpal_${k}_${s}`, 0.006); j.pip[k] = bot(`phalanx_h_${k}p_${s}`, 0.004);
      j.dip[k] = k > 1 ? bot(`phalanx_h_${k}m_${s}`, 0.003) : j.pip[k]; j.tip[k] = bot(`phalanx_h_${k}d_${s}`, 0.003);
      const mP = pts(`metatarsal_${k}_${s}`, 600), zx = Math.max(...mP.map(p => p.z));   // หัว metatarsal = ข้อ MTP (ส่วนที่อยู่หน้าสุด)
      j.mt[k] = cen(mP.filter(p => p.z > zx - 0.006)); j.ttip[k] = cen(pts(`phalanx_f_${k}d_${s}`, 200));
    }
  }
  J.L3 = cen(pts('vert_L3')); J.C4 = cen(pts('vert_C4'));
  {  // ขากรรไกรล่าง: condyle = จุดบนสุดด้านหลัง · คาง = จุดหน้าสุด · ระดับฟันล่าง
    const P = pts('mandible', 4000), [lo, hi] = ext(P), T = P.filter(p => p.y > hi - 0.012), zm = T.map(p => p.z).sort((a, b) => a - b)[T.length >> 1], zx = Math.max(...P.map(p => p.z));
    J.TMJ = cen(T.filter(p => p.z <= zm)); J.chin = cen(P.filter(p => p.z > zx - 0.008));
    J.mand = { lo, zx, occl: Math.max(...P.filter(p => p.z > zx - 0.02).map(p => p.y)), hw: Math.max(...P.map(p => Math.abs(p.x))) };
  }
  J.C1 = top('vert_C1', 0.006); J.dens = top('vert_C2', 0.01);
  J.HC = J.R.H.clone().add(J.L.H).multiplyScalar(0.5);
  const FRONT = Z, BACK = V(0, 0, -1), UP = Y, RT = J.R.lat;

  // ---- ชุดกระดูกของแต่ละส่วน ----
  const nm = (arr, s) => arr.map(n => n + '_' + s).filter(n => byName[n]);
  const set = {}; for (const s of SIDES) {
    const hand = nm(['scaphoid', 'lunate', 'triquetrum', 'pisiform', 'trapezium', 'trapezoid', 'capitate', 'hamate', ...[1, 2, 3, 4, 5].map(k => 'metacarpal_' + k),
      ...[1, 2, 3, 4, 5].flatMap(k => ['p', 'm', 'd'].map(q => `phalanx_h_${k}${q}`))], s);
    const foot2 = nm(['calcaneus', 'navicular', 'cuboid', 'cuneiform_1', 'cuneiform_2', 'cuneiform_3', ...[1, 2, 3, 4, 5].map(k => 'metatarsal_' + k),
      ...[1, 2, 3, 4, 5].flatMap(k => ['p', 'm', 'd'].map(q => `phalanx_f_${k}${q}`))], s);
    set['hand' + s] = hand; set['fore' + s] = [...nm(['radius', 'ulna'], s), ...hand]; set['radhand' + s] = [...nm(['radius'], s), ...hand];
    set['arm' + s] = [...nm(['humerus'], s), ...set['fore' + s]]; set['thumb' + s] = nm(['metacarpal_1', 'phalanx_h_1p', 'phalanx_h_1d'], s);
    set['scap' + s] = [...nm(['scapula'], s), ...set['arm' + s]]; set['girdle' + s] = [...nm(['clavicle'], s), ...set['scap' + s]];
    set['foot2' + s] = foot2; set['foot' + s] = [...nm(['talus'], s), ...foot2]; set['shank' + s] = [...nm(['tibia', 'fibula'], s), ...set['foot' + s]];
    set['leg' + s] = [...nm(['femur', 'patella'], s), ...set['shank' + s]];
    for (let k = 1; k <= 5; k++) { set[`f${k}p` + s] = nm([`phalanx_h_${k}p`, `phalanx_h_${k}m`, `phalanx_h_${k}d`], s); set[`f${k}m` + s] = nm([`phalanx_h_${k}m`, `phalanx_h_${k}d`], s); set[`f${k}d` + s] = nm([`phalanx_h_${k}d`], s); }
  }
  const legs = new Set([...set.legR, ...set.legL]);
  const stay = new Set(['hip_L', 'hip_R', 'sacrum', 'coccyx', 'vert_L4', 'vert_L5', 'disc_L3', 'disc_L4', 'disc_L5', ...legs]);
  set.trunk = bones.map(m => m.userData.n).filter(n => !stay.has(n));
  set.upper = bones.map(m => m.userData.n).filter(n => !legs.has(n));
  const SKULL = ['frontal', 'parietal', 'temporal', 'occipital', 'sphenoid', 'ethmoid', 'nasal', 'maxilla', 'zygomatic', 'lacrimal', 'palatine', 'vomer', 'concha', 'mandible', 'hyoid'];
  const isSkull = n => SKULL.includes(n.replace(/_[LR]$/, '')) || /^(tooth|teeth|incus|malleus|stapes)/.test(n);
  set.skull = bones.map(m => m.userData.n).filter(isSkull);
  set.skullC1 = [...set.skull, 'vert_C1'].filter(n => byName[n]);
  set.neck = bones.map(m => m.userData.n).filter(n => isSkull(n) || ['vert_C1', 'vert_C2', 'vert_C3', 'disc_C2', 'disc_C3'].includes(n));

  // ---- นิยามการหมุนของแต่ละข้อ (pivot, แกน, กระดูก, น้ำหนักกล้ามเนื้อ, ทิศทดสอบ) ----
  const OPS = {};
  const op = (key, o) => { // หาทิศหมุนบวกให้ปลายส่วนที่ขยับไปทาง dir · o.tr = เลื่อนตรง (หน่วย mm)
    if (o.tr) { OPS[key] = { ...o, bones: new Set(o.bones) }; return; }
    const ax = o.axis.clone().normalize(), q = o.test.pt.clone().sub(o.pivot).applyAxisAngle(ax, 0.05).add(o.pivot);
    if (q.sub(o.test.pt).dot(o.test.dir) < 0) ax.negate();
    OPS[key] = { ...o, axis: ax, bones: new Set(o.bones) };
  };
  const TRUNKISH = new Set(['m_pectoralis_major', 'm_latissimus_dorsi']);
  const isLegMus = m => legMus(m, 'R') || legMus(m, 'L'), isArmMus = m => armMus(m, 'R') || armMus(m, 'L');
  for (const s of SIDES) {
    const j = J[s], L = j.lat, M = j.lat.clone().negate(), aM = m => armMus(m, s), lM = m => legMus(m, s), Sx = Math.abs(j.S.x), SCx = Math.abs(j.SC.x);
    const other = s === 'R' ? 'L' : 'R';
    const wSh = p => sstep(Sx - 0.075, Sx - 0.03, Math.abs(p.x)) * sstep(j.S.y + 0.07, j.S.y, p.y);
    const wEl = p => sstep(j.E.y + 0.035, j.E.y - 0.035, p.y), wWr = p => sstep(j.W.y + 0.012, j.W.y - 0.02, p.y);
    const wTw = p => p.y >= j.E.y ? 0 : p.y <= j.W.y ? 1 : ease((j.E.y - p.y) / (j.E.y - j.W.y));
    const wHp = p => sstep(j.H.y + 0.03, j.H.y - 0.07, p.y), wKn = p => sstep(j.K.y + 0.035, j.K.y - 0.035, p.y);
    const wAn = p => sstep(j.A.y + 0.015, j.A.y - 0.015, p.y), wFt = p => sstep(j.A.y, j.A.y - 0.03, p.y);
    // ไหล่ทั้งชุด (กระดูกไหปลาร้า + สะบัก): กล้ามเนื้อแขนตามไปทั้งหมด กล้ามเนื้อลำตัว/คอตามเฉพาะบริเวณใกล้ไหล่
    const band = p => (p.x * L.x > 0 ? 1 : 0) * sstep(j.S.y - 0.27, j.S.y - 0.15, p.y) * sstep(j.S.y + 0.13, j.S.y + 0.05, p.y);
    // pectoralis major / latissimus dorsi: เกาะลำตัวเป็นแผ่นกว้าง ให้ขยับตามแขนเฉพาะส่วนที่ใกล้ข้อไหล่
    const trunkish = m => TRUNKISH.has(m.userData.id), own = m => aM(m) && !trunkish(m);
    const gM = m => aM(m) || (!isLegMus(m) && !armMus(m, other));
    const wCl = (p, m) => own(m) ? 1 : band(p) * sstep(SCx + 0.005, SCx + 0.06, Math.abs(p.x));
    const wSc = (p, m) => own(m) ? 1 : band(p) * sstep(SCx + 0.035, SCx + 0.09, Math.abs(p.x));
    const wShM = (p, m) => wSh(p) * (trunkish(m) ? sstep(j.S.y - 0.17, j.S.y - 0.05, p.y) : 1);
    const arm = set['arm' + s], legB = set['leg' + s];
    const scN = Z.clone().multiplyScalar(Math.cos(30 * DEG)).addScaledVector(L, -Math.sin(30 * DEG));   // แนวตั้งฉากกับ scapular plane (เอียง 30° จาก frontal)
    op('clE' + s, { pivot: j.SC, axis: Z, bones: set['girdle' + s], mus: gM, w: wCl, test: { pt: j.AC, dir: UP } });
    op('clP' + s, { pivot: j.SC, axis: Y, bones: set['girdle' + s], mus: gM, w: wCl, test: { pt: j.AC, dir: FRONT } });
    op('scU' + s, { pivot: j.AC, axis: scN, bones: set['scap' + s], mus: gM, w: wSc, test: { pt: j.IA, dir: L } });
    op('shF' + s, { pivot: j.S, axis: X, bones: arm, mus: aM, w: wShM, test: { pt: j.E, dir: FRONT } });
    op('shA' + s, { pivot: j.S, axis: Z, bones: arm, mus: aM, w: wShM, test: { pt: j.E, dir: L } });
    op('shG' + s, { pivot: j.S, axis: X, bones: arm, mus: aM, w: wShM, test: { pt: j.E, dir: FRONT }, dyn: true });   // swing ของ glenohumeral (คำนวณทุกเฟรม)
    op('shZ' + s, { pivot: j.S, axis: Z, bones: arm, mus: aM, w: wShM, test: { pt: j.E, dir: L } });   // ชดเชยให้แขนห้อยตรงขณะยักไหล่
    op('shR' + s, { pivot: j.S, axis: j.E.clone().sub(j.S), bones: arm, mus: aM, w: wShM, test: { pt: j.E.clone().add(V(0, 0, 0.15)), dir: M } });
    op('elF' + s, { pivot: j.E, axis: X, bones: set['fore' + s], mus: aM, w: wEl, test: { pt: j.W, dir: FRONT } });
    op('pro' + s, { pivot: j.rTop, axis: j.uBot.clone().sub(j.rTop), bones: set['radhand' + s], mus: aM, w: wTw, test: { pt: j.W.clone().addScaledVector(L, 0.04), dir: BACK } });
    op('wrF' + s, { pivot: j.W, axis: X, bones: set['hand' + s], mus: aM, w: wWr, test: { pt: j.tip[3], dir: FRONT } });
    op('wrD' + s, { pivot: j.W, axis: Z, bones: set['hand' + s], mus: aM, w: wWr, test: { pt: j.tip[3], dir: L } });
    for (let k = 2; k <= 5; k++) {
      op(`mcp${k}` + s, { pivot: j.mcp[k], axis: X, bones: set[`f${k}p` + s], test: { pt: j.tip[k], dir: FRONT } });
      op(`pip${k}` + s, { pivot: j.pip[k], axis: X, bones: set[`f${k}m` + s], test: { pt: j.tip[k], dir: FRONT } });
      op(`dip${k}` + s, { pivot: j.dip[k], axis: X, bones: set[`f${k}d` + s], test: { pt: j.tip[k], dir: FRONT } });
      if (k !== 3) op(`fab${k}` + s, { pivot: j.mcp[k], axis: Z, bones: set[`f${k}p` + s], test: { pt: j.tip[k], dir: V(Math.sign(j.mcp[k].x - j.mcp[3].x), 0, 0) } });
    }
    op('thF' + s, { pivot: j.mcp[1], axis: Z, bones: set['f1p' + s], test: { pt: j.tip[1], dir: M } });
    op('thI' + s, { pivot: j.pip[1], axis: Z, bones: set['f1m' + s], test: { pt: j.tip[1], dir: M } });
    op('thA' + s, { pivot: j.TP, axis: X, bones: set['thumb' + s], test: { pt: j.tip[1], dir: FRONT } });
    for (let k = 1; k <= 5; k++) op(`toe${k}` + s, { pivot: j.mt[k], axis: X, bones: nm([`phalanx_f_${k}p`, `phalanx_f_${k}m`, `phalanx_f_${k}d`], s), test: { pt: j.ttip[k], dir: V(0, -1, 0) } });
    op('thO1' + s, { pivot: j.TP, axis: Y, bones: set['thumb' + s], test: { pt: j.tip[1], dir: FRONT } });
    op('thO2' + s, { pivot: j.TP, axis: Z, bones: set['thumb' + s], test: { pt: j.tip[1], dir: M } });
    op('hpF' + s, { pivot: j.H, axis: X, bones: legB, mus: lM, w: wHp, test: { pt: j.K, dir: FRONT } });
    op('hpA' + s, { pivot: j.H, axis: Z, bones: legB, mus: lM, w: wHp, test: { pt: j.K, dir: L } });
    op('hpR' + s, { pivot: j.H, axis: j.K.clone().sub(j.H), bones: legB, mus: lM, w: wHp, test: { pt: j.A.clone().add(V(0, 0, 0.12)), dir: M } });
    op('knF' + s, { pivot: j.K, axis: X, bones: set['shank' + s], mus: lM, w: wKn, test: { pt: j.A, dir: BACK } });
    op('anD' + s, { pivot: j.A, axis: X, bones: set['foot' + s], mus: lM, w: wAn, test: { pt: j.A.clone().add(V(0, -0.03, 0.13)), dir: UP } });
    op('ftI' + s, { pivot: j.ST, axis: Z, bones: set['foot2' + s], mus: lM, w: wFt, test: { pt: j.ST.clone().add(V(0, -0.05, 0)), dir: M } });
  }
  const wTr = (p, m) => isArmMus(m) ? 1 : sstep(J.L3.y - 0.04, J.L3.y + 0.08, p.y);
  const wNk = p => sstep(J.C4.y - 0.025, J.C4.y + 0.045, p.y) * sstep(0.13, 0.09, Math.abs(p.x));
  const wHd = p => sstep(J.C1.y - 0.012, J.C1.y + 0.025, p.y) * sstep(0.13, 0.09, Math.abs(p.x));
  const wAt = p => sstep(J.dens.y - 0.02, J.dens.y + 0.012, p.y) * sstep(0.13, 0.09, Math.abs(p.x));
  const upNk = J.C4.clone().add(V(0, 0.15, 0)), face = J.dens.clone().add(V(0, 0.04, 0.12));
  op('trF', { pivot: J.L3, axis: X, bones: set.trunk, mus: () => true, w: wTr, test: { pt: J.L3.clone().add(V(0, 0.5, 0)), dir: FRONT } });
  op('trL', { pivot: J.L3, axis: Z, bones: set.trunk, mus: () => true, w: wTr, test: { pt: J.L3.clone().add(V(0, 0.5, 0)), dir: RT } });
  op('plF', { pivot: J.HC, axis: X, bones: set.upper, mus: () => true, w: (p, m) => isArmMus(m) ? 1 : sstep(J.HC.y - 0.09, J.HC.y + 0.03, p.y), test: { pt: J.HC.clone().add(V(0, 0.4, 0)), dir: FRONT } });
  op('trR', { pivot: J.L3, axis: Y, bones: set.trunk, mus: () => true, w: wTr, test: { pt: J.L3.clone().add(V(0, 0.5, 0.15)), dir: RT } });
  {  // ขากรรไกร: กล้ามเนื้อบริเวณขากรรไกรล่างขยับตาม (ส่วนที่เกาะกะโหลกอยู่กับที่ จึงยืด)
    const D = J.mand, top = J.TMJ.y - 0.01;
    const wJw = p => { const thr = top + (D.occl - top) * sstep(J.TMJ.z + 0.01, D.zx - 0.02, p.z);
      return sstep(thr + 0.005, thr - 0.008, p.y) * sstep(D.lo - 0.03, D.lo - 0.005, p.y) * sstep(D.hw + 0.012, D.hw + 0.002, Math.abs(p.x)) * sstep(J.TMJ.z - 0.03, J.TMJ.z - 0.01, p.z); };
    const jm = m => !isLegMus(m) && !isArmMus(m);
    op('jwD', { pivot: J.TMJ.clone().add(V(0, -0.012, 0)), axis: X, bones: ['mandible'], mus: jm, w: wJw, test: { pt: J.chin, dir: V(0, -1, 0) } });
    op('jwP', { tr: FRONT.clone(), bones: ['mandible'], mus: jm, w: wJw });
    op('jwL', { tr: RT.clone(), bones: ['mandible'], mus: jm, w: wJw });
  }
  op('nkF', { pivot: J.C4, axis: X, bones: set.neck, mus: m => !isLegMus(m), w: wNk, test: { pt: upNk, dir: FRONT } });
  op('nkR', { pivot: J.C4, axis: Y, bones: set.neck, mus: m => !isLegMus(m), w: wNk, test: { pt: J.C4.clone().add(V(0, 0.1, 0.12)), dir: RT } });
  op('nkL', { pivot: J.C4, axis: Z, bones: set.neck, mus: m => !isLegMus(m), w: wNk, test: { pt: upNk, dir: RT } });
  op('hdF', { pivot: J.C1, axis: X, bones: set.skull, mus: m => !isLegMus(m), w: wHd, test: { pt: J.C1.clone().add(V(0, 0.12, 0)), dir: FRONT } });
  op('hdR', { pivot: J.dens, axis: Y, bones: set.skullC1, mus: m => !isLegMus(m), w: wAt, test: { pt: face, dir: RT } });
  // ลำดับ: ข้อส่วนปลายก่อน แล้วค่อยข้อต้น (ข้อต้นพาส่วนปลายที่ขยับแล้วไปด้วย)
  const ORDER = ['dip', 'pip', 'mcp', 'fab', 'thI', 'thF', 'thA', 'thO1', 'thO2', 'wrD', 'wrF', 'pro', 'elF', 'shR', 'shZ', 'shA', 'shF', 'shG', 'scU', 'clE', 'clP', 'toe', 'ftI', 'anD', 'knF', 'hpR', 'hpA', 'hpF', 'jwD', 'jwP', 'jwL', 'hdF', 'hdR', 'nkF', 'nkR', 'nkL', 'trF', 'trL', 'trR', 'plF'];
  const rank = k => { const i = ORDER.findIndex(p => k.startsWith(p)); return i < 0 ? 99 : i; };

  // ---- scapulohumeral rhythm: แยกมุมยกแขนรวม เป็น glenohumeral + สะบัก ----
  function rhythm(A) {   // A: มุมระดับผู้ใช้ (shF/shA = มุมแขนเทียบลำตัว) → คืน { [op]: องศา | Matrix4 }
    const out = { ...A };
    for (const s of SIDES) {
      const f = A['shF' + s] || 0, b = A['shA' + s] || 0; delete out['shF' + s]; delete out['shA' + s];
      if (!f && !b) continue;
      const j = J[s], rd = j.E.clone().sub(j.S).normalize(), oF = OPS['shF' + s], oA = OPS['shA' + s];
      const dir = rd.clone().applyAxisAngle(oA.axis, b * DEG).applyAxisAngle(oF.axis, f * DEG);
      const E = rd.angleTo(rd.clone().applyAxisAngle(oA.axis, b * DEG).applyAxisAngle(oF.axis, Math.max(0, f) * DEG)) / DEG;
      const u = Math.max(0, E - 30) * 0.4;   // 0 ที่ ≤30° · 60° ที่ยกแขน 180° (GH 120° : สะบัก 60°)
      out['clE' + s] = u * 0.4; out['scU' + s] = u * 0.6;
      const G = rot(OPS['clE' + s], out['clE' + s]).multiply(rot(OPS['scU' + s], out['scU' + s]));
      const q = new T.Quaternion().setFromRotationMatrix(G).invert(), want = dir.applyQuaternion(q);
      const sw = new T.Quaternion().setFromUnitVectors(rd, want);
      out['shG' + s] = new T.Matrix4().makeTranslation(j.S.x, j.S.y, j.S.z).multiply(new T.Matrix4().makeRotationFromQuaternion(sw)).multiply(new T.Matrix4().makeTranslation(-j.S.x, -j.S.y, -j.S.z));
    }
    return out;
  }
  const expandKeys = keys => { const o = new Set(keys); for (const s of SIDES) if (o.has('shF' + s) || o.has('shA' + s)) { o.delete('shF' + s); o.delete('shA' + s); o.add('shG' + s); o.add('scU' + s); o.add('clE' + s); } return [...o]; };

  // ---- สถานะเดิม ----
  const restB = new Map(); bones.forEach(m => restB.set(m, { local: m.matrix.clone(), world: m.matrixWorld.clone(), pInv: m.parent.matrixWorld.clone().invert(), auto: m.matrixAutoUpdate }));
  let musRest = new Map();   // mesh -> { attr, normal, P (world), N, W: {op: Float32Array} }
  function rot(o, deg) { if (o.tr) return new T.Matrix4().makeTranslation(o.tr.x * deg / 1000, o.tr.y * deg / 1000, o.tr.z * deg / 1000); return new T.Matrix4().makeTranslation(o.pivot.x, o.pivot.y, o.pivot.z).multiply(new T.Matrix4().makeRotationAxis(o.axis, deg * DEG)).multiply(new T.Matrix4().makeTranslation(-o.pivot.x, -o.pivot.y, -o.pivot.z)); }

  function prepMus(m, keys) {   // แปลงเป็นพิกัดโลก (float) ครั้งเดียว แล้วคำนวณน้ำหนักของแต่ละข้อ
    let r = musRest.get(m);
    if (!r) {
      const g = m.geometry, a = g.attributes.position, n = g.attributes.normal, P = new Float32Array(a.count * 3), N = new Float32Array(a.count * 3);
      const v = V(), nm3 = new T.Matrix3().getNormalMatrix(m.matrixWorld);
      for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); P.set([v.x, v.y, v.z], i * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm3).normalize(); N.set([v.x, v.y, v.z], i * 3); }
      r = { attr: a, normal: n, local: m.matrix.clone(), auto: m.matrixAutoUpdate, cull: m.frustumCulled, P, N, W: {} };
      g.setAttribute('position', new T.BufferAttribute(P.slice(), 3)); g.setAttribute('normal', new T.BufferAttribute(N.slice(), 3));
      m.matrixAutoUpdate = false; m.matrix.copy(m.parent.matrixWorld).invert(); m.updateMatrixWorld(true); m.frustumCulled = false;
      musRest.set(m, r);
    }
    for (const k of keys) if (!(k in r.W)) { const o = OPS[k], w = new Float32Array(r.P.length / 3), p = V(); let any = 0;
      for (let i = 0; i < w.length; i++) { p.fromArray(r.P, i * 3); w[i] = o.w(p, m); if (w[i] > 0.001) any++; }
      if (!any) { r.W[k] = null; continue; }
      const idx = new Uint32Array(any), ww = new Float32Array(any); let c = 0;   // เก็บเฉพาะจุดที่มีน้ำหนัก (เร็วกว่าวนทุกจุด)
      for (let i = 0; i < w.length; i++) if (w[i] > 0.001) { idx[c] = i; ww[c++] = w[i]; }
      r.W[k] = { idx, w: ww }; }
    return r;
  }

  function planOf(r, keys) {   // แบ่งจุดของกล้ามเนื้อเป็นกลุ่มตามข้อที่มีผล (คำนวณครั้งเดียวต่อท่า)
    const sig = keys.join(','); if (r.plan && r.plan.sig === sig) return r.plan;
    const ks = keys.filter(k => r.W[k]), n = r.P.length / 3;
    const D = ks.map(k => { const d = new Float32Array(n), W = r.W[k]; for (let c = 0; c < W.idx.length; c++) d[W.idx[c]] = W.w[c]; return d; });
    const groups = new Map(), part = [];
    for (let i = 0; i < n; i++) { let code = 0, partial = false;
      for (let j = 0; j < ks.length; j++) { const w = D[j][i]; if (w > 0.999) code |= 1 << j; else if (w > 0.001) { partial = true; break; } }
      if (partial) part.push(i); else if (code) { let g = groups.get(code); if (!g) groups.set(code, g = []); g.push(i); } }
    const pidx = Uint32Array.from(part);
    return r.plan = { sig, ks, G: [...groups].map(([code, arr]) => ({ ks: ks.filter((_, j) => code & (1 << j)), idx: Uint32Array.from(arr) })),
      pidx, PW: D.map(d => { const w = new Float32Array(pidx.length); for (let c = 0; c < pidx.length; c++) w[c] = d[pidx[c]]; return w; }) };
  }
  let cur = null;   // { keys, mus: [mesh] }
  const CM = new Map();   // ชื่อกระดูก -> เมทริกซ์รวมของท่าปัจจุบัน (ใช้วาดส่วนโค้งองศาและเส้นทางการเคลื่อนที่)
  function use(keys, withMus = true) {   // เตรียมข้อที่ท่านี้ใช้
    keys = expandKeys(keys).filter(k => OPS[k]).sort((a, b) => rank(a) - rank(b));
    const mus = withMus ? muscles().filter(m => keys.some(k => OPS[k].mus && OPS[k].mus(m))) : [];
    mus.forEach(m => prepMus(m, keys.filter(k => OPS[k].mus && OPS[k].mus(m))));
    cur = { keys, mus: mus.filter(m => { const W = musRest.get(m).W; return keys.some(k => W[k]); }) };   // เฉพาะมัดที่ขยับจริง
    cur.mus.forEach(m => planOf(musRest.get(m), keys));
  }
  function apply(ang) {   // ang: { op: องศา } (มุมระดับผู้ใช้)
    if (!cur) return;
    const A = rhythm(ang);
    const Ms = cur.keys.map(k => { const v = A[k]; return [k, v && v.isMatrix4 ? v : Math.abs(v || 0) > 1e-4 ? rot(OPS[k], v) : null]; });
    CM.clear();
    for (const m of bones) {
      const r = restB.get(m), n = m.userData.n; let C = null;
      for (const [k, M] of Ms) if (M && OPS[k].bones.has(n)) C = C ? M.clone().multiply(C) : M.clone();
      if (C) CM.set(n, C);
      if (C || m.userData._posed) { m.matrixAutoUpdate = false; m.matrix.copy(r.pInv).multiply(C ? C.clone().multiply(r.world) : r.world); m.matrixWorldNeedsUpdate = true; m.userData._posed = !!C; }
    }
    const Mk = new Map(Ms), M3k = new Map(Ms.map(([k, M]) => [k, M && new T.Matrix3().setFromMatrix4(M)])), C = new T.Matrix4();
    for (const m of cur.mus) {
      const r = musRest.get(m), pa = m.geometry.attributes.position, na = m.geometry.attributes.normal, P = pa.array, N = na.array, pl = planOf(r, cur.keys);
      P.set(r.P); N.set(r.N);
      // กลุ่มจุดที่น้ำหนักเต็มทุกข้อ: รวมเมทริกซ์เป็นตัวเดียวแล้วคูณครั้งเดียว
      for (const g of pl.G) { let any = false; C.identity(); for (const k of g.ks) { const M = Mk.get(k); if (M) { C.premultiply(M); any = true; } } if (!any) continue;
        const e = C.elements, idx = g.idx;
        for (let c = 0; c < idx.length; c++) { const i3 = idx[c] * 3, x = P[i3], y = P[i3 + 1], z = P[i3 + 2], a = N[i3], b = N[i3 + 1], d = N[i3 + 2];
          P[i3] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[i3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[i3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
          N[i3] = e[0] * a + e[4] * b + e[8] * d; N[i3 + 1] = e[1] * a + e[5] * b + e[9] * d; N[i3 + 2] = e[2] * a + e[6] * b + e[10] * d; } }
      // จุดที่น้ำหนักบางส่วน (บริเวณข้อต่อ): ผสมทีละข้อตามลำดับ
      for (let j = 0; j < pl.ks.length; j++) { const M = Mk.get(pl.ks[j]); if (!M) continue; const idx = pl.pidx, w = pl.PW[j], e = M.elements, f = M3k.get(pl.ks[j]).elements;
        for (let c = 0; c < idx.length; c++) { const wi = w[c]; if (wi < 0.001) continue; const i3 = idx[c] * 3;
          const x = P[i3], y = P[i3 + 1], z = P[i3 + 2];   // M เป็น rigid transform (ไม่มี perspective)
          P[i3] = x + (e[0] * x + e[4] * y + e[8] * z + e[12] - x) * wi; P[i3 + 1] = y + (e[1] * x + e[5] * y + e[9] * z + e[13] - y) * wi; P[i3 + 2] = z + (e[2] * x + e[6] * y + e[10] * z + e[14] - z) * wi;
          const a = N[i3], b = N[i3 + 1], d = N[i3 + 2];
          let nx = a + (f[0] * a + f[3] * b + f[6] * d - a) * wi, ny = b + (f[1] * a + f[4] * b + f[7] * d - b) * wi, nz = d + (f[2] * a + f[5] * b + f[8] * d - d) * wi;
          const L = 1 / (Math.hypot(nx, ny, nz) || 1); N[i3] = nx * L; N[i3 + 1] = ny * L; N[i3 + 2] = nz * L; } }
      pa.needsUpdate = true; na.needsUpdate = true;
    }
  }
  function reset() {
    for (const m of bones) { const r = restB.get(m); if (m.userData._posed || m.matrixAutoUpdate !== r.auto) { m.matrix.copy(r.local); m.matrixAutoUpdate = r.auto; m.matrixWorldNeedsUpdate = true; m.userData._posed = false; } }
    for (const [m, r] of musRest) { const g = m.geometry; g.setAttribute('position', r.attr); g.setAttribute('normal', r.normal); m.matrix.copy(r.local); m.matrixAutoUpdate = r.auto; m.frustumCulled = r.cull; m.updateMatrixWorld(true); }
    musRest = new Map(); cur = null; CM.clear();
  }

  // ---- เล่นท่า: minimum-jerk + ค้างที่สุดช่วงการเคลื่อนไหวเล็กน้อย ----
  const HOLD = 0.35, BLEND = 0.6;
  const same = (a, b) => { const ks = new Set([...Object.keys(a), ...Object.keys(b)]); for (const k of ks) if (Math.abs((a[k] || 0) - (b[k] || 0)) > 1e-3) return false; return true; };
  const lerpA = (a, b, k) => { const o = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach(x => { o[x] = (a[x] || 0) + ((b[x] || 0) - (a[x] || 0)) * k; }); return o; };
  function seqOf(mv) {
    if (mv._seq) return mv._seq;
    const F = mv.frames, n = F.length, s = [];
    for (let i = 0; i < n; i++) s.push({ d: F[i][0], a: F[i][1], lab: F[i][2] });
    for (let i = n - 2; i >= 0; i--) s.push({ d: F[i + 1][0], a: F[i][1], lab: F[i][2] });
    s.forEach((x, i) => { const p = s[(i + s.length - 1) % s.length]; x.from = p.a; x.plab = p.lab; x.h = same(p.a, x.a) ? 0 : HOLD; });
    mv._seq = { s, total: s.reduce((t, x) => t + x.d + x.h, 0) };
    return mv._seq;
  }
  function poseAt(mv, t) {   // ค่ามุมของท่า ณ เวลา t (วินาที)
    if (mv.fn) return { a: mv.fn(t), label: mv.label };
    const { s, total } = seqOf(mv); let u = t % total;
    for (const x of s) {
      if (u < x.d + x.h) { const k = mj(u / x.d); return { a: lerpA(x.from, x.a, k), label: (x.lab ? (k > 0.5 ? x.lab : x.plab) : (k < 1 ? x.plab : '')) || '' }; }
      u -= x.d + x.h;
    }
    return { a: {}, label: '' };
  }
  const keysOf = mv => mv.fn ? Object.keys(mv.fn(0)) : mv.frames ? [...new Set(mv.frames.flatMap(f => Object.keys(f[1])))] : [];
  let play = null, last = null, speed = 1;
  function start(mv) {
    const from = last && performance.now() - last.t < 250 && Object.keys(last.a).length ? last.a : null;
    stop(); last = null;
    if (!mv.frames && !mv.fn && !from) return;
    use([...keysOf(mv), ...(from ? Object.keys(from) : [])]);
    play = { mv, t0: performance.now(), paused: false, pt: 0, label: '', a: from || {}, from };
  }
  function stop() { if (play) last = { a: play.a, t: performance.now() }; play = null; reset(); }
  function home(cb) {   // ค่อย ๆ กลับสู่ท่ามาตรฐาน แล้วเรียก cb
    if (!play) return cb && cb();
    play = { mv: { home: true }, t0: performance.now(), paused: false, pt: 0, label: '', a: play.a, from: play.a, cb };
  }
  function tick(now) {   // คืนค่า true ถ้าต้องวาดใหม่
    if (!play || play.paused) return false;
    const t = play.pt = play.from && play.mv.home ? (now - play.t0) / 1000 : (now - play.t0) / 1000 * speed;
    let r;
    if (play.mv.home || (!play.mv.frames && !play.mv.fn)) {
      const k = mj(t / BLEND); r = { a: lerpA(play.from, {}, k), label: '' };
      if (k >= 1) { const cb = play.cb; play = null; reset(); last = null; if (cb) setTimeout(cb, 0); return true; }
    } else {
      r = poseAt(play.mv, t);
      if (play.from && t < BLEND) r.a = lerpA(play.from, r.a, mj(t / BLEND)); else play.from = null;
    }
    apply(r.a); play.a = r.a; play.label = r.label; return true;
  }
  function pause(p) { if (!play) return; if (p) { play.paused = true; } else { play.paused = false; play.t0 = performance.now() - play.pt * 1000 / speed; } }
  function seek(t) {   // กระโดดไปเวลา t (วินาที) ของท่า
    if (!play || play.mv.home || (!play.mv.frames && !play.mv.fn)) return;
    play.from = null; const r = poseAt(play.mv, t); apply(r.a); play.a = r.a; play.label = r.label; play.pt = t; play.t0 = performance.now() - t * 1000 / speed;
  }
  function peaks(mv) { if (!mv.frames) return []; const { s } = seqOf(mv); let t = 0; return s.slice(0, mv.frames.length).map(x => { t += x.d + x.h; return t - x.h / 2 - (x.h ? 0 : 0.01); }); }
  function setSpeed(x) { if (play && !play.mv.home) play.t0 = performance.now() - play.pt * 1000 / x; speed = x; }
  function boxOf(mv, list) {   // กรอบที่ครอบทุกจังหวะของท่า (ใช้จัดกล้อง)
    const b = new T.Box3(); list.forEach(m => b.expandByObject(m)); if (!mv.frames && !mv.fn) return b;
    const was = cur; use(keysOf(mv), false);
    const samples = mv.fn ? [0, .8, 1.6, 2.4].map(t => mv.fn(t)) : mv.frames.map(f => f[1]);
    for (const a of samples) { apply(a); list.forEach(m => { m.updateMatrixWorld(true); b.expandByObject(m); }); }
    apply({}); list.forEach(m => m.updateMatrixWorld(true)); cur = was; CM.clear();
    return b;
  }

  // ---- มาตรวัดมุม / ส่วนโค้งองศา / เส้นทางการเคลื่อนที่ ----
  const I4 = new T.Matrix4();
  function gauge() {
    const mv = play && play.mv, m = mv && mv.meas; if (!m) return null;
    const a = play.a, val = m.k.reduce((t, k) => t + (a[k] || 0), 0) + (m.off || 0);
    return { val, name: val >= 0 ? m.pos : m.neg, rom: m.rom, parts: m.parts && m.parts.map(([k, t]) => [t, a[k] || 0]) };
  }
  function arc() {
    const mv = play && play.mv, m = mv && mv.meas, ar = m && m.arc; if (!ar) return null;
    const o = OPS[ar.op]; if (!o) return null;
    const ang = m.k.reduce((t, k) => t + (play.a[k] || 0), 0); if (Math.abs(ang) < 0.5) return null;
    const s = ar.op.slice(-1), base = ar.at ? J[s][ar.at] : o.pivot, Cp = ar.pb && CM.get(ar.pb) || I4, Cf = ar.fb && CM.get(ar.fb) || I4, R3 = new T.Matrix3().setFromMatrix4(Cf);
    const pivot = base.clone().applyMatrix4(Cp), axis = o.axis.clone().applyMatrix3(R3).normalize();
    const v0 = o.test.pt.clone().sub(base).applyMatrix3(R3), len = v0.length();
    const from = v0.projectOnPlane(axis); if (from.lengthSq() < 1e-8) return null; from.normalize();
    return { pivot, axis, from, ang, r: Math.min(0.24, Math.max(0.035, len * 0.55)) };
  }
  const TRACE = {
    hand: () => ['phalanx_h_3d_R', J.R.tip[3]], index: () => ['phalanx_h_2d_R', J.R.tip[2]],
    foot: () => ['phalanx_f_1d_R', cen(pts('phalanx_f_1d_R', 200))], head: () => ['nasal_R', cen(pts('nasal_R', 200))],
    thumb: () => ['phalanx_h_1d_R', J.R.tip[1]], chin: () => ['mandible', J.chin], shoulder: () => ['clavicle_R', J.R.AC],
  };
  const traceCache = {};
  function trace() {
    const mv = play && play.mv; if (!mv || !mv.trace || !TRACE[mv.trace]) return null;
    const [n, p] = traceCache[mv.trace] || (traceCache[mv.trace] = TRACE[mv.trace]());
    return p.clone().applyMatrix4(CM.get(n) || I4);
  }

  return { start, stop, home, tick, pause, seek, peaks, setSpeed, boxOf, gauge, arc, trace,
    get label() { return play?.label || ''; }, get playing() { return !!play && !play.paused; }, get active() { return !!play; }, get speed() { return speed; }, get stats() { if (!cur) return null; let w = 0, c = 0; cur.mus.forEach(m => { const r = musRest.get(m); c += r.P.length / 3; cur.keys.forEach(k => { if (r.W[k]) w += r.W[k].idx.length; }); }); return { keys: cur.keys.length, mus: cur.mus.length, verts: c, weighted: w }; }, get move() { return play && play.mv; }, J, OPS };
}
