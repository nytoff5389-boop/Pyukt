// PayapA+ · หน้าสมอง (บทที่ 5 The Nervous I) — ย้อมสี Brodmann areas บนภาพสมอง 3 มิติ (Anatomography) + แตะเพื่อดูชื่อ + ทดสอบตัวเอง
// ภาพฐานและ label map สร้างด้วย tools/dev/brain_masks.py · แกลเลอรีสร้างด้วย tools/dev/build_brain_gal.py
import { AREAS, LOBES, TERMS, GROUPS, TOPICS } from './brain_data.js?v=1797755056';
import { MOVES, moveName, moveSub } from './pose.js?v=1797755056';
if (window.HN_SPLASH) window.HN_SPLASH.step(40);
const [META, GAL] = await Promise.all(['brain/meta.json', 'brain/gal.json'].map(u => fetch(u + '?v=1797755056').then(r => r.json())));
if (window.HN_SPLASH) window.HN_SPLASH.step(60);

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const stage = $('#stage');
const TP = id => TOPICS.find(t => t.id === id);
const topicOf = k => LOBES[k] ? 'lobes' : (TOPICS.find(t => t.id !== 'all' && (t.areas || []).includes(k)) || TP('all')).id;
const VIEWS = { lat: 'ด้านข้าง (lateral)', med: 'ด้านใน (medial)', lob: 'กลีบสมอง (lobes)' };

// ---------- สถานะ ----------
const st = { t: null, focus: null, hist: [], all: true, num: true };
const qz = { on: false, ans: null, opts: [], pick: null, n: 0, ok: 0, view: 'lat' };
let cur = null;

// ---------- ภาพสมอง + label map ----------
const K = 2;   // วาดที่ 2 เท่า ให้ตัวเลขคมเมื่อซูม
const V = {};
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function view(v) {
  if (V[v]) return V[v];
  const m = META[v], order = v === 'lob' ? META.lobes : META.order;
  const [img, li] = await Promise.all([loadImg(`brain/${v}.webp?v=1797755056`), loadImg(`brain/${v}-lab.png?v=1797755056`)]);
  const c = document.createElement('canvas'); c.width = m.w; c.height = m.h; const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(li, 0, 0); const d = x.getImageData(0, 0, m.w, m.h).data, n = m.w * m.h, lab = new Uint8Array(n), edge = new Uint8Array(n);
  for (let i = 0; i < n; i++) lab[i] = Math.round(d[i * 4] / 16);
  for (let y = 1; y < m.h - 1; y++) for (let xx = 1; xx < m.w - 1; xx++) { const i = y * m.w + xx, l = lab[i]; if (l && (lab[i - 1] !== l || lab[i + 1] !== l || lab[i - m.w] !== l || lab[i + m.w] !== l)) edge[i] = 1; }
  return (V[v] = { v, img, lab, edge, w: m.w, h: m.h, order, cen: m.cen });
}
const info = k => AREAS[k] || LOBES[k];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// ตำแหน่งป้ายตัวเลขที่เลื่อนออกจากจุดกลาง (แอเรียเล็กที่อยู่ชิดกัน) — [x, y] เป็นสัดส่วนของภาพ
const PIN = { lat: { '43': [0.36, 0.70], '41': [0.45, 0.76], '42': [0.56, 0.74], '22': [0.66, 0.63], '11': [0.12, 0.79], '10': [0.05, 0.47] } };
let lastUrl = null;
async function render(v) {
  const d = await view(v), W = d.w * K, H = d.h * K;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.drawImage(d.img, 0, 0, W, H);
  // อัลฟาและสีของแต่ละป้าย: แอเรียของหัวข้อ = เข้ม · แอเรียอื่น = จาง (ถ้าเปิด "ย้อมทุกแอเรีย") · โหมดทดสอบ = เฉพาะข้อที่ถาม
  const A = new Float32Array(32), C = [], strong = new Set();
  d.order.forEach((k, i) => {
    const l = i + 1, a = info(k); C[l] = rgb(qz.on && !qz.pick ? '#ffd400' : a.c);
    if (qz.on) { if (k === qz.ans) { A[l] = .78; strong.add(k); } return; }
    const hl = st.focus ? st.focus === k : (cur.areas.includes(k));
    if (hl) { A[l] = .74; strong.add(k); } else if (st.all) A[l] = .3;
  });
  const id = x.getImageData(0, 0, W, H), p = id.data;
  for (let yy = 0; yy < H; yy++) {
    const ly = (yy / K | 0) * d.w;
    for (let xx = 0; xx < W; xx++) {
      const li = ly + (xx / K | 0), l = d.lab[li]; if (!l || !A[l]) continue;
      const o = (yy * W + xx) * 4, cc = C[l], lum = (p[o] + p[o + 1] + p[o + 2]) / 765;
      let a = A[l], sh = .3 + .9 * lum;
      if (d.edge[li] && a > .5) { a = .95; sh = .45; }
      p[o] = p[o] * (1 - a) + Math.min(255, cc[0] * sh) * a; p[o + 1] = p[o + 1] * (1 - a) + Math.min(255, cc[1] * sh) * a; p[o + 2] = p[o + 2] * (1 - a) + Math.min(255, cc[2] * sh) * a;
    }
  }
  x.putImageData(id, 0, 0);
  // ป้ายตัวเลข
  if (st.num && !(qz.on && !qz.pick)) {
    x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const k of d.order) {
      if (!d.cen[k] || (!strong.has(k) && !(st.all && !qz.on))) continue;
      const a = info(k), t = v === 'lob' ? a.name : a.ba.replace(/ /g, ''), big = strong.has(k);
      const [cx, cy] = d.cen[k], [px, py] = (PIN[v] || {})[k] || [cx, cy], X = px * W, Y = py * H;
      x.font = `700 ${big ? 30 : 24}px Inter,sans-serif`;
      const tw = x.measureText(t).width + (big ? 26 : 20), th = big ? 44 : 36;
      if (px !== cx || py !== cy) { x.strokeStyle = 'rgba(0,0,0,.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx * W, cy * H); x.lineTo(X, Y); x.stroke(); x.fillStyle = '#000'; x.beginPath(); x.arc(cx * W, cy * H, 6, 0, 7); x.fill(); }
      x.globalAlpha = big ? 1 : .85; x.fillStyle = a.c; x.strokeStyle = 'rgba(0,0,0,.8)'; x.lineWidth = 3;
      x.beginPath(); x.roundRect(X - tw / 2, Y - th / 2, tw, th, th / 2); x.fill(); x.stroke();
      x.fillStyle = lightC(a.c) ? '#111' : '#fff'; x.fillText(t, X, Y + 1); x.globalAlpha = 1;
    }
  }
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  if (lastUrl) setTimeout(((u) => () => URL.revokeObjectURL(u))(lastUrl), 4000);
  return (lastUrl = URL.createObjectURL(blob));
}
const lightC = h => { const [r, g, b] = rgb(h); return r * .299 + g * .587 + b * .114 > 160; };

