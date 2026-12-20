// PayapA+ · หน้าผิวหนังและเนื้อเยื่อ (บทที่ 2) — รูปประกอบ (จากสไลด์ + Wikimedia Commons) ซูมด้วยสองนิ้ว + แผงข้อมูล + สไลด์
import { GROUPS, PARTS, MODELS } from './skin_data.js?v=1797755056';
import { IMGS } from './skin_imgs.js?v=1797755056';
import { MOVES, moveName, moveSub } from './pose.js?v=1797755056';
if (window.HN_SPLASH) window.HN_SPLASH.step(60);   // โหลดข้อมูลเสร็จแล้ว

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const stage = $('#stage');

// ---------- สถานะ ----------
const st = { m: null, focus: null, hist: [] };
let cur = null;   // { mv }
const MV = id => MODELS.find(m => m.id === id);
const partInfo = k => PARTS[k] || [k, '', [], []];
// ส่วนประกอบของแต่ละหัวข้อ (ชื่อที่แตะอ่านรายละเอียดได้)
const PARTS_OF = {
  skin: ['epidermis', 'papillary', 'reticular', 'hypodermis', 'dpapilla', 'adipocyte', 'follicle', 'root', 'shaft', 'bulb', 'hpapilla', 'arrector', 'sebaceous', 'apocrine', 'eccrine', 'pore', 'vessel', 'nerve'],
  epidermis: ['basale', 'spinosum', 'granulosum', 'lucidum', 'corneum', 'keratinocyte', 'melanocyte', 'langerhans', 'merkel', 'basement', 'dermis'],
  hair: ['shaft', 'root', 'follicle', 'bulb', 'hpapilla', 'arrector', 'sebaceous', 'epidermis', 'dermis', 'hypodermis'],
  nail: ['nailplate', 'lunula', 'cuticle', 'freeedge', 'nailroot', 'nailbed', 'phalanx'],
  glands: ['eccrine', 'pore', 'apocrine', 'sebaceous', 'follicle', 'root', 'shaft', 'epidermis'],
  'e-ssq': ['cell', 'nucleus', 'basement', 'lamina'], 'e-scu': ['cell', 'nucleus', 'basement', 'lamina'],
  'e-sco': ['cell', 'nucleus', 'microvilli', 'goblet', 'basement', 'lamina'], 'e-pseudo': ['cell', 'nucleus', 'cilia', 'goblet', 'basal', 'basement', 'lamina'],
  'e-sqnk': ['topcell', 'cell', 'basal', 'nucleus', 'basement', 'lamina'], 'e-sqk': ['keratin', 'topcell', 'cell', 'basal', 'nucleus', 'basement', 'lamina'],
  'e-scub': ['topcell', 'basal', 'nucleus', 'basement', 'lamina'], 'e-scol': ['topcell', 'basal', 'nucleus', 'basement', 'lamina'],
  'e-trans': ['umbrella', 'cell', 'basal', 'nucleus', 'basement', 'lamina'], 'e-gland': ['goblet', 'cell', 'nucleus', 'microvilli', 'basement', 'lamina'],
  'c-loose': ['fibroblast', 'macrophage', 'mast', 'plasma', 'adipocyte', 'leukocyte', 'collagen', 'elastic', 'reticfiber', 'ground', 'capillary'],
  'c-dirr': ['collagen', 'elastic', 'fibroblast', 'ground'], 'c-dreg': ['collagen', 'fibroblast', 'ground'], 'c-adipose': ['adipocyte', 'nucleus', 'capillary'],
};

// ---------- เปิดหัวข้อ ----------
function open(id, part, o = {}) {
  const mv = MV(id) || MODELS[0];
  if (!o.nohist && cur && (st.m !== mv.id || st.focus !== (part || null))) st.hist.push([st.m, st.focus]);
  const same = cur && st.m === mv.id;
  cur = { mv }; st.m = mv.id; st.focus = part && PARTS[part] ? part : null;
  renderPanel(); renderCrumbs(); syncNav(); if (!same) syncImg(); else ivLayout();
  const h = '#m/' + mv.id + (st.focus ? '/' + st.focus : ''); if (location.hash !== h) history.replaceState(null, '', h);
}
function setFocus(k) { open(st.m, k, { explicit: true }); }

