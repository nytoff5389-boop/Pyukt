// ข้อความทั้งหมดของหน้า แก้ตรงนี้ที่เดียว เนื้อหาหลักมาจากรายงานของกลุ่ม
// แก้ headline / lines / number ได้อิสระ ห้ามเปลี่ยน id เพราะภาพ 3 มิติจับจังหวะจาก id
// word = คำภาษาอังกฤษตัวยักษ์หลังสมอง, accent = คำโปรยตัวเอียง, sources = id จาก sources.js
const beat = (id, headline, lines, sources = [], extra = {}) => ({ id, headline, lines, sources, number: null, ...extra });

export const CONTENT = {
  meta: { title: 'Hemiplegia', titleTh: 'โรคอัมพาตครึ่งซีก', group: 'กลุ่มที่ 5' },
  scenes: [
    {
      id: 'opening', title: 'Hemiplegia', word: 'HEMIPLEGIA', accent: 'half the body, silent',
      beats: [
        beat('opening-title', 'โรคอัมพาตครึ่งซีก', ['ร่างกายครึ่งหนึ่ง ที่สมองสั่งไม่ได้']),
        beat('opening-definition', 'อัมพาต ไม่ใช่อัมพฤกษ์', [
          'Hemiplegia (อัมพาต) ขยับไม่ได้',
          'Hemiparesis (อัมพฤกษ์) ขยับได้ แต่แรงน้อยลง',
        ], ['praram9']),
      ],
    },
    {
      id: 'symptoms', title: 'อาการและพฤติกรรม', word: 'SILENT', accent: 'one side stops answering',
      beats: [
        beat('symptoms-opposite', 'สมองซ้ายเสีย ร่างกายขวาขยับไม่ได้', ['อาการออกฝั่งตรงข้ามกับสมองที่เสียหาย'], ['cleveland', 'sp-umn']),
        beat('symptoms-movement', 'การเคลื่อนไหว', ['อัมพาตเฉียบพลันที่ร่างกายซีกเดียว', 'กล้ามเนื้ออ่อนแรง หรือแข็งเกร็ง', 'เดินลำบาก ทรงตัวไม่ดี'], ['kle', 'phyathai']),
        beat('symptoms-face', 'ใบหน้า การพูด การกลืน', ['หน้าเบี้ยว', 'พูดลำบาก', 'กลืนลำบาก'], ['kle', 'phyathai']),
        beat('symptoms-senses', 'ความรู้สึกและการมองเห็น', ['ชา หรือรับความรู้สึกได้น้อยลง', 'มองเห็นผิดปกติด้านใดด้านหนึ่ง'], ['kle', 'phyathai']),
        beat('symptoms-behaviour', 'พฤติกรรมและอารมณ์', ['ละเลยร่างกายซีกที่มีอาการ', 'มีปัญหาด้านความจำ การคิด การเรียนรู้', 'อ่อนล้าง่าย อารมณ์ไม่มั่นคง'], ['kle', 'phyathai']),
        beat('symptoms-children', 'ถ้าเกิดในเด็ก', ['พัฒนาการล่าช้า', 'ท่าทางผิดปกติ เดินลำบาก'], ['kle', 'phyathai']),
      ],
    },
    {
      id: 'cause', title: 'สาเหตุและสมองส่วนที่เกี่ยวข้อง', word: 'INSIDE', accent: 'where the signal breaks',
      beats: [
        beat('cause-stroke-types', 'Stroke สาเหตุที่พบบ่อยที่สุด', ['Ischemic หลอดเลือดตีบหรืออุดตัน สมองขาดเลือด', 'Hemorrhagic หลอดเลือดแตก เลือดกดเบียดสมอง'], ['cleveland', 'praram9']),
        beat('cause-others', 'สาเหตุอื่น', ['บาดเจ็บที่ศีรษะและไขสันหลัง / เนื้องอกในสมอง', 'การติดเชื้อ / ปลอกประสาทเสื่อมแข็ง (MS)', 'สมองพิการแต่กำเนิด (Cerebral palsy)'], ['cleveland', 'physiopedia']),
        beat('cause-motor-cortex', 'จุดเริ่มต้นของคำสั่ง', ['Primary motor area สั่งให้กล้ามเนื้อขยับ', 'Primary somatosensory area รับความรู้สึก', 'ถ้าส่วนสั่งการเสียหาย ก็คุมการเคลื่อนไหวไม่ได้'], ['zao', 'sp-precentral']),
        beat('cause-internal-capsule', 'Internal capsule จุดเล็กที่เสียหายหนัก', ['ใยประสาทสั่งการมารวมกันแน่นตรงนี้', 'เส้นเลือดเล็กๆ ตีบหรือแตก ก็อัมพาตได้ทั้งแขนและขา'], ['zao', 'sp-umn']),
        beat('cause-basal-ganglia', 'Basal ganglia และ Thalamus', ['ช่วยให้เคลื่อนไหวราบรื่น และส่งต่อความรู้สึก', 'มักเสียหายจากเลือดออกเพราะความดันสูง'], ['zao']),
        beat('cause-decussation', 'จุดที่คำสั่งข้ามฝั่ง', ['ใยประสาทไขว้กันที่ Medulla (Pyramidal decussation)', 'สมองซ้ายคุมร่างกายขวา สมองขวาคุมร่างกายซ้าย'], ['sp-lcst', 'sp-umn']),
        beat('cause-spinal', 'ไขสันหลังส่วนคอ', ['อยู่ใต้จุดไขว้', 'เสียหายซีกไหน อัมพาตซีกนั้น'], ['sp-umn', 'physiopedia']),
      ],
    },
    {
      id: 'treatment', title: 'การรักษา', word: 'RESTART', accent: 'teach the signal a way back',
      beats: [
        beat('treatment-medication', 'รักษาด้วยยา', ['ยาละลายลิ่มเลือด เมื่อขาดเลือดและเข้าเกณฑ์', 'ยาควบคุมความดันโลหิต ในบางราย'], ['praram9', 'aha-ais2026'], { number: { value: '4.5', unit: 'ชั่วโมง', label: 'ช่วงเวลาให้ยาละลายลิ่มเลือด นับจากเริ่มมีอาการ' } }),
        beat('treatment-surgery', 'ผ่าตัดเมื่อจำเป็น', ['เช่น มีเนื้องอก หรือเลือดออกในสมอง'], ['cleveland']),
        beat('treatment-physio', 'กายภาพบำบัด', ['ฝึกกล้ามเนื้อ แขนขา และการทรงตัว', 'ฝึกนั่ง ยืน เดิน'], ['rama', 'praram9']),
        beat('treatment-cimt', 'CIMT ให้แขนข้างอ่อนแรงได้ทำงาน', ['จำกัดแขนข้างปกติ', 'ฝึกใช้แขนข้างที่อ่อนแรงให้มากขึ้น'], ['physiopedia', 'cochrane-cimt']),
        beat('treatment-speech', 'ฝึกพูดและฝึกกลืน', ['สื่อสารได้ และกินอาหารได้อย่างปลอดภัย'], ['cleveland']),
        beat('treatment-ongoing', 'ฟื้นฟูต่อเนื่อง', ['ฝึกกิจวัตรประจำวัน ดูแลโภชนาการ', 'จัดบ้านให้ปลอดภัย', 'มีครอบครัวเป็นกำลังใจ'], ['rama', 'praram9']),
      ],
    },
    {
      id: 'sources', title: 'แหล่งที่มา', word: 'THANK YOU', accent: 'read further',
      beats: [
        beat('sources-list', 'แหล่งที่มา', [], []),
        beat('sources-closing', 'อ่อนแรงครึ่งซีกกะทันหัน อย่ารอ', ['โทร 1669 หรือไปโรงพยาบาลทันที']),
      ],
    },
  ],
};