// ---------- รายการภาพของหัวข้อ ----------
function slidesOf(t) {
  const L = [];
  if (t.areas) for (const v of ['lat', 'med']) if (t.areas.some(k => META[v].cen[k])) L.push({ dye: v, th: `brain/${v}-t.jpg?v=1797755056`, cap: 'ย้อมสี · ' + VIEWS[v] });
  if (t.lobes) L.push({ dye: 'lob', th: 'brain/lob-t.jpg?v=1797755056', cap: 'ย้อมสี · ' + VIEWS.lob });
  if (t.id === 'vis') L.reverse();   // BA17 อยู่ด้าน medial เป็นหลัก
  for (const g of t.gal || []) for (const x of GAL[g] || []) if (!L.some(y => y.f === x.f)) L.push({ ...x, src: 'brain/g/' + x.f, th: 'brain/g/' + x.f });
  return L;
}

// ---------- เปิดหัวข้อ ----------
function open(id, focus, o = {}) {
  const t = TP(id) || TP('all');
  if (!o.nohist && cur && (st.t !== t.id || st.focus !== (focus || null))) st.hist.push([st.t, st.focus]);
  const same = cur && st.t === t.id;
  cur = { ...t, areas: t.areas || (t.lobes ? Object.keys(LOBES) : []) }; st.t = t.id;
  st.focus = focus && (cur.areas.includes(focus)) ? focus : null;
  if (qz.on && !o.quiz) qz.on = false;
  syncTools(); renderPanel(); renderCrumbs(); syncNav();
  if (!same) syncImg(o.view); else redraw();
  const h = '#t/' + t.id + (st.focus ? '/' + st.focus : ''); if (location.hash !== h) history.replaceState(null, '', h);
}
function setFocus(k) { open(st.t, k); }