// ---------- แผงข้อมูล ----------
const BOOK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/></svg>';
const pgCard = (pg, name) => pg && pg.length ? `<div class="bookcard"><div class="bc-ic">${BOOK_IC}</div><div class="bc-tx"><b>เปิดสไลด์บทที่ 2</b><p>กดแล้วจะเปิดไปยังหน้าที่อธิบายเกี่ยวกับ <strong>${esc(name)}</strong> ในสไลด์</p><div class="bc-pg">${pg.map(p => `<button class="pg press" data-pg="${p}">หน้า ${p}</button>`).join('')}</div></div></div>` : '';
const sec = (t, b) => b ? `<section><h4>${esc(t)}</h4>${b}</section>` : '';
function renderPanel() {
  const mv = cur.mv, g = GROUPS.find(x => x.id === mv.g); let h = '';
  if (st.focus) {
    const [en, th, desc, pg] = partInfo(st.focus);
    h += `<header><div class="kicker">${esc(mv.t)} · ส่วนที่เลือก</div><h2>${esc(en)}</h2><p class="th">${esc(th)}</p></header>`;
    h += sec('รายละเอียด', `<ul>${desc.map(d => `<li>${esc(d)}</li>`).join('')}</ul>`) + pgCard(pg, en);
    h += `<div class="pzctl" style="margin:10px 0 16px"><button class="press" data-unfocus="1">← กลับไปหัวข้อ ${esc(mv.t)}</button></div>`;
  } else h += `<header><div class="kicker">${esc(g.t)} · ${esc(g.s)}</div><h2>${esc(mv.t)}</h2><p class="th">${esc(mv.s)}</p></header>` + pgCard(mv.pg, mv.t);
  if (!st.focus) for (const [t, list] of Object.entries(mv.info || {})) h += sec(t, `<ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`);
  const keys = (PARTS_OF[mv.id] || []).filter(k => PARTS[k]);
  if (keys.length) h += sec('ส่วนประกอบ', `<div class="chips">${keys.map(k => `<button class="press${k === st.focus ? ' on' : ''}" data-part="${k}">${esc(PARTS[k][0])}</button>`).join('')}</div><p class="hint">แตะชื่อเพื่ออ่านรายละเอียดของส่วนนั้น</p>`);
  const L = IMGS[mv.id] || [], C = L.filter(x => x.url);
  if (L.length) h += sec('ที่มาของรูป', `<ul class="cred">${L.some(x => x.pg) ? `<li>รูปจากสไลด์บทที่ 2 (หน้า ${[...new Set(L.filter(x => x.pg).map(x => x.pg))].join(', ')}) — ผศ.พัชรินทร์ ไรเดน มหาวิทยาลัยพายัพ</li>` : ''}${C.map(x => `<li>${esc(x.cap)} — ${esc(x.by)} · <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.lic)}</a></li>`).join('')}</ul>${C.length ? '<p class="hint">รูปจาก Wikimedia Commons (ย่อขนาดเพื่อใช้บนเว็บ) ใช้ตามสัญญาอนุญาตที่ระบุ</p>' : ''}`);
  h += `<footer>เนื้อหาและรูปประกอบ: สไลด์บทที่ 2 เนื้อเยื่อและระบบปกคลุมร่างกาย ผศ.พัชรินทร์ ไรเดน มหาวิทยาลัยพายัพ${C.length ? ' · รูปเพิ่มเติมจาก Wikimedia Commons' : ''}</footer>`;
  const pb = $('#pbody'); pb.innerHTML = h; pb.scrollTop = 0; pb.classList.remove('enter'); void pb.offsetWidth; pb.classList.add('enter');
}
$('#pbody').addEventListener('click', e => {
  const t = e.target.closest('[data-part],[data-pg],[data-unfocus]'); if (!t) return;
  if (t.dataset.part) setFocus(st.focus === t.dataset.part ? null : t.dataset.part);
  else if (t.dataset.pg) openBook(+t.dataset.pg, st.focus ? PARTS[st.focus][0] : cur.mv.t);
  else if (t.dataset.unfocus) setFocus(null);
});
function renderCrumbs() {
  const g = GROUPS.find(x => x.id === cur.mv.g), c = [`<button data-g="${g.id}">${esc(g.t)}</button>`, st.focus ? `<button data-m="${cur.mv.id}">${esc(cur.mv.t)}</button>` : `<span>${esc(cur.mv.t)}</span>`];
  if (st.focus) c.push(`<span>${esc(PARTS[st.focus][0])}</span>`);
  $('#crumbs').innerHTML = (st.hist.length ? `<button class="back" id="back" aria-label="ย้อนกลับ"><b>‹</b><small>ย้อนกลับ</small></button>` : '') + c.join('<i>›</i>');
  requestAnimationFrame(() => ivLayout());
}
$('#crumbs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'back') { const s = st.hist.pop(); if (s) open(s[0], s[1], { nohist: true, explicit: true }); return; } if (b.dataset.m) open(b.dataset.m); if (b.dataset.g) open(MODELS.find(m => m.g === b.dataset.g).id); });

// ---------- สารบัญ ----------
function buildNav() {
  $('#nav').innerHTML = GROUPS.map(g => `<div class="ng"><div class="nt">${esc(g.t)} · ${esc(g.s)}</div>${MODELS.filter(m => m.g === g.id).map(m => `<div class="ni"><button class="nb" data-m="${m.id}"><span>${esc(m.t)}</span><small>${esc(m.s)}</small></button></div>`).join('')}</div>`).join('');
}
function syncNav() { $$('#nav .nb').forEach(b => b.classList.toggle('on', b.dataset.m === st.m)); }
$('#nav').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; open(b.dataset.m); document.body.classList.remove('navopen'); });
const relayout = ms => setTimeout(() => ivLayout(), ms);
$('#menu').onclick = () => { if (innerWidth < 1100) document.body.classList.toggle('navopen'); else { document.body.classList.toggle('navhide'); relayout(260); } };
$('#scrim').onclick = () => document.body.classList.remove('navopen');
$('#brand').onclick = () => open('skin');
// โหมดเต็มจอ (fullv.js): เหลือแค่รูป + ปุ่มออก
$('#focusBtn').onclick = () => window.paFull && paFull.toggle();
addEventListener('pa-fullv', () => setTimeout(() => cur && ivLayout(true), 40));

