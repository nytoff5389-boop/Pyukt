// Text: every beat's headline, lines and number as real, selectable HTML.
// The composition is chosen from the SHAPE of the copy, so content.js can be edited freely:
//   hero    first beat                      number  beat.number is set
//   term    headline starts with English    pairs   lines start with an English term
//   loud    2+ very short lines             list    2+ lines        statement  0-1 line
// ' / ' in a line makes separate items. Optional in content.js: mark: 'words in the headline' picks the drawn accent.
// Publishes shared.textBox {x,y,w,h,id} (px in #stage) and shared.textBoxes[beatId].
// Reads shared.closingOwns = [beatId]: those beats are drawn by the closing module.
import { range } from '../context.js';
import { C } from '../toon.js';

const el = (tag, cls, parent) => { const n = document.createElement(tag); if (cls) n.className = cls; parent?.append(n); return n; };
const LATIN = /[A-Za-z0-9][A-Za-z0-9.,'’%+-]*/g;
const LEAD = /^([A-Za-z][A-Za-z0-9' -]*[A-Za-z0-9])(?=\s|$)\s*/;      // English term at the start of a string

/* ---------- Thai line breaking: dictionary words, then the least ugly set of breaks ---------- */
const words = globalThis.Intl?.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
const set = (s) => new Set(s.split(' '));
const CLINGS_NEXT = set('การ ความ ที่ และ หรือ ไม่ ให้ ด้วย กับ ใน จาก เพราะ แต่ ถ้า เมื่อ ส่วน ด้าน ผู้ ข้าง ซีก จุด ของ เป็น มี ไป ก็ น้อย เท่า ทั้ง เส้น สมอง ร่างกาย ครึ่ง ใย หลอด ปลอก ไข แขน กลืน ยา โรค อารมณ์ ฝึก คำ');
const CLINGS_PREV = set('ได้ ลง แล้ว ขึ้น มาก กัน นี้ ใด หนึ่ง ซีก เลือด ประสาท ลำบาก');
const STARTS_WELL = set('และ หรือ ที่ แต่ เพราะ เมื่อ ก็ ด้วย จาก นับ');

// Never split inside these, even where the dictionary sees two words. การ / ความ always hold on to what follows.
const WHOLE = /ก้านสมอง|เนื้อสมอง|เข้าเกณฑ์|ส่งต่อ|ผู้เชี่ยวชาญ|ความดันโลหิต|ช่วยเหลือ|คำสั่ง|ซีก(?:ซ้าย|ขวา)|เสียงดัง|เนื้องอก|อักเสบ|ออกซิเจน|เปลี่ยนง่าย|สม่ำเสมอ|ผลกระทบ|ชั่วโมงแรก|ต่าง ๆ|เล็ก ๆ|กลับมา|กำลังใจ|สภาพแวดล้อม|เนื้อร้าย|ทางเดินประสาท|เปลือกสมอง|โพรงสมอง|(?:การ|ความ)?(?:เคลื่อนไหว|มองเห็น|อ่อนแรง|อ่อนล้า|แข็งเกร็ง|ทรงตัว|เสียหาย|กินอาหาร)|โรคอัมพาต|ครึ่งซีก|ซีกเดียว|ตรงข้าม|ข้าง(?=อ่อนแรง|ปกติ)|(?:สมอง|ร่างกาย|แขน)(?:ซ้าย|ขวา)(?:เสีย)?|กล้ามเนื้อ|ไขสันหลัง|ปลอกประสาท|ใยประสาท|หลอดเลือด|เส้นเลือด|เลือดออก|ความดัน(?:สูง|โลหิต)?|ลิ่มเลือด|ขาดเลือด|กายภาพบำบัด|กิจวัตรประจำวัน|ไม่ได้|(?:การ|ความ)[ก-ฮเ-ไ][ก-ฮ]?/g;
function join(parts) {
  const text = parts.join(''), glue = new Set();
  for (const m of text.matchAll(WHOLE)) for (let i = m.index + 1; i < m.index + m[0].length; i++) glue.add(i);
  const out = []; let p = 0;
  for (const w of parts) { if (out.length && glue.has(p)) out[out.length - 1] += w; else out.push(w); p += w.length; }
  return out;
}
function tokenize(text) {
  if (text.includes('|')) {                                  // 'bold lead| the rest'
    const [a, ...b] = text.split('|'), x = tokenize(a), y = tokenize(b.join(' '));
    x.forEach((t) => { t.bold = true; }); if (y[0]) { y[0].space = true; y[0].cost = -0.2; } return [...x, ...y];
  }
  const out = [];
  text.trim().split(/\s+/).forEach((phrase, pi) => {
    const parts = words && /[\u0E00-\u0E7F]/.test(phrase) ? join([...words.segment(phrase)].map((s) => s.segment)) : [phrase];
    parts.forEach((w, i) => {
      const prev = out.at(-1);
      if (i && (/^[ๆฯ)\]%.,!?:”]/.test(w) || /[(\[“]$/.test(prev.w))) { prev.w += w; return; }
      const english = prev && /[A-Za-z]$/.test(prev.w) && /^[A-Za-z]/.test(w);
      let cost = i ? 0.8 : english ? 0.45 : 0;
      if (i && CLINGS_NEXT.has(prev.w)) cost += 1.5;
      if (i && CLINGS_PREV.has(w)) cost += 1.5;
      if (i && STARTS_WELL.has(w)) cost -= 0.35;
      out.push({ w, space: i === 0 && pi > 0, cost });
    });
  });
  return out;
}
// Widths in em. Returns [from, to) token ranges, or null when it cannot fit.
function breakLines(tok, spaceEm, W, maxLines) {
  const n = tok.length;
  let total = 0; tok.forEach((t, i) => { total += t.em + (i && t.space ? spaceEm : 0); });
  if (tok.some((t) => t.em > W)) return null;
  const least = Math.max(1, Math.ceil(total / W - 1e-6));
  let best = null;
  for (let L = least; L <= Math.min(maxLines, least + 1); L++) {
    const ideal = total / L, memo = new Map();
    const go = (i, left) => {
      if (i === n) return left === 0 ? { c: 0 } : null;
      if (!left) return null;
      const key = i * 50 + left; if (memo.has(key)) return memo.get(key);
      let w = 0, r = null;
      for (let j = i; j < n; j++) {
        w += tok[j].em + (j > i && tok[j].space ? spaceEm : 0);
        if (w > W) break;
        const rest = go(j + 1, left - 1); if (!rest) continue;
        const c = ((w - ideal) / ideal) ** 2 * 1.4 + (j + 1 < n ? tok[j + 1].cost : 0) + rest.c;
        if (!r || c < r.c) r = { c, cut: j + 1, next: rest };
      }
      memo.set(key, r); return r;
    };
    const r = go(0, L); if (r && (!best || r.c + L * 0.4 < best.c)) best = { c: r.c + L * 0.4, r };
  }
  if (!best) return null;
  const lines = []; let i = 0;
  lines.worst = 0;
  for (let r = best.r; r?.cut; r = r.next) { lines.push([i, r.cut]); i = r.cut; if (i < n) lines.worst = Math.max(lines.worst, tok[i].cost); }
  return lines;
}

/* ---------- copy -> blocks ---------- */
// A block is one element laid out as whole lines. Thai roles keep enough leading for stacked marks.
const LEADING = { title: 1.45, sub: 1.45, loud: 1.45, unit: 1.45, item: 1.5, lede: 1.6, term: 1.06, pair: 1.2, num: 1 };
const thaiLen = (s) => s.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, '').length;
function compose(b, first) {
  const lines = b.lines.flatMap((l) => l.split(/\s+\/\s+/)).filter(Boolean);
  const blocks = [];
  const kind = first ? 'hero' : b.number ? 'number' : lines.length > 1 ? 'list' : 'statement';      // one clear heading, no sub-headings
  const add = (role, text, gap, tag, extra) => blocks.push({ role, text, gap, tag, ...extra });
  if (b.number) {
    add('num', String(b.number.value), 0, 'num', { unit: b.number.unit });
    if (b.number.label) add('lede', b.number.label, 0.1, 'num');
  }
  add(kind === 'number' ? 'sub' : 'title', b.headline, kind === 'number' ? 0.7 : 0, 'h');
  if (kind !== 'list') lines.forEach((l, i) => {
    add(lines.length > 1 ? 'item' : 'lede', l, i ? 0.42 : 0.6, i);
  });
  return { kind, blocks, count: lines.length, cards: kind === 'list' ? lines.map((l) => l.split('|')) : null };
}
// Font size in px per role. h scales headlines, s scales reading text.
function sizes(kind, v, h, s) {
  const p = v.portrait, u = v.u;
  const big = { hero: p ? 0.150 : 0.088, statement: p ? 0.118 : 0.062, list: p ? 0.085 : 0.042, pairs: p ? 0.112 : 0.056 }[kind] ?? 0.05;
  const body = Math.max(v.min, (p ? 11.5 + v.w * 0.0175 : u * 0.0205) * s);
  const head = (k) => Math.max(v.minHead, u * k * h);
  return {
    title: kind === 'list' ? Math.max(v.minHead * 1.2, u * big * Math.max(h, 0.8)) : head(big), term: u * (p ? 0.19 : 0.104) * h, loud: head(p ? 0.125 : 0.068),
    sub: Math.max(v.min * 1.25, u * (kind === 'loud' ? (p ? 0.07 : 0.034) : p ? 0.078 : 0.041) * h),
    pair: Math.max(v.min * 1.1, body * 1.22), item: Math.max(v.min, body * (kind === 'list' ? 1.1 : kind === 'term' ? 1.08 : 1)),
    lede: body * (kind === 'number' ? 1 : kind === 'hero' ? 1.3 : 1.16), num: u * (p ? 0.36 : 0.185) * h,
  };
}

/* ---------- drawn accents: generated at real size so the pen never looks stretched ---------- */
const MARKS = {
  // a pen going right, then doubling back underneath
  under: (w, e) => ({ d: `M${-e * .04},${e * .06} C${w * .28},${-e * .05} ${w * .7},${-e * .03} ${w + e * .06},${e * .02} C${w * .82},${e * .06} ${w * .55},${e * .1} ${w * .36},${e * .19}`, sw: e * .085, y: .2 }),
  // one fat highlighter pass behind the letters
  marker: (w, e) => ({ d: `M${e * .12},${e * .04} C${w * .3},${-e * .03} ${w * .66},${e * .06} ${w - e * .1},${-e * .03}`, sw: e * .46, y: -.13 }),
  // a loose ring that overshoots its own start
  ring: (w, e) => { const b = e * .6; return { d: `M${w * .3},${-b * .98} C${-e * .34},${-b * .9} ${-e * .36},${b * .95} ${w * .48},${b} C${w + e * .32},${b * 1.02} ${w + e * .3},${-b * .95} ${w * .55},${-b} C${w * .4},${-b * 1.03} ${w * .2},${-b * .9} ${w * .08},${-b * .62}`, sw: e * .035, y: -.355 }; },
  // a quick scribble
  zig: (w, e) => { const n = Math.max(3, Math.round(w / e / .55)), s = w / n; let d = `M0,${e * .06}`; for (let i = 1; i <= n; i++) d += ` Q${s * (i - .5)},${(i % 2 ? -1 : 1) * e * .13 + e * .06} ${s * i},${e * .06}`; return { d, sw: e * .075, y: .22 }; },
};
const markFor = (kind, i) => ({ number: 'ring', hero: 'marker', loud: 'zig', term: 'marker' }[kind] ?? ['under', 'marker', 'zig'][i % 3]);
// Marker ink per scene, picked to separate from that scene's flat background. Text on top is always --fg.
const INK = { treatment: 'lilac' }, INK_BEAT = { 'cause-corticospinal': 1, 'cause-brainstem': 1, 'cause-internal-capsule': 1, 'cause-basal-ganglia': 1, 'cause-decussation': 1, 'cause-spinal': 1 };
const SVG = 'http://www.w3.org/2000/svg';

const back = (x) => { const c = 1.15, y = x - 1; return 1 + (c + 1) * y ** 3 + c * y * y; };   // about 4% overshoot
const cubic = (x) => 1 - (1 - x) ** 3;
const toward = (a, b, step) => (a < b ? Math.min(b, a + step) : Math.max(b, a - step));

export async function create(ctx) {
  const layer = ctx.layer('text'), sh = ctx.shared;
  // Portrait: figures melt into the flat paper colour above the text. Sits right over the canvas, under every HTML layer.
  const paper = document.createElement('div'); paper.className = 'tx-paper'; ctx.canvas.after(paper);
  await Promise.race([new Promise((r) => setTimeout(r, 4000)), Promise.all([
    ['800 40px "LINE Seed Sans TH"', 'ก'], ['700 40px "LINE Seed Sans TH"', 'ก'], ['500 40px "Google Sans Thai"', 'ก'],
    ['400 40px "Special Gothic Expanded One"', 'a'], ['500 40px "Special Gothic"', 'a'],
  ].map(([f, t]) => document.fonts.load(f, t))).catch(() => {})]);

  /* semantic DOM once; only the line spans inside are rebuilt on resize */
  // Tile copy wraps by itself; words that belong together stay on one line.
  const fillTile = (p, text) => {
    let run = [];
    const flush = () => { if (run.length) fill(el('span', 'nw', p), run); run = []; };
    tokenize(text).forEach((t) => {
      const prev = run.at(-1), tight = prev && !t.space && (CLINGS_NEXT.has(prev.w) || CLINGS_PREV.has(t.w)) && run.map((x) => x.w).join('').length < 16;
      if (!tight) { flush(); if (t.space) p.append(' '); }
      run.push({ ...t, space: tight && t.space });
    });
    flush();
  };
  const beats = ctx.beats.map((b, i) => {
    const c = compose(b, i === 0), sec = el('section', `tx tx-${c.kind}`, layer), part = {};
    sec.id = `text-${b.id}`; sec.setAttribute('aria-labelledby', `h-${b.id}`);
    let li = null, tag;
    for (const k of c.blocks) {
      let parent;
      if (k.tag === 'h') { parent = part.h ??= el(i ? 'h2' : 'h1', 'tx-h', sec); parent.id = `h-${b.id}`; }
      else if (k.tag === 'num') parent = part.n ??= el('p', 'tx-n', sec);
      else if (c.count === 1) parent = part.l ??= el('p', 'tx-l', sec);
      else { part.l ??= el('ul', 'tx-l', sec); if (tag !== k.tag) li = el('li', '', part.l); parent = li; }
      tag = k.tag; k.el = el('span', `tb tb-${k.role}`, parent); parent.append(' ');
      k.tok = tokenize(k.text);
    }
    // which words carry the drawn accent: beat.mark, else the last phrase of the headline
    const host = c.kind === 'number' ? c.blocks[0] : c.kind === 'loud' ? c.blocks.find((x) => x.role === 'loud') : c.blocks.find((x) => x.tag === 'h');
    let from = 0, to = host.tok.length;
    if (host.role === 'title') {
      const want = (b.mark ?? b.headline.trim().split(/\s+/).at(-1)).replace(/\s+/g, ''), a = host.tok.map((t) => t.w).join('').lastIndexOf(want);
      if (b.mark && a >= 0) { let p = 0, f0 = -1; to = 0; host.tok.forEach((t, j) => { if (f0 < 0 && p >= a) f0 = j; p += t.w.length; if (p <= a + want.length) to = j + 1; }); from = Math.max(0, f0); }
      else { from = to - 1; while (from > 0 && !host.tok[from].space) from--; }
      if (c.kind === 'hero' && !b.mark) from = to - 1;
    }
    let grid = null;
    if (c.cards) {
      grid = el('ul', 'tx-grid', sec); grid.dataset.scene = b.sceneId;
      for (const [name, text] of c.cards) { const t = el('li', name === 'วิเคราะห์' ? 'tx-tile an' : 'tx-tile', grid); fill(el('strong', '', t), tokenize(name)); if (text) fillTile(el('p', '', t), text); }
    }
    return { b, i, ...c, sec, grid, mark: { host, from, to, type: b.markStyle ?? markFor(c.kind, i) }, in: 0, op: 0, lines: [], shown: null, box: null };
  });

  function fill(row, toks) {      // text plus tagged English runs
    let node = row;
    toks.forEach((t, j) => {
      if (!t.bold) node = row; else if (node === row) node = el('b', '', row);
      const s = (j && t.space ? ' ' : '') + t.w; let p = 0;
      for (const m of s.matchAll(LATIN)) {
        if (m.index > p) node.append(s.slice(p, m.index));
        const e = el('span', /^\d{3,}$/.test(m[0]) ? 'en big' : 'en', node); e.textContent = m[0]; if (/[A-Za-z]/.test(m[0])) e.lang = 'en';
        p = m.index + m[0].length;
      }
      if (p < s.length) node.append(s.slice(p));
    });
  }

  /* measure every word once, in em; layout is then plain arithmetic */
  function measure() {
    const probe = el('div', 'tx-probe', layer), todo = [];
    for (const B of beats) for (const k of B.blocks) {
      const row = el('span', `tb tb-${k.role}`, el('div', `tx-${B.kind}`, probe));
      const w = (t) => { const s = el('span', 'w', row); if (typeof t === 'string') s.textContent = t; else fill(s, [t]); return s; };
      for (const t of k.tok) todo.push([t, 'em', w({ ...t, space: false }), null, 1.012]);
      todo.push([k, 'space', w('ก ก'), w('กก'), 1]);
      if (k.unit) { const u = w(k.unit); u.classList.add('tb-unit'); todo.push([k, 'unitEm', u, null, 1]); }
    }
    for (const [o, key, a, z, m] of todo) o[key] = (a.getBoundingClientRect().width - (z ? z.getBoundingClientRect().width : 0)) / 100 * m;
    probe.remove();
  }

  function frame() {
    const w = layer.clientWidth, h = layer.clientHeight, p = ctx.view.portrait, low = !p && h < 520;
    const pad = parseFloat(getComputedStyle(layer).paddingLeft) || w * 0.06;
    const u = p ? Math.min(w, 560 + (w - 560) * 0.62, h * 0.72) : Math.min(w, h * 1.85);
    const edge = sh.chrome?.bottom ?? 24;
    return { w, h, portrait: p, low, u, min: p && w < 700 ? 14.5 : w < 700 || low ? 15 : p ? 17 : Math.max(16, h * 0.0225), minHead: low ? 26 : p ? 30 : 34,
      x: pad, W: p ? Math.min(w - pad * 2, w - pad * 2) : w * (low ? 0.57 : 0.575) - pad,
      top: p ? Math.min(ctx.view.h * 0.58, h - 300) : h * (low ? 0.03 : 0.028), bottom: p ? h - Math.max(36, h * 0.04, edge) : Math.min(h * 0.92, h - edge - 30) };
  }

  function solve(B, v) {
    const W = v.low && B.grid ? v.w - v.x * 2 : v.W + (B.kind === 'hero' && !v.portrait ? v.w * -0.035 : 0), H = v.bottom - v.top ;
    let r = null;
    for (let step = 0; step < 60; step++) {
      // headlines give way first, then reading text down to its floor, then headlines again
      const h = step < 14 ? 1 - step * 0.03 : step < 24 ? 0.61 : 0.61 - (step - 24) * 0.015, s = step < 14 ? 1 : Math.max(0.6, 1 - (step - 13) * 0.04);
      const z = sizes(B.kind, v, h, s), rows = []; let y = 0, ok = true;
      B.blocks.forEach((k, i) => {
        const max = { title: B.kind === 'hero' ? 2 : 3, term: 2, sub: 3, loud: 2, num: 1 }[k.role] ?? 6;
        let fs = z[k.role];
        if (k.role === 'num') fs = Math.min(fs, W / (k.tok[0].em + 0.2 + (k.unitEm ?? 0) * 0.24));
        let ls = breakLines(k.tok, k.space, W / fs, max);
        if (!ls && /term|pair/.test(k.role)) { fs = Math.max(20, Math.min(fs, W / Math.max(...k.tok.map((t) => t.em)) * 0.995)); ls = breakLines(k.tok, k.space, W / fs, max); }
        if (!ls) { ok = false; ls = [[0, k.tok.length]]; }
        if (k.role === 'title' && ls.worst > 2 && h > 0.7) ok = false;          // smaller is better than a bad break
        if ((k.role === 'sub' || k.role === 'title' && B.kind === 'list') && ls.length > 1) { const one = W / k.tok.reduce((a, t, j) => a + t.em + (j && t.space ? k.space : 0), 0.01); if (one > fs * 0.62) { fs = one; ls = [[0, k.tok.length]]; } }
        const gap = !i ? 0 : B.blocks[i - 1].role === 'num' ? rows[i - 1].fs * 0.17 : k.gap * (/item|lede|pair/.test(k.role) ? z.item : fs);   // the ring needs room under the number
        rows.push({ k, fs, ls, gap }); y += Math.round(gap) + ls.length * Math.round(fs * LEADING[k.role]);
      });
      r = { rows, height: y, W };
      if (ok && y <= H) break;
    }
    return r;
  }

  function layout() {
    const v = frame(), H = v.bottom - v.top; sh.textBoxes = {};
    low = v.low; paper.hidden = !v.portrait && !low; paper.style.top = low ? 0 : `${Math.round(v.top - 44)}px`; paper.classList.toggle('full', low);   // phone on its side: no room for the drawing, reading first
    for (const B of beats) {
      B.off = !!sh.closingOwns?.includes(B.b.id); B.sec.hidden = B.off; B.box = B.path = null; B.lines = []; if (B.off) continue;
      const r = solve(B, v), free = Math.max(0, H - r.height);
      const y = v.portrait ? v.top + (B.grid ? 0 : free * (v.w > 700 ? 0.25 : 0.1)) : v.top + (B.kind === 'hero' ? free + 18 : 0);
      B.sec.style.transform = `translate(${Math.round(v.x)}px,${Math.round(y)}px)`; B.sec.style.width = `${Math.ceil(r.W + 4)}px`;
      for (const { k, fs, ls, gap } of r.rows) {
        k.el.replaceChildren(); k.el.style.cssText = `font-size:${fs.toFixed(2)}px;margin-top:${Math.round(gap)}px;line-height:${Math.round(fs * LEADING[k.role])}px;--up:${Math.round(fs * 0.4)}px;--down:${Math.round(fs * 0.3)}px`;
        for (const [a, z] of ls) {
          const ln = el('span', 'ln', k.el), mask = el('span', 'mk', ln), inn = el('span', 'in', mask), m = B.mark, line = { mask, inn, ln, fs };
          const s0 = Math.max(a, m.from), s1 = Math.min(z, m.to);
          if (m.host === k && s0 < s1) {
            fill(inn, k.tok.slice(a, s0)); if (s0 > a && k.tok[s0].space) inn.append(' ');
            fill(line.hit = el('span', 'hit', inn), k.tok.slice(s0, s1));
            if (s1 < z && k.tok[s1].space) inn.append(' '); fill(inn, k.tok.slice(s1, z));
          } else fill(inn, k.tok.slice(a, z));
          if (k.unit) { const un = el('span', 'tb-unit un', inn); un.textContent = ` ${k.unit}`; }
          if (z < k.tok.length && k.tok[z].space) ln.append(' ');
          B.lines.push(line);
        }
      }
      sh.textBoxes[B.b.id] = B.box = { id: B.b.id, x: v.x, y, w: r.W, h: r.height };
    }
    // the reading tiles: one box per point, its name on a coloured band and the explanation underneath
    for (const B of beats) {
      if (B.off || !B.grid) continue;
      const top = B.box.h + Math.round(v.w < 700 ? 6 : v.portrait ? 12 : 16), room = v.bottom + (v.portrait ? 0 : v.low ? 40 : 14) - v.top - top;
      const max = v.low ? 16 : v.portrait ? (v.w < 700 ? 16 : 24) : Math.min(v.w / 52, v.h / 28), min = v.low ? 9 : v.w < 700 ? (v.h < 655 ? 9.6 : 10) : 13;
      B.grid.style.cssText = `top:${top}px;width:${Math.round(B.box.w)}px`;
      let fs = max; do { B.grid.style.fontSize = `${fs.toFixed(2)}px`; fs -= 0.4; } while (B.grid.offsetHeight > room && fs > min);
      const spare = Math.max(0, room - B.grid.offsetHeight); B.box.h = top + B.grid.offsetHeight;
      if (!v.portrait) { B.box.y += spare * 0.5; B.sec.style.transform = `translate(${Math.round(v.x)}px,${Math.round(B.box.y)}px)`; }
    }
    // reads together, then the drawn accents (on the last line that holds the marked words)
    const jobs = [];
    for (const B of beats) {
      if (B.off) continue;
      for (const l of B.lines) l.inn.style.transform = 'none';
      const L = B.lines.filter((l) => l.hit).at(-1);
      if (!B.grid) B.box.w = Math.min(B.box.w, Math.max(...B.lines.map((l) => l.inn.offsetWidth)));
      if (!L) continue;
      const foot = el('span', 'foot'); L.hit.prepend(foot);
      const a = L.hit.getBoundingClientRect(), o = L.ln.getBoundingClientRect();
      jobs.push([B, L, a.left - o.left, a.width, foot.getBoundingClientRect().bottom - o.top]); foot.remove();
    }
    for (const [B, L, x, w, base] of jobs) {
      const m = MARKS[B.mark.type](w, L.fs), s = document.createElementNS(SVG, 'svg'), p = document.createElementNS(SVG, 'path');
      s.setAttribute('class', `dr dr-${B.mark.type}`); s.setAttribute('aria-hidden', 'true');
      s.style.left = `${x}px`; s.style.top = `${(base + m.y * L.fs).toFixed(1)}px`;
      p.setAttribute('d', m.d); p.setAttribute('stroke-width', m.sw); p.setAttribute('pathLength', 1); s.append(p);
      if (B.mark.type === 'marker') p.style.stroke = INK_BEAT[B.b.id] ? 'var(--cream)' : INK[B.b.sceneId] ? C[INK[B.b.sceneId]] : '';
      L.ln.prepend(s); B.path = p;
    }
    for (const B of beats) { B.shown = null; if (!B.off) paint(B); }
  }

  function paint(B) {
    const key = `${B.in.toFixed(4)}|${B.op.toFixed(3)}|${reduced}`; if (key === B.shown) return; B.shown = key;
    const vis = B.op > 0.001 && B.in > 0.001;
    B.sec.classList.toggle('on', vis); B.sec.style.opacity = vis ? B.op.toFixed(3) : 0;
    const n = B.lines.length, span = 0.52, gap = n > 1 ? Math.min(0.09, (0.86 - span) / (n - 1)) : 0;
    B.lines.forEach((l, i) => {
      const x = range(B.in, i * gap, i * gap + span), done = x >= 1 || reduced;
      l.inn.style.transform = done ? 'none' : `translateY(${((1 - back(x)) * 118).toFixed(2)}%) rotate(${((1 - cubic(x)) * 2.2).toFixed(2)}deg)`;
      l.mask.style.overflow = done ? 'visible' : '';
    });
    if (B.grid) [...B.grid.children].forEach((t, i) => {       // tiles pop in one after another
      const x = reduced ? 1 : range(B.in, 0.15 + i * 0.06, 0.55 + i * 0.06);
      t.style.opacity = Math.min(1, x * 3); t.style.transform = x >= 1 ? 'none' : `translateY(${((1 - back(x)) * 28).toFixed(1)}px) scale(${(0.94 + 0.06 * cubic(x)).toFixed(3)})`;
    });
    if (B.path) { const x = reduced ? 1 : range(B.in, 0.5, 1); B.path.style.strokeDashoffset = 1 - cubic(x); B.path.style.visibility = x > 0.004 ? '' : 'hidden'; }
  }

  let low = false, size = '', first = true, reduced = false, idle = true;
  measure();
  const relayout = () => {
    const k = `${layer.clientWidth}x${layer.clientHeight}x${ctx.view.h}x${sh.chrome?.bottom}|${sh.closingOwns}`;
    if (k !== size) { size = k; layout(); }
  };
  return {
    resize: relayout,
    update(f) {
      if (!size.endsWith(`|${sh.closingOwns}`)) relayout();
      reduced = f.reduced; layer.classList.toggle('reduced', reduced);
      const dt = idle ? Math.min(f.dt, 1 / 60) : f.dt, cur = beats[f.index];
      const busy = beats.some((B) => B !== cur && B.op > 0.001 && B.in > 0.001);
      let moving = false;
      for (const B of beats) {
        const d = f.t - B.i;                                   // this beat owns d = -0.46..0.46
        const inT = range(d, -0.46, -0.2), opT = d <= -0.46 ? 0 : 1 - range(d, 0.26, 0.46);
        if (first || reduced) { B.in = B.op = B === cur ? 1 : 0; if (first && !reduced && B === cur && !B.i) { B.in = 0; moving = true; } }
        else if (B !== cur) {                                  // leave fast, so two beats never share the screen
          if (B.op > 0) { B.op = Math.max(0, B.op - dt / 0.16); if (B.op > 0) moving = true; else B.in = 0; }
        } else if (busy) moving = true;                        // wait for the previous text to clear
        else {
          if (B.op <= 0.001) { if (d > 0.2) B.in = 1; else B.op = opT; }   // from below: fade in, already set
          B.in = toward(B.in, inT, dt / (B.in < inT ? 0.95 : 0.4)); B.op = toward(B.op, opT, dt / (B.op < opT ? 0.25 : 0.16));
          if (Math.abs(B.in - inT) > 1e-4 || Math.abs(B.op - opT) > 1e-4) moving = true;
        }
        if (!B.off) paint(B);
      }
      const lo = beats[Math.floor(f.k)], hi = beats[Math.ceil(f.k)], mix = f.k - lo.i, bare = (B) => B.off || (low && !B.grid);
      paper.style.opacity = ((bare(lo) ? 0 : 1 - mix) + (bare(hi) ? 0 : mix)).toFixed(3);
      first = false; idle = !moving; sh.textBox = cur.box;
      return moving;
    },
  };
}