// ---------- แผงข้อมูล ----------
const sec = (t, b) => b ? `<section><h4>${esc(t)}</h4>${b}</section>` : '';
const ul = L => `<ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>`;   // ข้อความในข้อมูลมี <b> ได้ (เขียนเองในไฟล์ข้อมูล)
const legend = keys => `<div class="lg">${keys.map(k => { const a = info(k); return `<button class="press${k === st.focus ? ' on' : ''}" data-area="${k}"><i style="background:${a.c}"></i><b>${LOBES[k] ? '' : 'BA ' + esc(a.ba.replace(/ /g, ''))}</b><span>${esc(a.name)}<br><small>${esc(a.th)}</small></span></button>`; }).join('')}</div><p class="hint">แตะชื่อหรือแตะบนภาพ เพื่อย้อมเฉพาะแอเรียนั้นและอ่านรายละเอียด</p>`;
function areaHTML(k) {
  const a = AREAS[k];
  let h = `<dl class="bafact"><dt>Brodmann</dt><dd><b>Area ${esc(a.ba)}</b></dd><dt>กลีบ</dt><dd>${esc(a.lobe)}</dd><dt>ตำแหน่ง</dt><dd>${esc(a.where)}</dd></dl>`;
  if (a.approx) h += `<div class="warn">แอเรียนี้ส่วนใหญ่ซ่อนอยู่ในร่อง lateral fissure สีบนภาพด้านข้างจึงเป็น<b>ตำแหน่งโดยประมาณ</b>ที่ขอบร่อง ดูรูปถัดไปในแกลเลอรีที่ถ่างร่องให้เห็นด้านใน</div>`;
  h += sec('หน้าที่', ul(a.fn)) + sec('ตัวอย่าง', ul(a.ex)) + sec('ถ้าเสียหาย (lesion)', ul(a.lesion));
  h += `<div class="tip">เขียนตอบข้อสอบ: <b>${esc(a.exam)}</b>${/Primary/.test(a.exam) ? '<br>ต้องใส่คำว่า <b>Primary</b> ด้วย' : ''}</div>`;
  return h;
}
const INTRO = {
  all: ['Korbinian Brodmann (นักประสาทกายวิภาคชาวเยอรมัน, ค.ศ. 1909) แบ่งเปลือกสมอง (cerebral cortex) เป็น <b>52 areas</b> ตามการเรียงตัวของเซลล์ (cytoarchitecture) — เรียนเฉพาะแอเรียที่สำคัญ',
    '<b>Primary</b> = รับหรือสั่งการโดยตรง · <b>Association</b> = ช่วยแปลความหรือช่วยวางแผน',
    "Broca's area (frontal) และ Wernicke's area (temporal) เชื่อมกันด้วยมัดใยประสาท <b>arcuate fasciculus</b>",
    'ดึง frontal กับ temporal lobe ออกจากกันที่ร่อง lateral fissure จะเห็น <b>insular lobe</b> อยู่ข้างใน'],
  wer: ['ตามโน้ตของครู: Wernicke\'s area = <b>22</b> และครูรวม <b>39, 40</b> ด้วย (ตำราส่วนใหญ่นับเฉพาะส่วนหลังของ 22 ส่วน 39 และ 40 จัดเป็นส่วนรอบ ๆ ที่ทำงานร่วมกัน)',
    'รับข้อมูลจาก 41 (เสียง), 17 (ภาพ) และ 3,1,2 (ความรู้สึก) มาแปลความหมาย แล้วส่งใยประสาทไป Broca\'s area', 'อยู่ในซีกที่ถนัดด้านภาษา (dominant hemisphere) ซึ่งเป็นซีกซ้ายในคนถนัดขวาประมาณ 95%'],
  bro: ['Broca\'s area = <b>44 + 45</b> บน inferior frontal gyrus ใกล้ lateral fissure', 'ตอบสนองหรือสื่อสารออกไป โดยสั่งงานผ่าน motor cortex ไปที่ลิ้น เส้นเสียง ใบหน้า และท่าทาง',
    'ลำดับการพูดตอบ: หูได้ยิน → 41 → Wernicke (22) เข้าใจ → arcuate fasciculus → Broca (44, 45) เรียบเรียง → BA4 สั่งกล้ามเนื้อพูด'],
  pfc: ['Prefrontal cortex = <b>9, 10, 11</b> ส่วนหน้าสุดของ frontal lobe', 'หน้าที่: IQ, การวางแผน, การตัดสินใจ, กลยุทธ์, การยับยั้ง (inhibition), อารมณ์ และบุคลิกภาพ',
    'เกร็ดจากครู: "คนหน้าผากโหนกจะมี prefrontal มาก" เป็นคำพูดเล่น ๆ — งานวิจัยไม่พบว่ารูปทรงหน้าผากภายนอกบอกขนาดสมองหรือความฉลาดได้'],
  lobes: ['สมองใหญ่ (cerebrum) แต่ละซีกแบ่งเป็นกลีบ (lobe) ตามร่องหลัก: <b>central sulcus</b> (frontal | parietal), <b>lateral fissure</b> (temporal อยู่ใต้ร่อง), <b>parieto-occipital sulcus</b> (parietal | occipital)',
    'กลีบที่ซ่อนอยู่: <b>insular lobe</b> อยู่ลึกในร่อง lateral fissure (ที่อยู่ของ 43) · <b>limbic lobe</b> อยู่ด้านใน (อารมณ์ ความจำ)'],
  map: ['Brodmann (1909) แบ่งเปลือกสมองเป็น 52 areas ตามลักษณะชั้นของเซลล์ เลขเรียงตามลำดับที่ Brodmann ศึกษา ไม่ได้เรียงตามตำแหน่ง', 'ภาพนี้เป็นแผนที่เต็มทั้งด้าน lateral และ medial ส่วนแอเรียที่ต้องรู้ดูได้ในหัวข้อ "ภาพรวม Brodmann areas"'],
};
function renderPanel() {
  const t = cur, g = GROUPS.find(x => x.id === t.g); let h = '';
  if (qz.on) return renderQuiz();
  const fk = st.focus || (t.areas.length === 1 && AREAS[t.areas[0]] ? t.areas[0] : null), fa = fk && info(fk);
  if (st.focus) h += `<header><div class="kicker">${esc(t.t)} · ส่วนที่เลือก</div><h2>${esc(fa.name)}</h2><p class="th">${LOBES[fk] ? '' : 'Area ' + esc(fa.ba) + ' · '}${esc(fa.th)}</p></header>`;
  else h += `<header><div class="kicker">${esc(g.t)} · ${esc(g.s)}</div><h2>${esc(t.t)}</h2><p class="th">${esc(t.s)}</p></header>`;
  if (INTRO[t.id] && !st.focus) h += sec('สรุปจากโน้ต', ul(INTRO[t.id]));
  if (fk && AREAS[fk]) h += areaHTML(fk);
  if (fk && LOBES[fk]) h += `<dl class="bafact"><dt>ตำแหน่ง</dt><dd>${esc(fa.where)}</dd></dl>` + sec('หน้าที่และแอเรียที่อยู่ในกลีบนี้', ul(fa.fn.map(esc)));
  if (t.areas.length > 1) h += sec(t.lobes ? 'กลีบสมองที่ย้อมสี' : 'แอเรียที่ย้อมสี', legend(t.areas));
  if (st.focus) h += `<div class="pzctl" style="margin:10px 0 16px"><button class="press" data-unfocus="1">← กลับไปหัวข้อ ${esc(t.t)}</button></div>`;
  if (t.id === 'all' && !st.focus) h += `<div class="tip">ทดสอบตัวเอง: กดปุ่ม <b>ทดสอบตัวเอง</b> ใต้ภาพ ระบบจะย้อมสีแอเรียแบบสุ่มให้ทายชื่อ</div>`;
  if (t.id === 'lab') h += TERMS.map(([gt, L]) => sec(gt, `<div class="terms">${L.map(([en, th, d]) => `<div><b>${esc(en)}</b><span>${esc(th)}</span><small>${esc(d)}</small></div>`).join('')}</div>`)).join('') + '<p class="hint">ดูภาพที่ 1–4 จากชีทได้ในแกลเลอรีของหน้านี้ (ปัดซ้าย/ขวา)</p>';
  h += credits();
  const pb = $('#pbody'); pb.innerHTML = h; pb.scrollTop = 0; pb.classList.remove('enter'); void pb.offsetWidth; pb.classList.add('enter');
}
function credits() {
  const L = iv.list && iv.listFor === cur.id ? iv.list : slidesOf(cur), C = L.filter(x => x.f), dye = L.some(x => x.dye);
  return sec('ที่มาของรูป', `<ul class="cred">${dye ? `<li>ภาพสมอง 3 มิติที่ย้อมสี: BodyParts3D / Anatomography, Database Center for Life Science (DBCLS) · <a href="https://commons.wikimedia.org/wiki/Category:Brodmann_areas" target="_blank" rel="noopener">CC BY-SA 2.1 jp</a> — นำมาลงสีและทำแผนที่ให้แตะได้บนเว็บนี้</li>` : ''}${C.map(x => `<li>${esc(x.cap)} — ${esc(x.by)}${x.page ? ` · <a href="${esc(x.page)}" target="_blank" rel="noopener">${esc(x.lic)}</a>` : ''}</li>`).join('')}</ul>${C.some(x => x.page) ? '<p class="hint">รูปจาก Wikimedia Commons (ย่อขนาดและแปลงไฟล์เพื่อใช้บนเว็บ) ใช้ตามสัญญาอนุญาตที่ระบุ</p>' : ''}`)
    + `<footer>เนื้อหา: โน้ตบทที่ 5.7 Functional areas (Brodmann's areas) และชีทปฏิบัติการบทที่ 5 The Nervous I · เสริมจาก Purves <i>Neuroscience</i> และ Kandel <i>Principles of Neural Science</i></footer>`;
}
$('#pbody').addEventListener('click', e => {
  const t = e.target.closest('[data-area],[data-unfocus],[data-qa],[data-qnext],[data-qend]'); if (!t) return;
  if (t.dataset.area) setFocus(st.focus === t.dataset.area ? null : t.dataset.area);
  else if (t.dataset.unfocus) setFocus(null);
  else if (t.dataset.qa) quizAnswer(t.dataset.qa);
  else if (t.dataset.qnext) quizAsk();
  else if (t.dataset.qend) quizStop();
});
function renderCrumbs() {
  const g = GROUPS.find(x => x.id === cur.g), c = [`<span>${esc(g.t)}</span>`, st.focus ? `<button data-t="${cur.id}">${esc(cur.t)}</button>` : `<span>${esc(cur.t)}</span>`];
  if (st.focus) c.push(`<span>${esc(LOBES[st.focus] ? info(st.focus).name : 'Area ' + info(st.focus).ba)}</span>`);
  if (qz.on) c.splice(1, 9, '<span>ทดสอบตัวเอง</span>');
  $('#crumbs').innerHTML = (st.hist.length ? `<button class="back" id="back" aria-label="ย้อนกลับ"><b>‹</b><small>ย้อนกลับ</small></button>` : '') + c.join('<i>›</i>');
  requestAnimationFrame(() => ivLayout());
}
$('#crumbs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'back') { const s = st.hist.pop(); if (s) open(s[0], s[1], { nohist: true }); return; } if (b.dataset.t) open(b.dataset.t); });

// ---------- ทดสอบตัวเอง ----------
const QPOOL = Object.keys(AREAS);
const qLabel = k => `${AREAS[k].name} (area ${AREAS[k].ba})`;
function quizStart() { qz.on = true; qz.n = 0; qz.ok = 0; qz.ans = null; if (st.t !== 'all') open('all', null, { quiz: 1 }); quizAsk(); }
function quizStop() { qz.on = false; syncTools(); renderPanel(); renderCrumbs(); redraw(); }
function quizAsk() {
  let k; do k = QPOOL[Math.random() * QPOOL.length | 0]; while (k === qz.ans);
  qz.ans = k; qz.pick = null; qz.view = META.lat.cen[k] ? 'lat' : 'med';
  const o = new Set([k]); while (o.size < 4) o.add(QPOOL[Math.random() * QPOOL.length | 0]);
  qz.opts = [...o].sort(() => Math.random() - .5);
  syncTools(); renderPanel(); renderCrumbs();
  const i = iv.list.findIndex(x => x.dye === qz.view); if (i >= 0 && i !== iv.i) { iv.i = i; ivShow(); } else redraw();
}
function quizAnswer(k) {
  if (qz.pick) return; qz.pick = k; qz.n++; if (k === qz.ans) qz.ok++;
  renderPanel(); redraw();
}
function renderQuiz() {
  if (!qz.ans) return;
  const a = AREAS[qz.ans], done = !!qz.pick;
  let h = `<header><div class="kicker">ทดสอบตัวเอง · ข้อ ${qz.n + (done ? 0 : 1)}</div><h2>แอเรียที่ย้อมสีเหลืองคืออะไร?</h2><p class="th">ดูภาพ${esc(VIEWS[qz.view])} แล้วเลือกคำตอบ</p></header>`;
  h += `<div class="qzs"><span>ถูก ${qz.ok} / ${qz.n} ข้อ</span><button class="press" data-qend="1">ออกจากโหมดทดสอบ ✕</button></div>`;
  h += `<div class="qz">${qz.opts.map(k => `<button class="press${done && k === qz.ans ? ' ok' : ''}${done && k === qz.pick && k !== qz.ans ? ' ng' : ''}" data-qa="${k}">${esc(qLabel(k))}</button>`).join('')}</div>`;
  if (done) h += `<div class="tip">${qz.pick === qz.ans ? '✓ ถูกต้อง' : '✗ ยังไม่ถูก'} — คำตอบคือ <b>${esc(a.exam)}</b><br>${esc(a.where)}</div><div class="pzctl" style="margin:8px 0 16px"><button class="press" data-qnext="1">ข้อต่อไป →</button></div>` + sec('หน้าที่', ul(a.fn));
  const pb = $('#pbody'); pb.innerHTML = h; pb.scrollTop = 0;
}

// ---------- ปุ่มใต้ภาพ ----------
function syncTools() {
  const dye = iv.list && iv.list[iv.i] && iv.list[iv.i].dye;
  $('#dyeBar').classList.toggle('hide', !dye && !qz.on);
  const set = (id, on) => { const b = $(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
  set('#dyAll', st.all); set('#dyNum', st.num); set('#dyQuiz', qz.on);
  $('#dyAll').hidden = $('#dyNum').hidden = qz.on;
}
$('#dyAll').onclick = () => { st.all = !st.all; syncTools(); redraw(); };
$('#dyNum').onclick = () => { st.num = !st.num; syncTools(); redraw(); };
$('#dyQuiz').onclick = () => qz.on ? quizStop() : quizStart();

// ---------- สารบัญ ----------
function buildNav() {
  $('#nav').innerHTML = GROUPS.map(g => `<div class="ng"><div class="nt">${esc(g.t)} · ${esc(g.s)}</div>${TOPICS.filter(m => m.g === g.id).map(m => `<div class="ni"><button class="nb" data-t="${m.id}"><span>${esc(m.t)}</span><small>${esc(m.s)}</small></button></div>`).join('')}</div>`).join('');
}
function syncNav() { $$('#nav .nb').forEach(b => b.classList.toggle('on', b.dataset.t === st.t)); }
$('#nav').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; open(b.dataset.t); document.body.classList.remove('navopen'); });
const relayout = ms => setTimeout(() => ivLayout(), ms);
$('#menu').onclick = () => { if (innerWidth < 1100) document.body.classList.toggle('navopen'); else { document.body.classList.toggle('navhide'); relayout(260); } };
$('#scrim').onclick = () => document.body.classList.remove('navopen');
$('#brand').onclick = () => open('all');
// โหมดเต็มจอ (fullv.js): เหลือแค่รูป + ปุ่มออก
$('#focusBtn').onclick = () => window.paFull && paFull.toggle();
addEventListener('pa-fullv', () => setTimeout(() => cur && ivLayout(true), 40));

// ---------- ฉากหลัง 2 โทน ----------
let bgDark = document.documentElement.classList.contains('bg-dark');
function setBg(dark) { bgDark = dark; document.documentElement.classList.toggle('bg-dark', dark); try { localStorage.setItem('pa-bg', dark ? 'dark' : 'light'); } catch (e) { } }
$('#ivBg').onclick = () => setBg(!bgDark);

// ---------- ค้นหา ----------
const q = $('#q'), res = $('#res');
const SIDX = [
  ...Object.entries(AREAS).map(([k, a]) => ({ t: `${a.name}`, sub: `Area ${a.ba} · ${a.th}`, ba: a.ba.replace(/ /g, '').split(','), txt: [a.name, a.th, a.lobe, a.where, a.exam, ...a.fn].join(' '), go: [topicOf(k), k] })),
  ...Object.entries(LOBES).map(([k, a]) => ({ t: a.name, sub: a.th + ' · กลีบสมอง', txt: [a.name, a.th, a.where, ...a.fn].join(' '), go: ['lobes', k] })),
  ...TOPICS.map(t => ({ t: t.t, sub: 'หัวข้อ · ' + t.s, txt: t.t + ' ' + t.s, go: [t.id, null] })),
  ...TERMS.flatMap(([g, L]) => L.map(([en, th, d]) => ({ t: en, sub: th + ' · ' + g, txt: [en, th, d].join(' '), go: ['lab', null] }))),
];
q.oninput = () => {
  const s = q.value.trim().toLowerCase(); if (!s) { res.hidden = true; return; }
  const n = s.replace(/^(ba|area)\s*/, '');
  // ลำดับ: เลข BA ตรง → ชื่อ → คำอธิบายย่อ → เนื้อหา
  const sc = x => x.ba && x.ba.includes(n) ? 0 : x.t.toLowerCase().includes(s) ? 1 : x.sub.toLowerCase().includes(s) ? 2 : x.txt.toLowerCase().includes(s) ? 3 : 9;
  const hits = SIDX.map((x, i) => [sc(x), i, x]).filter(a => a[0] < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(a => a[2]).slice(0, 20);
  res.innerHTML = hits.map((h, i) => `<button data-i="${i}"><b>${esc(h.t)}</b><small>${esc(h.sub)}</small></button>`).join('') || '<p>ไม่พบ</p>'; res.hidden = false; res._h = hits;
};
res.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); const h = res._h[+b.dataset.i]; res.hidden = true; q.value = ''; q.blur(); open(h.go[0], h.go[1]); });
q.onblur = () => setTimeout(() => res.hidden = true, 150);
$('#sform').addEventListener('submit', () => { const f = $('#res button'); if (f) f.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });

// ---------- ดรอปดาวน์หัวเว็บ ----------
const dd = $('#dd');
function ddOpen(btn) {
  if (!dd.hidden && dd.dataset.k === btn.dataset.dd) { dd.hidden = true; return; }
  dd.dataset.k = btn.dataset.dd;
  if (btn.dataset.dd === 'pose') dd.innerHTML = [...new Set(MOVES.map(m => m.g))].map(g => `<div class="dh">${esc(g)}</div>` + MOVES.filter(m => m.g === g).map(m => `<button data-pz="${m.id}"><span>${esc(moveName(m))}</span><small>${esc(moveSub(m))}</small></button>`).join('')).join('');
  else dd.innerHTML = GROUPS.map(g => `<div class="dh">${esc(g.t)}</div>` + TOPICS.filter(m => m.g === g.id).map(m => `<button data-t="${m.id}" class="${m.id === st.t ? 'cur' : ''}"><span>${esc(m.t)}</span><small>${esc(m.s)}</small></button>`).join('')).join('');
  dd.hidden = false; const r = btn.getBoundingClientRect(); dd.style.top = r.bottom + 'px'; dd.style.left = Math.max(8, Math.min(innerWidth - dd.offsetWidth - 8, r.left)) + 'px';
}
$$('#modeSeg [data-dd]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); b.dataset.dd === 'lab' ? (dd.hidden = true, open('lab')) : ddOpen(b); }));
dd.addEventListener('click', e => { const z = e.target.closest('[data-pz]'); if (z) { dd.hidden = true; try { sessionStorage.setItem('pa-go', '#pose/' + z.dataset.pz); } catch (err) { } location.href = './#pose/' + z.dataset.pz; return; } const b = e.target.closest('[data-t]'); if (!b) return; dd.hidden = true; open(b.dataset.t); });
addEventListener('pointerdown', e => { if (!dd.hidden && !e.target.closest('#dd,[data-dd]')) dd.hidden = true; }, true);

// ---------- แผงล่าง (มือถือ) ----------
const panel = $('#panel'), LV = [.34, .58, .9]; let lv = 0, dr = null;
function setLv(i) { lv = i; panel.style.height = innerWidth < 760 ? LV[i] * 100 + 'dvh' : ''; relayout(260); }
$('#grab').addEventListener('pointerdown', e => { if (innerWidth >= 760) return; dr = { y: e.clientY, h: panel.getBoundingClientRect().height }; panel.classList.add('drag'); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) { } });
$('#grab').addEventListener('pointermove', e => { if (dr) panel.style.height = Math.max(innerHeight * .15, Math.min(innerHeight * .92, dr.h + dr.y - e.clientY)) + 'px'; });
$('#grab').addEventListener('pointerup', e => { if (!dr) return; panel.classList.remove('drag'); const f = panel.getBoundingClientRect().height / innerHeight; if (Math.abs(e.clientY - dr.y) < 6) setLv((lv + 1) % 3); else { let b = 0; LV.forEach((v, i) => { if (Math.abs(v - f) < Math.abs(LV[b] - f)) b = i; }); setLv(b); } dr = null; });
document.addEventListener('touchmove', e => { if (!e.target.closest('.scroll')) e.preventDefault(); }, { passive: false });
['gesturestart', 'gesturechange', 'gestureend', 'dblclick'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));