// ---------- ฉากหลัง 2 โทน: สว่าง = เทาอ่อน · มืด = ดำ (จำค่าไว้ในเครื่อง) ----------
let bgDark = document.documentElement.classList.contains('bg-dark');
function setBg(dark) { bgDark = dark; document.documentElement.classList.toggle('bg-dark', dark); try { localStorage.setItem('pa-bg', dark ? 'dark' : 'light'); } catch (e) { } }
$('#ivBg').onclick = () => setBg(!bgDark);

// ---------- ค้นหา ----------
const q = $('#q'), res = $('#res');
q.oninput = () => {
  const s = q.value.trim().toLowerCase(); if (!s) { res.hidden = true; return; }
  const hits = [...Object.entries(PARTS).filter(([k, p]) => (p[0] + ' ' + p[1]).toLowerCase().includes(s)).map(([k, p]) => { const m = MODELS.find(m => buildable(m, k)); return m && { m: m.id, k, t: p[0], sub: p[1] + ' · ' + m.t }; }).filter(Boolean), ...MODELS.filter(m => (m.t + ' ' + m.s).toLowerCase().includes(s)).map(m => ({ m: m.id, t: m.t, sub: 'หัวข้อ' }))].slice(0, 20);
  res.innerHTML = hits.map((h, i) => `<button data-i="${i}"><b>${esc(h.t)}</b><small>${esc(h.sub)}</small></button>`).join('') || '<p>ไม่พบ</p>'; res.hidden = false; res._h = hits;
};
const PART_HOME = { epidermis: 'skin', papillary: 'skin', dpapilla: 'skin', reticular: 'skin', hypodermis: 'skin', vessel: 'skin', nerve: 'skin', eccrine: 'skin', pore: 'skin', apocrine: 'skin', adipocyte: 'skin', sebaceous: 'hair', arrector: 'hair', shaft: 'hair', root: 'hair', follicle: 'hair', bulb: 'hair', hpapilla: 'hair',
  corneum: 'epidermis', lucidum: 'epidermis', granulosum: 'epidermis', spinosum: 'epidermis', basale: 'epidermis', keratinocyte: 'epidermis', melanocyte: 'epidermis', langerhans: 'epidermis', merkel: 'epidermis', dermis: 'epidermis', basement: 'e-scu',
  nailplate: 'nail', lunula: 'nail', nailbed: 'nail', freeedge: 'nail', cuticle: 'nail', nailroot: 'nail', phalanx: 'nail', cell: 'e-scu', nucleus: 'e-scu', lamina: 'e-scu', microvilli: 'e-sco', cilia: 'e-pseudo', goblet: 'e-gland', basal: 'e-sqnk', topcell: 'e-sqnk', keratin: 'e-sqk', umbrella: 'e-trans',
  fibroblast: 'c-loose', macrophage: 'c-loose', mast: 'c-loose', plasma: 'c-loose', leukocyte: 'c-loose', collagen: 'c-loose', elastic: 'c-loose', reticfiber: 'c-loose', ground: 'c-loose', capillary: 'c-loose' };
