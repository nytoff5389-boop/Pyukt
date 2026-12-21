/* Pyukt Guitar · app */
(function () {
'use strict';
const P = window.GUITAR_PLAN, DB = window.CHORDS_DB;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = (t, a = {}, ...k) => { const e = document.createElement(t); for (const x in a) { if (x === 'html') e.innerHTML = a[x]; else if (x.startsWith('on')) e.addEventListener(x.slice(2), a[x]); else e.setAttribute(x, a[x]); } k.flat().forEach(c => c != null && e.append(c.nodeType ? c : document.createTextNode(c))); return e; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- store ---------------- */
const KEY = 'pyukt.guitar.v1';
let S; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
S.done = S.done || {}; S.log = S.log || []; S.pro = !!S.pro;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const dayPct = d => { const n = P.days[d - 1].b.length; let c = 0; for (let i = 0; i < n; i++) if (S.done[d + '-' + i]) c++; return c / n; };
const nextDay = () => { for (const x of P.days) if (dayPct(x.d) < 1) return x.d; return 30; };
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); };

/* ---------------- YouTube (Thai) ---------------- */
const QMAP = [
  [/spider|วอร์ม/i, 'แบบฝึกหัด spider วอร์มนิ้ว กีตาร์'], [/F barre|ทาบ|barre/i, 'สอนจับคอร์ดทาบ F กีตาร์โปร่ง มือใหม่'], [/Bm/, 'สอนจับคอร์ด Bm ทาบ กีตาร์'],
  [/travis|โป้งสลับ/i, 'สอนเกากีตาร์ travis picking โป้งสลับเบส'], [/arpeggio|fingerstyle|เกา|p-i-m-a/i, 'สอนเกากีตาร์ fingerstyle เบื้องต้น'],
  [/chuck|percussive|ตบสาย|scratch/i, 'สอนตีกีตาร์ตบสาย ชัก กีตาร์โปร่ง'], [/16th/i, 'สอนตีคอร์ด 16 จังหวะ กีตาร์โปร่ง'],
  [/syncopation/i, 'สอนจังหวะตีคอร์ด ขัดจังหวะ กีตาร์'], [/constant motion|มือขวา|accent/i, 'สอนตีคอร์ดกีตาร์ มือขวาแกว่งตลอด ลงขึ้น'],
  [/pentatonic|box/i, 'สอน pentatonic scale กีตาร์ 5 ตำแหน่ง'], [/caged/i, 'สอน CAGED system กีตาร์ ภาษาไทย'], [/triad/i, 'สอน triad กีตาร์ สาย 1 2 3'],
  [/hammer|slide|vibrato|bend|lead/i, 'สอน hammer on pull off slide vibrato กีตาร์'], [/ด้น|improv|call/i, 'สอนด้นสด โซโล่ กีตาร์ เบื้องต้น'],
  [/changes|เปลี่ยนคอร์ด|lift/i, 'เทคนิคเปลี่ยนคอร์ดให้เร็ว กีตาร์'], [/ชื่อโน้ต|octave|fretboard/i, 'สอนจำโน้ตบนคอกีตาร์'], [/สเกลเมเจอร์|major|sequence|เมโลดี้/i, 'สอน major scale กีตาร์ ไล่สเกล'],
  [/blues|ii–V|ตระกูล 7|7th/i, 'สอนคอร์ด 7 กีตาร์ blues 12 ห้อง'], [/เบสสลับ|walking|bass-strum/i, 'สอนตีคอร์ดเบสสลับ walking bass กีตาร์โปร่ง'],
  [/แกะ|หู|interval|คอร์ดในคีย์/i, 'สอนแกะคอร์ดเพลงด้วยหู ทฤษฎีคอร์ดในคีย์'], [/คาโป้/i, 'สอนใช้คาโป้ กีตาร์ เปลี่ยนคีย์'],
  [/sus|add9|embellish|สี/i, 'สอนคอร์ด sus2 sus4 add9 กีตาร์โปร่ง'], [/ร้อง/i, 'ฝึกร้องเพลงไปเล่นกีตาร์ไป'], [/อัด|recital|โชว์|run-through|dynamics/i, 'วิธีซ้อมกีตาร์ อัดคลิปตัวเอง เล่นทั้งเพลง'],
  [/คอร์ด/i, 'สอนจับคอร์ดกีตาร์ ให้เสียงใส']
];
const ytURL = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
const ytFor = (title, text) => { for (const [r, q] of QMAP) if (r.test(title)) return ytURL(q); for (const [r, q] of QMAP) if (r.test(text)) return ytURL(q); return ytURL('สอนกีตาร์โปร่ง ' + title); };
const ytA = (q, label = '▶ คลิปสอนไทย') => h('a', { class: 'yt', href: q.startsWith('http') ? q : ytURL(q), target: '_blank', rel: 'noopener' }, label);

/* ---------------- chords ---------------- */
const PC = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const ENH = { Db: 'C#', 'D#': 'Eb', Gb: 'F#', 'G#': 'Ab', 'A#': 'Bb' };
const SUF_SHOW = s => s === 'major' ? '' : s === 'minor' ? 'm' : s;
function parseChord(n) {
  const m = /^([A-G](?:#|b)?)(.*)$/.exec(n); if (!m) return null;
  let k = ENH[m[1]] || m[1], s = m[2] || 'major'; if (s === 'm') s = 'minor'; if (s === 'M7') s = 'maj7';
  const list = DB.chords[k] && DB.chords[k][s]; return list ? { key: k, suf: s, list } : null;
}
const TUNE = [40, 45, 50, 55, 59, 64];
function diagram(pos, key, big) {
  const [fr, fi, base, bar] = pos, rootPc = PC[key];
  const maxF = Math.max(4, ...fr), W = 120, x0 = 22, dx = 15.2, y0 = 34, dy = 22, H = y0 + dy * maxF + 10;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Mono,monospace">`;
  s += `<rect x="${x0}" y="${y0}" width="${dx * 5}" height="${dy * maxF}" fill="rgba(230,251,255,.04)"/>`;
  for (let i = 0; i <= maxF; i++) s += `<line x1="${x0}" x2="${x0 + dx * 5}" y1="${y0 + dy * i}" y2="${y0 + dy * i}" stroke="rgba(94,234,255,.55)" stroke-width="${i === 0 && base === 1 ? 4 : 1}"/>`;
  for (let j = 0; j < 6; j++) s += `<line x1="${x0 + dx * j}" x2="${x0 + dx * j}" y1="${y0}" y2="${y0 + dy * maxF}" stroke="rgba(230,251,255,.6)" stroke-width="${1.6 - j * .15}"/>`;
  if (base > 1) s += `<text x="${x0 - 6}" y="${y0 + dy / 2 + 4}" text-anchor="end" font-size="10" fill="#9cc7d6">${base}</text>`;
  (bar || []).forEach(b => { const ss = fr.map((f, j) => f === b ? j : -1).filter(j => j >= 0); if (ss.length < 2) return;
    const a = Math.min(...ss), z = Math.max(...ss), y = y0 + dy * (b - .5);
    s += `<rect x="${x0 + dx * a - 6}" y="${y - 6.5}" width="${dx * (z - a) + 12}" height="13" rx="6.5" fill="#3b82f6" opacity=".95"/>`; });
  fr.forEach((f, j) => {
    const x = x0 + dx * j;
    if (f < 0) { s += `<text x="${x}" y="${y0 - 9}" text-anchor="middle" font-size="12" fill="#ff4d6d">×</text>`; return; }
    const pc = (TUNE[j] + (f === 0 ? 0 : f + base - 1)) % 12, root = pc === rootPc;
    if (f === 0) { s += `<circle cx="${x}" cy="${y0 - 13}" r="4.5" fill="none" stroke="${root ? '#ff4d6d' : '#9cc7d6'}" stroke-width="1.5"/>`; return; }
    const y = y0 + dy * (f - .5), inBar = (bar || []).includes(f) && fr.filter(v => v === f).length > 1 && fi[j] === 1;
    if (!inBar || root) s += `<circle cx="${x}" cy="${y}" r="6.6" fill="${root ? '#ff4d6d' : '#3b82f6'}"/>`;
    if (fi[j] && !inBar) s += `<text x="${x}" y="${y + 3.5}" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">${fi[j]}</text>`;
  });
  return s + '</svg>';
}
function chordCard(name, idx = 0) {
  const c = parseChord(name); if (!c) return h('div');
  const pos = c.list[Math.min(idx, c.list.length - 1)];
  const nm = c.key + SUF_SHOW(c.suf);
  const el = h('button', { class: 'chord frame', title: nm, onclick: () => openChord(c.key, c.suf, idx) }, h('div', { class: 'nm', html: esc(nm).replace(/(maj7|7|9|11|13|6)$/, '<sup>$1</sup>') }), h('div', { html: diagram(pos, c.key) }));
  return el;
}

/* ---------------- audio ---------------- */
let AC, OUT; const bufCache = {};
function ac() {
  if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)();
    const comp = AC.createDynamicsCompressor(); comp.connect(AC.destination);
    const body = AC.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 120; body.gain.value = 5; body.Q.value = 1.2;
    const air = AC.createBiquadFilter(); air.type = 'lowpass'; air.frequency.value = 6500;
    body.connect(air); air.connect(comp); OUT = body; }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function ksBuffer(midi) {
  if (bufCache[midi]) return bufCache[midi];
  const a = ac(), sr = a.sampleRate, f = 440 * Math.pow(2, (midi - 69) / 12), dur = 4.2, n = Math.floor(sr * dur);
  const out = new Float32Array(n), Pd = sr / f, d = Pd - .5, ex = Math.floor(Pd);
  const T60 = f < 120 ? 7 : f < 200 ? 5.5 : f < 300 ? 4.2 : 3.4, g = Math.pow(.001, 1 / (f * T60));
  let lp = 0; const exc = new Float32Array(ex);
  for (let i = 0; i < ex; i++) { lp += .55 * ((Math.random() * 2 - 1) - lp); exc[i] = lp; }
  const rd = t => { const i0 = Math.floor(t), fr = t - i0; return out[i0] * (1 - fr) + out[i0 + 1] * fr; };
  let pk = 0;
  for (let i = 0; i < n; i++) { let v = i < ex ? exc[i] : 0; const t = i - d; if (t >= 1) v += g * .5 * (rd(t) + rd(t - 1)); out[i] = v; const av = Math.abs(v); if (av > pk) pk = av; }
  const fade = Math.floor(sr * .08);
  for (let i = 0; i < n; i++) { out[i] /= pk || 1; if (i > n - fade) out[i] *= (n - i) / fade; }
  const b = a.createBuffer(1, n, sr); b.copyToChannel ? b.copyToChannel(out, 0) : b.getChannelData(0).set(out);
  return (bufCache[midi] = b);
}
function playMidi(m, when = 0, vol = .55, str) {
  const a = ac(), src = a.createBufferSource(), g = a.createGain(); src.buffer = ksBuffer(m); g.gain.value = vol;
  src.connect(g); g.connect(OUT); const t = a.currentTime + .02 + when; src.start(t);
  if (str != null) setTimeout(() => { window.HUD3D && HUD3D.pluck(str); viewerPluck(str); }, (when + .02) * 1000);
  return src;
}
function strum(pos, mode = 'down') {
  const [fr, , base] = pos, notes = [];
  fr.forEach((f, j) => { if (f >= 0) notes.push([TUNE[j] + (f === 0 ? 0 : f + base - 1), j]); });
  const order = mode === 'up' ? notes.slice().reverse() : notes;
  const gap = mode === 'arp' ? .28 : .028;
  order.forEach(([m, j], i) => playMidi(m, i * gap, mode === 'arp' ? .6 : .45, j));
}
function beep(f = 880, d = .15, when = 0, v = .25) {
  const a = ac(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when;
  o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02);
}

/* ---------------- nav ---------------- */
const VIEWS = [['home', 'หน้าหลัก', '⌂'], ['chords', 'คลังคอร์ด', '♫'], ['tuner', 'จูนเสียง', '◎'], ['metro', 'เมโทรนอม', '♩'], ['timer', 'จับเวลา', '⏱']];
function go(v) {
  $$('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v));
  $$('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if (v === 'chords') renderChords(); if (v === 'timer') renderTimer();
  scrollTo({ top: 0, behavior: 'smooth' }); history.replaceState(null, '', '#' + v);
}
VIEWS.forEach(([v, t, i]) => { $('#tabs').append(h('button', { class: 'tab', 'data-v': v, onclick: () => go(v) }, t)); $('#bnav').append(h('button', { 'data-v': v, onclick: () => go(v) }, h('span', {}, i), t)); });
setInterval(() => { const d = new Date(); $('#clock').textContent = `SYS ${d.toLocaleTimeString('th-TH')} · DAY ${String(nextDay()).padStart(2, '0')}/30 · ${S.pro ? 'PRO MODE' : 'STD MODE'}`; }, 1000);

/* ---------------- 3D tilt ---------------- */
document.addEventListener('pointermove', e => {
  const c = e.target.closest && e.target.closest('.card'); $$('.card.tilt').forEach(x => { if (x !== c) { x.classList.remove('tilt'); x.style.transform = ''; } });
  if (!c || e.pointerType === 'touch') return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  c.classList.add('tilt'); c.style.transform = `perspective(700px) rotateY(${x * 16}deg) rotateX(${-y * 12}deg) translateZ(18px) scale(1.04)`;
});

/* ---------------- home ---------------- */
const PHASE_BG = ['radial-gradient(circle at 80% 20%,#0e7490,#03141f 70%)', 'radial-gradient(circle at 80% 20%,#9a3412,#1a0a05 70%)', 'radial-gradient(circle at 80% 20%,#6d28d9,#0d0720 70%)', 'radial-gradient(circle at 80% 20%,#047857,#02140e 70%)'];
const PRO = [
  'โหมดโปร: ทุกแบบฝึก BPM +20 · ตั้งเมโทรนอม "คลิกเฉพาะ 2 และ 4" · เป้า 1-minute changes ≥ 60 ครั้ง/นาที · เล่นโดยไม่มองมือซ้ายในรอบสุดท้าย',
  'โหมดโปร: คอร์ดทาบไล่ครบ 12 คีย์ทั้งทรง E และทรง A · 16th strum ที่ 100 BPM · blues 12 ห้องใน E, A และ G · เปิด "ปิดเสียง 1 ห้องทุก 2 ห้อง"',
  'โหมดโปร: pentatonic 5 box แบบ 16th ที่ 100 BPM · บอกชื่อโน้ตได้ทุกสายทุกเฟรต · CAGED ครบทุกคีย์เมเจอร์ · ด้น 5 นาทีโดยไม่ซ้ำ lick',
  'โหมดโปร: Travis ที่ 90 BPM · แกะเพลงทั้งเพลงด้วยหูโดยไม่ดูคอร์ด · อัด one-take ไม่มีจุดผิดทั้ง 2 เพลง · เรียบเรียงเพลงที่ 3 เอง'
];
const phaseOf = d => P.phases.find(p => d >= p.from && d <= p.to);
function dayCard(x) {
  const pct = dayPct(x.d), ph = phaseOf(x.d);
  return h('button', { class: 'card', onclick: () => openDay(x.d) },
    h('div', { class: 'bgc', style: `background:${PHASE_BG[ph.n - 1]}` }),
    h('div', { class: 'num' }, String(x.d).padStart(2, '0')),
    pct >= 1 ? h('div', { class: 'done' }, 'CLEAR') : x.d === nextDay() ? h('div', { class: 'lock' }, '● NOW') : null,
    h('div', { class: 'cap' }, h('small', {}, `DAY ${x.d} · ${x.b.reduce((a, b) => a + b[0], 0)} นาที`), h('b', {}, x.t)),
    h('div', { class: 'prog', style: `width:${pct * 100}%` }));
}
const TIPS = [
  ['ไม่มีปิ๊ก ใช้เล็บได้', 'ตีลงใช้หลังเล็บนิ้วชี้ (เหมือนสะบัดนิ้วออก) ตีขึ้นใช้ปลายนิ้วโป้งหรือท้องนิ้วชี้ ไว้เล็บนิ้วชี้กับนิ้วกลางยาวพ้นเนื้อราว 1–2 มม. ตะไบให้มน ข้อมือหลวม อย่าเกร็งนิ้ว', 'ตีคอร์ดกีตาร์ด้วยนิ้ว ไม่ใช้ปิ๊ก'],
  ['เกาด้วยเล็บ', 'นิ้วโป้งเล่นสาย 6–4 นิ้วชี้ กลาง นาง เล่นสาย 3–1 ใช้เนื้อนิ้วผสมเล็บเล็กน้อยจะได้เสียงใสแต่ไม่แหลม ถ้าเล็บยาวเกินเสียงจะแตก', 'สอนเกากีตาร์ ใช้เล็บ เสียงใส'],
  ['ท่านั่งและมือซ้าย', 'กีตาร์วางบนต้นขาขวา คอเงยขึ้นเล็กน้อย โป้งซ้ายอยู่หลังคอแนวนิ้วกลาง กดชิดลวดเฟรต ปลายนิ้วตั้งชันไม่แตะสายข้าง ๆ', 'ท่านั่งเล่นกีตาร์ จับคอร์ดที่ถูกต้อง'],
  ['เจ็บนิ้วไหม', 'ปลายนิ้วเจ็บใน 1–2 สัปดาห์แรกเป็นเรื่องปกติ แต่ถ้าปวดข้อมือ แขน หรือชา ให้หยุดพัก กดแค่พอให้เสียงใส ไม่ต้องบีบแรง', 'วิธีลดอาการเจ็บนิ้ว เล่นกีตาร์มือใหม่'],
  ['ปรับสายให้กดง่าย', 'ถ้าสายสูงจากคอมาก (action สูง) จะกดคอร์ดทาบยากมาก ให้ร้านกีตาร์ปรับ setup และเปลี่ยนสายทุก 2–3 เดือน', 'setup กีตาร์โปร่ง ปรับ action สายสูง']
];
function renderHome() {
  const d = nextDay(), x = P.days[d - 1], ph = phaseOf(d), mins = x.b.reduce((a, b) => a + b[0], 0);
  $('#hero').innerHTML = '';
  $('#hero').append(
    h('div', { class: 'kicker' }, `Phase ${ph.n} · ${ph.t}`),
    h('h1', { html: `วันที่ <em>${d}</em><br>${esc(x.t)}` }),
    h('div', { class: 'meta' }, h('span', {}, `⏱ ${mins} นาที`), x.bpm ? h('span', {}, `♩ ${x.bpm} BPM`) : null, h('span', {}, `${Math.round(dayPct(d) * 100)}% เสร็จ`), h('span', {}, `ผ่านแล้ว ${P.days.filter(y => dayPct(y.d) >= 1).length}/30 วัน`)),
    h('p', {}, '🎯 ด่านผ่าน: ' + x.g),
    h('div', { class: 'btns' }, h('button', { class: 'btn pri', onclick: () => startPlayer(d) }, '▶ เริ่มฝึกวันนี้'), h('button', { class: 'btn', onclick: () => openDay(d) }, 'ⓘ รายละเอียด'),
      h('button', { class: 'btn amber', onclick: () => { S.pro = !S.pro; save(); renderHome(); toast(S.pro ? 'เปิดโหมดโปร' : 'ปิดโหมดโปร'); } }, S.pro ? '⚡ โหมดโปร: เปิด' : '⚡ โหมดโปร: ปิด')));
  const rows = $('#rows'); rows.innerHTML = '';
  const rail = (title, sub, items) => rows.append(h('div', { class: 'row' }, h('h2', {}, title, h('small', {}, sub)), h('div', { class: 'rail' }, items)));
  rail('ฝึกต่อจากเดิม', 'CONTINUE', P.days.slice(d - 1, d + 4).map(dayCard));
  rail('ก่อนเริ่ม · ไม่มีปิ๊กก็เล่นได้', 'BRIEFING', TIPS.map(([t, p, q]) => h('div', { class: 'card tip wide' }, h('b', {}, t), h('p', {}, p), h('div', { style: 'margin-top:10px' }, ytA(q)))));
  P.phases.forEach(p => rail(`Phase ${p.n} · ${p.t}`, p.d, P.days.slice(p.from - 1, p.to).map(dayCard)));
  rail('คอร์ดที่ต้องรู้', 'CORE CHORDS', ['C', 'G', 'D', 'Em', 'Am', 'E', 'A', 'Dm', 'F', 'Bm', 'Cadd9', 'Dsus4', 'G7', 'E7', 'Am7', 'Cmaj7'].map(n => { const c = chordCard(n); c.style.flex = '0 0 130px'; return c; }));
  if (window.HUD3D) { const c = parseChord(['C', 'G', 'D', 'Em', 'Am', 'F', 'Bm'][d % 7]); HUD3D.chord(c.list[0], PC[c.key]); }
}

/* ---------------- modal ---------------- */
let VIEWER = null; const viewerPluck = s => VIEWER && VIEWER.pluck(s);
function openModal(build) { const m = $('#modal'), sh = $('#sheet'); sh.innerHTML = ''; build(sh); sh.prepend(h('button', { class: 'x', onclick: closeModal }, '✕')); m.classList.add('on'); document.body.style.overflow = 'hidden'; m.scrollTop = 0; }
function closeModal() { $('#modal').classList.remove('on'); document.body.style.overflow = ''; if (VIEWER) { VIEWER.destroy(); VIEWER = null; } }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); } });