// ---------- ตัวดูภาพ: ซูมด้วยสองนิ้ว / ลาก / แตะ ----------
const ivVp = $('#ivVp'), ivImg = $('#ivImg');
const iv = { list: null, listFor: null, i: 0, s: 1, x: 0, y: 0, fit: 1, w: 0, h: 0, ptr: new Map(), g: null, down: null, tap: 0, raf: 0, hint: 0, tok: 0 };
function syncImg(v) {
  const L = slidesOf(cur); iv.list = L; iv.listFor = cur.id; iv.i = Math.max(0, v ? L.findIndex(x => x.dye === v) : 0);
  $('#ivTh').innerHTML = L.map((x, k) => `<button data-k="${k}" aria-label="${esc(x.cap)}"><img src="${x.th}" alt="" loading="lazy"></button>`).join('');
  $('#ivTh').classList.toggle('one', L.length < 2); if (L.length) ivShow();
  $('#ivHint').classList.remove('off'); clearTimeout(iv.hint); iv.hint = setTimeout(() => $('#ivHint').classList.add('off'), 3500);
}
async function ivShow(keep) {
  const it = iv.list[iv.i], tok = ++iv.tok;
  $$('#ivTh button').forEach((b, k) => b.classList.toggle('on', k === iv.i));
  $('#ivNo').textContent = `${iv.i + 1} / ${iv.list.length}`; syncTools();
  if (!keep) { ivImg.classList.remove('ok'); $('#ivSpin').hidden = false; $('#ivSpin').textContent = 'กำลังโหลดรูป…'; iv.w = 0; }
  let src = it.src;
  if (it.dye) { try { src = await render(it.dye); } catch (e) { $('#ivSpin').textContent = 'โหลดรูปไม่สำเร็จ'; return; } if (tok !== iv.tok) return; }
  const done = () => { if (tok !== iv.tok) return; const nw = ivImg.naturalWidth, nh = ivImg.naturalHeight, same = keep && iv.w === nw && iv.h === nh; iv.w = nw; iv.h = nh; ivImg.style.width = iv.w + 'px'; ivImg.style.height = iv.h + 'px'; if (!same) ivLayout(true); ivImg.classList.add('ok'); $('#ivSpin').hidden = true; };
  ivImg.onload = done; ivImg.onerror = () => { $('#ivSpin').textContent = 'โหลดรูปไม่สำเร็จ'; };
  ivImg.src = src; ivImg.alt = it.cap;
}
const redraw = () => { if (iv.list && iv.list[iv.i] && iv.list[iv.i].dye) ivShow(true); };
const ivGo = d => { if (!iv.list || iv.list.length < 2) return; iv.i = (iv.i + d + iv.list.length) % iv.list.length; ivShow(); };
$('#ivPrev').onclick = () => ivGo(-1); $('#ivNext').onclick = () => ivGo(1);
function ivArea() { const r = ivVp.getBoundingClientRect(), bh = $('#ivBar').offsetHeight; return { l: r.left, t: r.top, w: r.width, h: r.height, ah: Math.max(120, r.height - bh - 14) }; }
function ivLayout(reset) {
  const s = stage.getBoundingClientRect(), cr = $('#crumbs').getBoundingClientRect(), fv = document.body.classList.contains('fullv');
  stage.style.setProperty('--ivt', (fv ? 0 : Math.max(0, Math.round(cr.bottom - s.top + 6))) + 'px');
  stage.style.setProperty('--ivb', (!fv && innerWidth < 760 ? Math.max(0, Math.round(s.bottom - $('#panel').getBoundingClientRect().top)) : 0) + 'px');
  if (!iv.w) return;
  const a = ivArea(), old = iv.fit; iv.fit = Math.min((a.w - 20) / iv.w, (a.ah - 8) / iv.h);
  if (reset || iv.s <= old * 1.02) { iv.s = iv.fit; iv.x = (a.w - iv.w * iv.s) / 2; iv.y = (a.ah - iv.h * iv.s) / 2 + 4; }
  else Object.assign(iv, ivClamp(iv.s, iv.x, iv.y));
  ivApply();
}
const ivMax = () => Math.max(iv.fit * 6, 2.5);
function ivClamp(s, x, y) {
  const a = ivArea(); s = Math.min(ivMax(), Math.max(iv.fit, s));
  const W = iv.w * s, H = iv.h * s, m = 30;
  x = W <= a.w ? (a.w - W) / 2 : Math.min(m, Math.max(a.w - W - m, x));
  y = H <= a.ah ? (a.ah - H) / 2 + 4 : Math.min(m, Math.max(a.h - H - m, y));
  return { s, x, y };
}
function ivApply() { ivImg.style.transform = `translate3d(${iv.x}px,${iv.y}px,0) scale(${iv.s})`; $('#ivPct').textContent = Math.round(iv.s / iv.fit * 100) + '%'; }
function ivTo(t, ms = 220) {
  cancelAnimationFrame(iv.raf); const f = { s: iv.s, x: iv.x, y: iv.y }, t0 = performance.now();
  const step = now => { let k = Math.min(1, (now - t0) / ms); k = 1 - Math.pow(1 - k, 3); iv.s = f.s + (t.s - f.s) * k; iv.x = f.x + (t.x - f.x) * k; iv.y = f.y + (t.y - f.y) * k; ivApply(); if (k < 1) iv.raf = requestAnimationFrame(step); };
  iv.raf = requestAnimationFrame(step);
}
const ivZoomAt = (px, py, ns) => { const k = ns / iv.s; return { s: ns, x: px - (px - iv.x) * k, y: py - (py - iv.y) * k }; };
function ivGest() {
  const p = [...iv.ptr.values()], n = p.length; if (!n) return { n: 0 };
  return { n, cx: p.reduce((a, q) => a + q.x, 0) / n, cy: p.reduce((a, q) => a + q.y, 0) / n, d: n > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0 };
}
ivVp.addEventListener('pointerdown', e => {
  if (!iv.w) return; try { ivVp.setPointerCapture(e.pointerId); } catch (er) { } cancelAnimationFrame(iv.raf);
  iv.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); iv.g = ivGest();
  iv.down = iv.ptr.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
  $('#ivHint').classList.add('off');
});
ivVp.addEventListener('pointermove', e => {
  if (!iv.ptr.has(e.pointerId)) return; iv.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const g = ivGest(), p = iv.g, a = ivArea(); if (!p || p.n !== g.n) { iv.g = g; return; }
  if (g.n >= 2 && p.d > 0) { const ns = Math.min(ivMax() * 1.4, Math.max(iv.fit * .6, iv.s * g.d / p.d)); Object.assign(iv, ivZoomAt(p.cx - a.l, p.cy - a.t, ns)); }
  iv.x += g.cx - p.cx; iv.y += g.cy - p.cy; iv.g = g; ivApply();
});
// แตะบนภาพที่ย้อมสี → บอกชื่อแอเรีย และย้อมเฉพาะแอเรียนั้น
function hitAt(cx, cy) {
  const it = iv.list && iv.list[iv.i]; if (!it || !it.dye || !V[it.dye]) return null;
  const a = ivArea(), d = V[it.dye], X = Math.floor((cx - a.l - iv.x) / iv.s / K), Y = Math.floor((cy - a.t - iv.y) / iv.s / K);
  if (X < 0 || Y < 0 || X >= d.w || Y >= d.h) return null;
  const l = d.lab[Y * d.w + X]; return l ? d.order[l - 1] : null;
}
let toastT = 0;
function toast(b, s) { const t = $('#toast'); t.innerHTML = `<b>${esc(b)}</b>${s ? `<span>${esc(s)}</span>` : ''}`; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
function tapAt(cx, cy) {
  if (qz.on && !qz.pick) return;
  const k = hitAt(cx, cy); if (!k) return;
  const a = info(k); toast(LOBES[k] ? `${a.name} · ${a.th}` : `Area ${a.ba} · ${a.name}`, a.th);
  if (qz.on) return;
  const v = iv.list[iv.i].dye;
  if (cur.areas.includes(k)) setFocus(st.focus === k ? null : k); else open(topicOf(k), k, { view: v });
}
function ivEnd(e) {
  if (!iv.ptr.has(e.pointerId)) return; iv.ptr.delete(e.pointerId); iv.g = ivGest();
  if (iv.ptr.size) return;
  const d = iv.down, now = performance.now(); iv.down = null;
  if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10 && now - d.t < 300) {
    if (now - iv.tap < 320) {   // แตะสองครั้ง: ขยาย 2.5 เท่าตรงจุดที่แตะ หรือกลับพอดีจอ
      iv.tap = 0; const a = ivArea();
      if (iv.s > iv.fit * 1.05) ivTo(ivClamp(iv.fit, 0, 0)); else { const z = ivZoomAt(e.clientX - a.l, e.clientY - a.t, iv.fit * 2.5); ivTo(ivClamp(z.s, z.x, z.y)); }
      return;
    }
    iv.tap = now; tapAt(e.clientX, e.clientY); return;
  }
  if (d && iv.s <= iv.fit * 1.02 && Math.abs(e.clientX - d.x) > 60 && Math.abs(e.clientX - d.x) > 1.5 * Math.abs(e.clientY - d.y) && now - d.t < 600) { ivGo(e.clientX < d.x ? 1 : -1); return; }
  let t = ivClamp(iv.s, iv.x, iv.y);
  if (iv.s > ivMax()) { const a = ivArea(), z = ivZoomAt(a.w / 2, a.ah / 2, ivMax()); t = ivClamp(z.s, z.x, z.y); }
  ivTo(t);
}
ivVp.addEventListener('pointerup', ivEnd); ivVp.addEventListener('pointercancel', ivEnd);
ivVp.addEventListener('wheel', e => {
  if (!iv.w) return; e.preventDefault(); const a = ivArea(), ns = Math.min(ivMax(), Math.max(iv.fit, iv.s * Math.exp(-e.deltaY * .0016)));
  const z = ivZoomAt(e.clientX - a.l, e.clientY - a.t, ns); Object.assign(iv, ivClamp(z.s, z.x, z.y)); ivApply();
}, { passive: false });
ivVp.addEventListener('mousemove', e => { if (!iv.ptr.size) ivVp.style.cursor = hitAt(e.clientX, e.clientY) ? 'pointer' : ''; });
const ivStep = f => { if (!iv.w) return; const a = ivArea(), z = ivZoomAt(a.w / 2, a.ah / 2, Math.min(ivMax(), Math.max(iv.fit, iv.s * f))); ivTo(ivClamp(z.s, z.x, z.y)); };
$('#ivIn').onclick = () => ivStep(1.6); $('#ivOut').onclick = () => ivStep(1 / 1.6); $('#ivFit').onclick = () => iv.w && ivTo(ivClamp(iv.fit, 0, 0));
$('#ivTh').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || +b.dataset.k === iv.i) return; iv.i = +b.dataset.k; ivShow(); });
addEventListener('keydown', e => {
  if (e.target.closest('input')) return;
  if (e.key === '+' || e.key === '=') ivStep(1.6); if (e.key === '-') ivStep(1 / 1.6); if (e.key === '0') $('#ivFit').click();
  if (e.key === 'ArrowRight') ivGo(1); if (e.key === 'ArrowLeft') ivGo(-1);
});
let roT = 0; new ResizeObserver(() => { clearTimeout(roT); roT = setTimeout(() => cur && ivLayout(), 60); }).observe(stage);

// ---------- เริ่ม ----------
buildNav();
const [k0, a0, b0] = location.hash.replace(/^#/, '').split('/');
open(k0 === 't' && TP(a0) ? a0 : 'all', k0 === 't' && b0 ? decodeURIComponent(b0) : null, { nohist: true });
window.__brain = { open, st, qz, get cur() { return cur; }, iv, setBg, quizStart, quizAnswer, hitAt, V };
if (window.HN_SPLASH) { window.HN_SPLASH.step(85); requestAnimationFrame(() => requestAnimationFrame(() => window.HN_SPLASH.ready())); }