const buildable = (m, k) => PART_HOME[k] === m.id;
res.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); const h = res._h[+b.dataset.i]; res.hidden = true; q.value = ''; q.blur(); open(h.m, h.k || null); });
q.onblur = () => setTimeout(() => res.hidden = true, 150);
$('#sform').addEventListener('submit', () => { const f = $('#res button'); if (f) f.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });

// ---------- ดรอปดาวน์หัวเว็บ ----------
const dd = $('#dd');
function ddOpen(btn) {
  if (!dd.hidden && dd.dataset.k === btn.dataset.dd) { dd.hidden = true; return; }
  dd.dataset.k = btn.dataset.dd;
  // ท่าทาง: ไปหน้าโมเดล 3D ที่โหมดท่าทาง (index.html#pose/<id>)
  if (btn.dataset.dd === 'pose') dd.innerHTML = [...new Set(MOVES.map(m => m.g))].map(g => `<div class="dh">${esc(g)}</div>` + MOVES.filter(m => m.g === g).map(m => `<button data-pz="${m.id}"><span>${esc(moveName(m))}</span><small>${esc(moveSub(m))}</small></button>`).join('')).join('');
  else dd.innerHTML = GROUPS.map(g => `<div class="dh">${esc(g.t)}</div>` + MODELS.filter(m => m.g === g.id).map(m => `<button data-m="${m.id}" class="${m.id === st.m ? 'cur' : ''}"><span>${esc(m.t)}</span><small>${esc(m.s)}</small></button>`).join('')).join('');
  dd.hidden = false; const r = btn.getBoundingClientRect(); dd.style.top = r.bottom + 'px'; dd.style.left = Math.max(8, Math.min(innerWidth - dd.offsetWidth - 8, r.left)) + 'px';
}
$$('#modeSeg [data-dd]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); b.dataset.dd === 'book' ? openBook(cur.mv.pg[0], cur.mv.t) : ddOpen(b); }));
dd.addEventListener('click', e => { const z = e.target.closest('[data-pz]'); if (z) { dd.hidden = true; try { sessionStorage.setItem('pa-go', '#pose/' + z.dataset.pz); } catch (err) { } location.href = './#pose/' + z.dataset.pz; return; } const b = e.target.closest('[data-m]'); if (!b) return; dd.hidden = true; open(b.dataset.m); });
addEventListener('pointerdown', e => { if (!dd.hidden && !e.target.closest('#dd,[data-dd]')) dd.hidden = true; }, true);


// ---------- สไลด์บทที่ 2 ----------
const BOOK = { dir: 'kbook/k2-', n: 126, first: 12 }; let bookPg = 12, zoom = 1;
function openBook(p, name) { bookPg = Math.max(BOOK.first, p || BOOK.first); zoom = 1; const b = $('#book'); b.hidden = false; b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); $('#bfor').textContent = name ? 'อธิบาย ' + name : ''; showPage(); }
function showPage() { const img = $('#bimg'); img.src = `${BOOK.dir}${String(bookPg).padStart(3, '0')}.jpg`; img.style.width = zoom * 100 + '%'; $('#bnum').textContent = `หน้า ${bookPg} / ${BOOK.n}`; $('#bscroll').scrollTop = 0; }
$('#bprev').onclick = () => { if (bookPg > BOOK.first) { bookPg--; showPage(); } };
$('#bnext').onclick = () => { if (bookPg < BOOK.n) { bookPg++; showPage(); } };
$('#bzin').onclick = () => { zoom = Math.min(3, zoom + .5); showPage(); }; $('#bzout').onclick = () => { zoom = Math.max(1, zoom - .5); showPage(); };
$('#bclose').onclick = () => { const b = $('#book'); b.classList.remove('in'); b.classList.add('out'); setTimeout(() => { b.hidden = true; b.classList.remove('out'); }, 200); };
addEventListener('keydown', e => { if ($('#book').hidden) return; if (e.key === 'ArrowRight') $('#bnext').click(); if (e.key === 'ArrowLeft') $('#bprev').click(); if (e.key === 'Escape') $('#bclose').click(); });