function openDay(d) {
  const x = P.days[d - 1], ph = phaseOf(d);
  openModal(sh => {
    sh.append(h('div', { class: 'sheet-head', style: `background:${PHASE_BG[ph.n - 1]}` },
      h('div', { class: 'kicker' }, `Day ${d} · Phase ${ph.n} ${ph.t}`), h('h3', {}, x.t),
      h('div', { class: 'meta' }, h('span', {}, `⏱ ${x.b.reduce((a, b) => a + b[0], 0)} นาที`), x.bpm ? h('span', {}, `♩ เป้า ${x.bpm} BPM`) : null),
      h('div', { class: 'btns' }, h('button', { class: 'btn pri', onclick: () => { closeModal(); startPlayer(d); } }, '▶ เริ่มฝึก'), x.bpm ? h('button', { class: 'btn', onclick: () => { closeModal(); setBpm(S.pro ? Math.round(x.bpm * 1.2) : x.bpm); go('metro'); } }, '♩ เปิดเมโทรนอมที่ ' + (S.pro ? Math.round(x.bpm * 1.2) : x.bpm)) : null)));
    const body = h('div', { class: 'sheet-body' });
    x.b.forEach(([m, t, txt], i) => {
      const k = d + '-' + i, cb = h('input', { type: 'checkbox' }); cb.checked = !!S.done[k];
      const row = h('div', { class: 'blk' + (cb.checked ? ' ok' : '') }, cb, h('div', {}, h('h4', {}, h('span', { class: 'min' }, m + ' นาที'), t, ytA(ytFor(t, txt))), h('p', {}, txt), chordsIn(txt)));
      cb.onchange = () => { S.done[k] = cb.checked; save(); row.classList.toggle('ok', cb.checked); renderHome(); if (dayPct(d) >= 1) { toast(`ผ่านวันที่ ${d} แล้ว!`); beep(660, .12); beep(990, .2, .12); } };
      body.append(row);
    });
    body.append(h('div', { class: 'goal' }, h('b', {}, '🎯 ด่านผ่าน: '), x.g));
    body.append(h('div', { class: 'pro' }, h('b', {}, '⚡ '), PRO[ph.n - 1]));
    body.append(h('div', { class: 'lbl' }, 'โน้ตของวันนี้'));
    const ta = h('textarea', { rows: 3, style: 'width:100%', placeholder: 'จดสิ่งที่ติด / BPM ที่ทำได้ / ความรู้สึก' }); ta.value = (S.notes || {})[d] || '';
    ta.oninput = () => { S.notes = S.notes || {}; S.notes[d] = ta.value; save(); }; body.append(ta);
    sh.append(body);
  });
}
function chordsIn(txt) {
  const found = [...new Set(txt.match(/(?<![A-Za-z0-9#/])[A-G](?:#|b)?(?:maj7|m7b5|m7|m6|m9|m|7sus4|sus2|sus4|add9|dim7|dim|aug|7|9|6)?(?![A-Za-z0-9#\-])/g) || [])].filter(n => parseChord(n));
  if (!found.length) return null;
  const w = h('div', { class: 'chips' }); found.slice(0, 10).forEach(n => { const c = parseChord(n); if (c) w.append(h('button', { class: 'chip', onclick: () => openChord(c.key, c.suf, 0) }, n)); });
  return w;
}

function openChord(key, suf, idx = 0) {
  const list = DB.chords[key][suf]; let i = idx; const nm = key + SUF_SHOW(suf);
  openModal(sh => {
    const dia = h('div', { style: 'width:100%;max-width:260px;margin:auto' }), v3 = h('div', { class: 'big3d frame' }, h('div', { class: 'hint' }, 'ลากเพื่อหมุน · 3D'));
    const posChips = h('div', { class: 'chips' });
    const draw = () => { dia.innerHTML = diagram(list[i], key, true); VIEWER && VIEWER.set(list[i], PC[key]); $$('.chip', posChips).forEach((c, j) => c.classList.toggle('on', j === i)); };
    list.forEach((p, j) => posChips.append(h('button', { class: 'chip', onclick: () => { i = j; draw(); strum(list[i]); } }, `ตำแหน่ง ${j + 1}${p[2] > 1 ? ' · เฟรต ' + p[2] : ''}`)));
    sh.append(h('div', { class: 'sheet-head' }, h('div', { class: 'kicker' }, 'Chord · ' + suf), h('h3', {}, nm),
      h('div', { class: 'btns' }, h('button', { class: 'btn pri', onclick: () => strum(list[i]) }, '▶ ตีลง'), h('button', { class: 'btn', onclick: () => strum(list[i], 'up') }, '↑ ตีขึ้น'), h('button', { class: 'btn', onclick: () => strum(list[i], 'arp') }, '♪ ดีดทีละสาย'), ytA('สอนจับคอร์ด ' + nm + ' กีตาร์'))));
    sh.append(h('div', { class: 'sheet-body' }, h('div', { class: 'metro' }, dia, v3), h('div', { class: 'lbl' }, `ตำแหน่งอื่นบนคอ (${list.length})`), posChips));
    requestAnimationFrame(() => { if (window.HUD3D) { VIEWER = HUD3D.viewer(v3); } draw(); strum(list[i]); });
  });
}

/* ---------------- chords view ---------------- */
let CM = { mode: 'poster', key: 'C', suf: 'major' };
const COMMON_SUF = ['major', 'minor', '7', 'maj7', 'm7', 'sus2', 'sus4', 'add9', '6', 'm6', '9', 'dim', 'dim7', 'aug', 'm7b5', '7sus4'];
function renderChords() {
  const mc = $('#modeChips'); mc.innerHTML = '';
  [['poster', 'ตารางคอร์ดพื้นฐาน'], ['all', 'ทุกคอร์ด (เลือกคีย์)'], ['suffix', 'ทุกคีย์ (เลือกชนิด)']].forEach(([m, t]) => mc.append(h('button', { class: 'chip' + (CM.mode === m ? ' on' : ''), onclick: () => { CM.mode = m; renderChords(); } }, t)));
  const A = $('#chordArea'); A.innerHTML = '';
  if (CM.mode === 'poster') {
    const cols = [['major', ''], ['maj7', 'maj7'], ['7', '7'], ['minor', 'm'], ['m7', 'm7'], ['sus4', 'sus4'], ['add9', 'add9']];
    const tb = h('table'); ['C', 'D', 'E', 'F', 'G', 'A', 'B'].forEach(k => { const tr = h('tr'); cols.forEach(([s, l]) => tr.append(h('td', {}, chordCard(k + l)))); tb.append(tr); });
    A.append(h('div', { class: 'poster' }, tb)); return;
  }
  const kc = h('div', { class: 'chips' }); DB.keys.forEach(k => kc.append(h('button', { class: 'chip' + (CM.key === k ? ' on' : ''), onclick: () => { CM.key = k; renderChords(); } }, k)));
  const sc = h('div', { class: 'chips' }); (CM.mode === 'all' ? DB.suffixes : COMMON_SUF.concat(DB.suffixes.filter(s => !COMMON_SUF.includes(s)))).forEach(s => sc.append(h('button', { class: 'chip' + (CM.suf === s ? ' on' : ''), onclick: () => { CM.suf = s; renderChords(); } }, SUF_SHOW(s) || 'major')));
  const g = h('div', { class: 'grid' });
  if (CM.mode === 'all') { A.append(h('div', { class: 'lbl' }, 'คีย์'), kc, h('div', { class: 'lbl' }, 'ชนิดคอร์ด · ' + DB.suffixes.length + ' แบบ'), sc);
    (DB.chords[CM.key][CM.suf] || []).forEach((p, j) => g.append(h('button', { class: 'chord frame', onclick: () => openChord(CM.key, CM.suf, j) }, h('div', { class: 'nm' }, CM.key + SUF_SHOW(CM.suf) + ' · ' + (j + 1)), h('div', { html: diagram(p, CM.key) })))); }
  else { A.append(h('div', { class: 'lbl' }, 'ชนิดคอร์ด'), sc);
    DB.keys.forEach(k => { const l = DB.chords[k][CM.suf]; if (l) g.append(h('button', { class: 'chord frame', onclick: () => openChord(k, CM.suf, 0) }, h('div', { class: 'nm' }, k + SUF_SHOW(CM.suf)), h('div', { html: diagram(l[0], k) }))); }); }
  A.append(h('div', { style: 'height:12px' }), g);
}

/* ---------------- tuner ---------------- */
const TUNINGS = { 'มาตรฐาน E A D G B E': [40, 45, 50, 55, 59, 64], 'ลดครึ่งเสียง Eb': [39, 44, 49, 54, 58, 63], 'Drop D': [38, 45, 50, 55, 59, 64], 'Open G (D G D G B D)': [38, 43, 50, 55, 59, 62], 'DADGAD': [38, 45, 50, 55, 57, 62] };
const NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
let loopTimer = null;
function renderTuner() {
  const sel = $('#tuneSel'); Object.keys(TUNINGS).forEach(k => sel.append(h('option', {}, k)));
  const viz = $('#strViz'); for (let i = 0; i < 6; i++) viz.append(h('i', { style: `top:${10 + i * 20}px;height:${3.2 - i * .4}px` }));
  const draw = () => { const t = TUNINGS[sel.value], pg = $('#pegs'); pg.innerHTML = '';
    t.forEach((m, j) => { const b = h('button', { class: 'peg' }, NN[m % 12], h('small', {}, `สาย ${6 - j} · ${(440 * Math.pow(2, (m - 69) / 12)).toFixed(1)} Hz`));
      b.onclick = () => { clearInterval(loopTimer); const fire = () => { playMidi(m, 0, .7, j); b.classList.add('hit'); const s = viz.children[5 - j]; s.classList.add('vib'); setTimeout(() => { b.classList.remove('hit'); s.classList.remove('vib'); }, 1600); }; fire(); if ($('#loopT').checked) loopTimer = setInterval(fire, 2600); };
      pg.append(b); }); };
  sel.onchange = draw; draw();
  $('#strumAll').onclick = () => { clearInterval(loopTimer); TUNINGS[sel.value].forEach((m, j) => playMidi(m, j * .35, .6, j)); };
  $('#loopT').onchange = () => { if (!$('#loopT').checked) clearInterval(loopTimer); };
  $('#tuneTips').innerHTML = `<div class="lbl" style="margin-top:0">วิธีจูนแบบมือโปร</div>
  <p style="line-height:1.8;color:var(--ink2);margin:0">1. ตั้งสาย 6 (E ต่ำ) ให้ตรงก่อนเสมอ<br>2. ถ้าเสียงต่ำกว่า ให้หมุนลงต่ำกว่าเล็กน้อยแล้ว <b>หมุนขึ้นหาเสียง</b> สายจะไม่หย่อนกลับ<br>3. เช็กซ้ำด้วยวิธีเฟรต 5: สาย 6 เฟรต 5 = สาย 5 เปล่า, สาย 5 เฟรต 5 = สาย 4, สาย 4 เฟรต 5 = สาย 3, <b>สาย 3 เฟรต 4</b> = สาย 2, สาย 2 เฟรต 5 = สาย 1<br>4. จูนเสร็จ ตีคอร์ด G, C, D ฟังว่ากลมกลืนไหม · สายใหม่จะหย่อนเร็ว ต้องจูนซ้ำหลายรอบ</p>
  <div style="margin-top:10px">${ytA('สอนตั้งสายกีตาร์ด้วยหู วิธีเทียบเฟรต 5').outerHTML}</div>`;
}

/* ---------------- metronome ---------------- */
const M = { bpm: 80, sig: 4, sub: 1, on: false, next: 0, beat: 0, bar: 0, timer: null, q: [] };
const setBpm = v => { M.bpm = Math.max(30, Math.min(220, Math.round(v))); $('#bpmV').textContent = M.bpm; $('#bpmR').value = M.bpm; };
function renderMetro() {
  const bs = $('#beats'); const drawBeats = () => { bs.innerHTML = ''; for (let i = 0; i < M.sig; i++) bs.append(h('i', { class: i === 0 ? 'acc' : '' })); }; drawBeats();
  [2, 3, 4, 6].forEach(n => $('#sigChips').append(h('button', { class: 'chip' + (n === 4 ? ' on' : ''), onclick: e => { M.sig = n; $$('#sigChips .chip').forEach(c => c.classList.toggle('on', c === e.target)); drawBeats(); } }, n + '/4')));
  [[1, '♩ ตัวดำ'], [2, '♫ เขบ็ต 1 ชั้น'], [3, '3 สามพยางค์'], [4, '♬ เขบ็ต 2 ชั้น']].forEach(([n, t]) => $('#subChips').append(h('button', { class: 'chip' + (n === 1 ? ' on' : ''), onclick: e => { M.sub = n; $$('#subChips .chip').forEach(c => c.classList.toggle('on', c === e.target)); } }, t)));
  $('#bpmR').oninput = e => setBpm(+e.target.value);
  $$('[data-d]').forEach(b => b.onclick = () => setBpm(M.bpm + +b.dataset.d));
  let taps = []; $('#tap').onclick = () => { const t = performance.now(); taps = taps.filter(x => t - x < 2500); taps.push(t); if (taps.length > 1) setBpm(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1))); };
  $('#mPlay').onclick = () => {
    M.on = !M.on; $('#mPlay').textContent = M.on ? '■ หยุด' : '▶ เริ่ม';
    if (M.on) { const a = ac(); M.next = a.currentTime + .08; M.beat = 0; M.bar = 0; M.sb = 0; M.timer = setInterval(sched, 25); requestAnimationFrame(vis); } else clearInterval(M.timer);
  };
  function sched() {
    const a = ac();
    while (M.next < a.currentTime + .12) {
      const isBeat = M.sb === 0, silent = $('#gap').checked && M.bar % 2 === 1;
      let play = !silent;
      if ($('#backbeat').checked && (!isBeat || M.beat % 2 === 0)) play = false;
      if (play) { const acc = isBeat && M.beat === 0 && !$('#backbeat').checked; beep(acc ? 1760 : isBeat ? 1180 : 760, .05, M.next - a.currentTime, isBeat ? .35 : .15); }
      if (isBeat) M.q.push({ b: M.beat, t: M.next });
      M.next += 60 / M.bpm / M.sub; M.sb++;
      if (M.sb >= M.sub) { M.sb = 0; M.beat++; if (M.beat >= M.sig) { M.beat = 0; M.bar++; if ($('#ramp').checked && M.bar % (+$('#rampBars').value || 8) === 0) { setBpm(M.bpm + (+$('#rampN').value || 2)); toast('BPM ' + M.bpm); } } }
    }
  }
  function vis() { if (!M.on) { $$('#beats i').forEach(i => i.classList.remove('on')); return; }
    const now = ac().currentTime; while (M.q.length && M.q[0].t <= now) { const b = M.q.shift().b; $$('#beats i').forEach((i, j) => i.classList.toggle('on', j === b)); if (window.HUD3D) HUD3D.pluck(b % 6, .08); }
    requestAnimationFrame(vis); }
}

/* ---------------- 1-minute changes ---------------- */
const PAIR_CH = ['C', 'G', 'D', 'Em', 'Am', 'E', 'A', 'Dm', 'F', 'Bm', 'F#m', 'Cadd9', 'Dsus4', 'Dsus2', 'Asus2', 'Em7', 'Fmaj7', 'G7', 'C7', 'D7', 'E7', 'A7', 'B7', 'Am7', 'Dm7', 'Cmaj7', 'Bb', 'C#m'];
let timerInit = false, tRun = null;
function ringSVG(frac, txt) { const r = 54, c = 2 * Math.PI * r; return `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" fill="none" stroke="rgba(94,234,255,.15)" stroke-width="6"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="#5eeaff" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - frac)}" style="filter:drop-shadow(0 0 6px #5eeaff)"/></svg><div class="v">${txt}</div>`; }
function renderTimer() {
  if (!timerInit) { timerInit = true;
    PAIR_CH.forEach(n => { $('#cA').append(h('option', {}, n)); $('#cB').append(h('option', {}, n)); }); $('#cA').value = 'C'; $('#cB').value = 'G';
    $('#cA').onchange = $('#cB').onchange = drawPair;
    $('#tGo').onclick = () => { if (tRun) return; let t = 60; const end = performance.now() + 60000; beep(880, .12); $('#tGo').textContent = 'กำลังจับเวลา…';
      tRun = setInterval(() => { const left = Math.max(0, (end - performance.now()) / 1000); $('#tRing').innerHTML = ringSVG(left / 60, Math.ceil(left));
        if (left <= 3 && Math.ceil(left) !== t) { t = Math.ceil(left); if (t > 0) beep(660, .08); }
        if (left <= 0) { clearInterval(tRun); tRun = null; beep(1320, .4); $('#tGo').textContent = '▶ เริ่ม 60 วินาที'; $('#tCnt').focus(); toast('หมดเวลา! ใส่จำนวนครั้งแล้วกดบันทึก'); } }, 100); };
    $('#tSave').onclick = () => { const n = +$('#tCnt').value; if (!n) return toast('ใส่จำนวนครั้งก่อน'); S.log.push({ p: $('#cA').value + '↔' + $('#cB').value, n, t: Date.now(), d: nextDay() }); save(); $('#tCnt').value = ''; drawLog(); toast('บันทึกแล้ว'); };
  }
  $('#tRing').innerHTML = ringSVG(1, 60); drawPair(); drawLog();
}
function drawPair() { const g = $('#pairDia'); g.innerHTML = ''; g.append(chordCard($('#cA').value), chordCard($('#cB').value)); }
function drawLog() {
  const best = {}; S.log.forEach(r => { const b = best[r.p] || (best[r.p] = { first: r.n, best: 0, last: 0, cnt: 0 }); b.best = Math.max(b.best, r.n); b.last = r.n; b.cnt++; });
  const keys = Object.keys(best);
  if (!keys.length) { $('#tLog').innerHTML = '<p style="color:var(--muted)">ยังไม่มีสถิติ เริ่มจากคู่ G↔C, C↔D, D↔Em, Am↔E, G↔D ตามวันที่ 1</p>'; return; }
  $('#tLog').innerHTML = `<table class="log"><tr><th>คู่</th><th>ครั้งแรก</th><th>ล่าสุด</th><th>ดีที่สุด</th><th>พัฒนา</th></tr>${keys.map(k => { const b = best[k], up = b.best - b.first; return `<tr><td>${esc(k)}</td><td>${b.first}</td><td>${b.last}</td><td style="color:var(--cy)">${b.best}</td><td style="color:${up > 0 ? 'var(--ok)' : 'var(--muted)'}">${up > 0 ? '+' + up : '–'}</td></tr>`; }).join('')}</table>`;
}

/* ---------------- session player ---------------- */
function startPlayer(d) {
  ac(); const x = P.days[d - 1]; let i = x.b.findIndex((_, j) => !S.done[d + '-' + j]); if (i < 0) i = 0;
  let left = x.b[i][0] * 60, paused = false, last = performance.now(), raf;
  const pl = $('#player'); pl.classList.add('on'); document.body.style.overflow = 'hidden';
  const ui = () => { const [m, t, txt] = x.b[i]; pl.innerHTML = '';
    pl.append(h('div', { class: 'kicker' }, `DAY ${d} · BLOCK ${i + 1}/${x.b.length}`), h('h3', {}, t),
      h('div', { class: 'ring-t', id: 'pRing' }), h('p', {}, txt), h('div', { class: 'ctl', style: 'justify-content:center' }, ytA(ytFor(t, txt)), chordsIn(txt)),
      h('div', { class: 'btns', style: 'justify-content:center;margin-top:14px' },
        h('button', { class: 'btn', onclick: () => jump(-1) }, '⏮'), h('button', { class: 'btn pri', id: 'pPause', onclick: () => { paused = !paused; $('#pPause').textContent = paused ? '▶ ต่อ' : '❚❚ พัก'; } }, '❚❚ พัก'),
        h('button', { class: 'btn', onclick: () => { S.done[d + '-' + i] = true; save(); jump(1); } }, '✓ เสร็จ ⏭'), h('button', { class: 'btn', onclick: close }, '✕ ออก')),
      h('div', { class: 'next' }, x.b[i + 1] ? `ถัดไป: ${x.b[i + 1][1]} (${x.b[i + 1][0]} นาที)` : `🎯 ด่านผ่าน: ${x.g}`)); };
  const jump = k => { i += k; if (i >= x.b.length) { close(); toast(`จบวันที่ ${d}`); beep(660, .12); beep(990, .3, .12); return; } i = Math.max(0, i); left = x.b[i][0] * 60; ui(); };
  const close = () => { cancelAnimationFrame(raf); pl.classList.remove('on'); document.body.style.overflow = ''; renderHome(); };
  const tick = now => { const dt = (now - last) / 1000; last = now; if (!paused) left -= dt;
    const tot = x.b[i][0] * 60, r = $('#pRing'); if (r) r.innerHTML = ringSVG(Math.max(0, left) / tot, `${Math.floor(Math.max(0, left) / 60)}:${String(Math.floor(Math.max(0, left) % 60)).padStart(2, '0')}`);
    if (left <= 0) { S.done[d + '-' + i] = true; save(); beep(880, .15); beep(1320, .25, .18); jump(1); }
    if (pl.classList.contains('on')) raf = requestAnimationFrame(tick); };
  ui(); raf = requestAnimationFrame(tick);
}

/* ---------------- boot ---------------- */
function boot() {
  const B = $('#boot'), log = $('#bootLog'), pct = $('#bootPct'), seen = sessionStorage.getItem('pg.boot');
  const lines = ['<b>›</b> init holo-display … ok', '<b>›</b> loading chord matrix · 12 keys · 63 types · 2,069 voicings', '<b>›</b> calibrating string synth (Karplus–Strong) … 6/6', '<b>›</b> tempo engine online', '<b>›</b> mission: 30 days → pro guitarist', '<b>›</b> welcome back, <b>Bii</b>'];
  const T = seen ? 900 : 2600, t0 = performance.now(); let li = 0;
  const done = () => { B.classList.add('off'); sessionStorage.setItem('pg.boot', 1); };
  $('#bootSkip').onclick = done;
  (function step(now) { const k = Math.min(1, (now - t0) / T); pct.textContent = Math.floor(k * 100) + '%';
    while (li < lines.length && k > li / lines.length) { log.innerHTML += lines[li++] + '<br>'; log.scrollTop = 1e4; }
    if (k < 1) requestAnimationFrame(step); else setTimeout(done, 250); })(t0);
}

/* ---------------- init ---------------- */
renderHome(); renderTuner(); renderMetro();
addEventListener('hud3d-ready', renderHome);
const start = (location.hash || '#home').slice(1); go(VIEWS.some(v => v[0] === start) ? start : 'home');
boot();
})();