// ---------- แผงล่าง (มือถือ) ----------
const panel = $('#panel'), LV = [.34, .58, .9]; let lv = 0, dr = null;
function setLv(i) { lv = i; panel.style.height = innerWidth < 760 ? LV[i] * 100 + 'dvh' : ''; relayout(260); }
$('#grab').addEventListener('pointerdown', e => { if (innerWidth >= 760) return; dr = { y: e.clientY, h: panel.getBoundingClientRect().height }; panel.classList.add('drag'); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) { } });
$('#grab').addEventListener('pointermove', e => { if (dr) panel.style.height = Math.max(innerHeight * .15, Math.min(innerHeight * .92, dr.h + dr.y - e.clientY)) + 'px'; });
$('#grab').addEventListener('pointerup', e => { if (!dr) return; panel.classList.remove('drag'); const f = panel.getBoundingClientRect().height / innerHeight; if (Math.abs(e.clientY - dr.y) < 6) setLv((lv + 1) % 3); else { let b = 0; LV.forEach((v, i) => { if (Math.abs(v - f) < Math.abs(LV[b] - f)) b = i; }); setLv(b); } dr = null; });
document.addEventListener('touchmove', e => { if (!e.target.closest('.scroll')) e.preventDefault(); }, { passive: false });
['gesturestart', 'gesturechange', 'gestureend', 'dblclick'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));

// ---------- รูปประกอบ: ซูมด้วยสองนิ้ว / ลาก / แตะสองครั้ง ----------
const ivVp = $('#ivVp'), ivImg = $('#ivImg');
const iv = { list: null, i: 0, s: 1, x: 0, y: 0, fit: 1, w: 0, h: 0, ptr: new Map(), g: null, down: null, tap: 0, raf: 0, hint: 0 };
function syncImg() {
  const L = IMGS[cur.mv.id] || [];
  if (iv.list !== L) {
    iv.list = L; iv.i = 0;
    $('#ivTh').innerHTML = L.map((x, k) => `<button data-k="${k}" aria-label="${esc(x.cap)}"><img src="${x.th}" alt="" loading="lazy"></button>`).join('');
    $('#ivTh').classList.toggle('one', L.length < 2); if (L.length) ivShow();
  } else ivLayout();
  $('#ivHint').classList.remove('off'); clearTimeout(iv.hint); iv.hint = setTimeout(() => $('#ivHint').classList.add('off'), 3500);
}
function ivShow() {
  const it = iv.list[iv.i];
  $$('#ivTh button').forEach((b, k) => b.classList.toggle('on', k === iv.i));
  $('#ivNo').textContent = `${iv.i + 1} / ${iv.list.length}`;
  const done = () => { iv.w = ivImg.naturalWidth; iv.h = ivImg.naturalHeight; ivImg.style.width = iv.w + 'px'; ivImg.style.height = iv.h + 'px'; ivLayout(true); ivImg.classList.add('ok'); $('#ivSpin').hidden = true; };
  if (ivImg.getAttribute('src') === it.src && ivImg.complete && ivImg.naturalWidth) return done();
  ivImg.classList.remove('ok'); $('#ivSpin').hidden = false; $('#ivSpin').textContent = 'กำลังโหลดรูป…'; iv.w = 0;
  ivImg.onload = done; ivImg.onerror = () => { $('#ivSpin').textContent = 'โหลดรูปไม่สำเร็จ'; };
  ivImg.src = it.src; ivImg.alt = it.cap;
}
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
const ivZoomAt = (px, py, ns) => { const k = ns / iv.s; return { s: ns, x: px - (px - iv.x) * k, y: py - (py - iv.y) * k }; };   // px,py = จุดในกรอบภาพ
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
    iv.tap = now;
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
const ivStep = f => { if (!iv.w) return; const a = ivArea(), z = ivZoomAt(a.w / 2, a.ah / 2, Math.min(ivMax(), Math.max(iv.fit, iv.s * f))); ivTo(ivClamp(z.s, z.x, z.y)); };
$('#ivIn').onclick = () => ivStep(1.6); $('#ivOut').onclick = () => ivStep(1 / 1.6); $('#ivFit').onclick = () => iv.w && ivTo(ivClamp(iv.fit, 0, 0));

$('#ivTh').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || +b.dataset.k === iv.i) return; iv.i = +b.dataset.k; ivShow(); });
addEventListener('keydown', e => {
  if (!$('#book').hidden || e.target.closest('input')) return;
  if (e.key === '+' || e.key === '=') ivStep(1.6); if (e.key === '-') ivStep(1 / 1.6); if (e.key === '0') $('#ivFit').click();
  if (e.key === 'ArrowRight') ivGo(1); if (e.key === 'ArrowLeft') ivGo(-1);
});
let roT = 0; new ResizeObserver(() => { clearTimeout(roT); roT = setTimeout(() => cur && ivLayout(), 60); }).observe(stage);

// ---------- เริ่ม ----------
buildNav();
const [k0, a0, b0] = location.hash.replace(/^#/, '').split('/');
open(k0 === 'm' && MV(a0) ? a0 : 'skin', k0 === 'm' && b0 ? b0 : null, { nohist: true });
window.__skin = { open, st, get cur() { return cur; }, iv, setBg, get bgDark() { return bgDark; } };
// ปิดหน้าโหลดเมื่อแสดงหน้าแรกแล้ว
if (window.HN_SPLASH) { window.HN_SPLASH.step(85); requestAnimationFrame(() => requestAnimationFrame(() => window.HN_SPLASH.ready())); }
