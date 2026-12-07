// PayapA+ · ตัวดูรูปประกอบ (หน้ากระดูก/กล้ามเนื้อ): เต็มจอ, ซูมด้วยสองนิ้ว, ลากเลื่อน, แตะสองครั้งขยาย, ปัดซ้าย/ขวาเปลี่ยนรูป
// รายการรูป: BIMGS ใน img_data.js — { src, th, cap, from, pg? (เปิดหน้าสไลด์/สมุด), by/lic/url (รูปจาก Wikimedia Commons) }
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

let G = null, vp, img, onPage = null;
const iv = { list: [], i: 0, s: 1, x: 0, y: 0, fit: 1, w: 0, h: 0, ptr: new Map(), g: null, down: null, tap: 0, raf: 0 };

export function galleryStrip(list, title) {   // แถบรูปย่อในแผงข้อมูล
  if (!list || !list.length) return '';
  return `<section class="gsec"><h4>รูปประกอบ <small>${list.length} รูป · แตะเพื่อดูเต็มจอและซูม</small></h4><div class="gstrip">${list.map((x, k) => `<button class="press" data-gi="${k}" aria-label="${esc(x.cap || title)}"><img src="${x.th}" alt="" loading="lazy">${x.url ? '<i>Commons</i>' : ''}</button>`).join('')}</div></section>`;
}

export function initGallery(openPage) {
  onPage = openPage;
  G = $('#gal'); vp = $('#gVp'); img = $('#gImg');
  vp.addEventListener('pointerdown', down); vp.addEventListener('pointermove', move); vp.addEventListener('pointerup', end); vp.addEventListener('pointercancel', end);
  vp.addEventListener('wheel', e => { if (!iv.w) return; e.preventDefault(); const a = area(), ns = Math.min(max(), Math.max(iv.fit, iv.s * Math.exp(-e.deltaY * .0016))); const z = zoomAt(e.clientX - a.l, e.clientY - a.t, ns); Object.assign(iv, clamp(z.s, z.x, z.y)); apply(); }, { passive: false });
  $('#gClose').onclick = close; $('#gPrev').onclick = () => go(-1); $('#gNext').onclick = () => go(1);
  $('#gIn').onclick = () => step(1.6); $('#gOut').onclick = () => step(1 / 1.6); $('#gFit').onclick = () => iv.w && to(clamp(iv.fit, 0, 0));
  $('#gCap').addEventListener('click', e => { const b = e.target.closest('[data-pg]'); if (b && onPage) onPage(b.dataset.pg); });
  $('#gTh').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { iv.i = +b.dataset.k; show(); } });
  addEventListener('keydown', e => { if (G.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); if (e.key === '+' || e.key === '=') step(1.6); if (e.key === '-') step(1 / 1.6); });
  addEventListener('resize', () => { if (!G.hidden) layout(); });
}

export function openGallery(list, i = 0, title = '') {
  if (!list || !list.length) return;
  iv.list = list; iv.i = Math.max(0, Math.min(list.length - 1, i));
  $('#gTitle').textContent = title;
  $('#gTh').innerHTML = list.map((x, k) => `<button data-k="${k}"><img src="${x.th}" alt="" loading="lazy"></button>`).join('');
  G.hidden = false; G.style.display = 'flex'; G.classList.remove('in'); void G.offsetWidth; G.classList.add('in');
  $('#gHint').classList.remove('off'); setTimeout(() => $('#gHint').classList.add('off'), 3200);
  show();
}
export const galleryOpen = () => G && !G.hidden;
function close() { G.classList.remove('in'); G.hidden = true; G.style.display = 'none'; img.removeAttribute('src'); iv.w = 0; }
function go(d) { if (iv.list.length < 2) return; iv.i = (iv.i + d + iv.list.length) % iv.list.length; show(); }

function show() {
  const it = iv.list[iv.i];
  $('#gNo').textContent = `${iv.i + 1} / ${iv.list.length}`;
  $$('#gTh button').forEach((b, k) => b.classList.toggle('on', k === iv.i));
  $('#gTh button.on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('#gCap').innerHTML = `${it.cap ? `<b>${esc(it.cap)}</b>` : ''}<small>${it.url ? `${esc(it.by)} · <a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.lic)}</a> · Wikimedia Commons` : esc(it.from)}${it.pg ? ` · <button data-pg="${esc(it.pg)}">เปิดหน้านี้</button>` : ''}</small>`;
  const done = () => { iv.w = img.naturalWidth; iv.h = img.naturalHeight; img.style.width = iv.w + 'px'; img.style.height = iv.h + 'px'; layout(true); img.classList.add('ok'); $('#gSpin').hidden = true; };
  if (img.getAttribute('src') === it.src && img.complete && img.naturalWidth) return done();
  img.classList.remove('ok'); $('#gSpin').hidden = false; $('#gSpin').textContent = 'กำลังโหลดรูป…'; iv.w = 0;
  img.onload = done; img.onerror = () => { $('#gSpin').textContent = 'โหลดรูปไม่สำเร็จ'; };
  img.src = it.src; img.alt = it.cap || '';
}
function area() { const r = vp.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; }
function layout(reset) {
  if (!iv.w) return; const a = area(), old = iv.fit; iv.fit = Math.min((a.w - 16) / iv.w, (a.h - 16) / iv.h);
  if (reset || iv.s <= old * 1.02) { iv.s = iv.fit; iv.x = (a.w - iv.w * iv.s) / 2; iv.y = (a.h - iv.h * iv.s) / 2; } else Object.assign(iv, clamp(iv.s, iv.x, iv.y));
  apply();
}
const max = () => Math.max(iv.fit * 6, 2.5);
function clamp(s, x, y) {
  const a = area(); s = Math.min(max(), Math.max(iv.fit, s)); const W = iv.w * s, H = iv.h * s, m = 30;
  x = W <= a.w ? (a.w - W) / 2 : Math.min(m, Math.max(a.w - W - m, x)); y = H <= a.h ? (a.h - H) / 2 : Math.min(m, Math.max(a.h - H - m, y));
  return { s, x, y };
}
function apply() { img.style.transform = `translate3d(${iv.x}px,${iv.y}px,0) scale(${iv.s})`; $('#gPct').textContent = Math.round(iv.s / iv.fit * 100) + '%'; }
function to(t, ms = 220) {
  cancelAnimationFrame(iv.raf); const f = { s: iv.s, x: iv.x, y: iv.y }, t0 = performance.now();
  const stp = now => { let k = Math.min(1, (now - t0) / ms); k = 1 - Math.pow(1 - k, 3); iv.s = f.s + (t.s - f.s) * k; iv.x = f.x + (t.x - f.x) * k; iv.y = f.y + (t.y - f.y) * k; apply(); if (k < 1) iv.raf = requestAnimationFrame(stp); };
  iv.raf = requestAnimationFrame(stp);
}
const zoomAt = (px, py, ns) => { const k = ns / iv.s; return { s: ns, x: px - (px - iv.x) * k, y: py - (py - iv.y) * k }; };
const step = f => { if (!iv.w) return; const a = area(), z = zoomAt(a.w / 2, a.h / 2, Math.min(max(), Math.max(iv.fit, iv.s * f))); to(clamp(z.s, z.x, z.y)); };
function gest() { const p = [...iv.ptr.values()], n = p.length; if (!n) return { n: 0 }; return { n, cx: p.reduce((a, q) => a + q.x, 0) / n, cy: p.reduce((a, q) => a + q.y, 0) / n, d: n > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0 }; }
function down(e) {
  if (!iv.w) return; try { vp.setPointerCapture(e.pointerId); } catch (er) { } cancelAnimationFrame(iv.raf);
  iv.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); iv.g = gest();
  iv.down = iv.ptr.size === 1 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; $('#gHint').classList.add('off');
}
function move(e) {
  if (!iv.ptr.has(e.pointerId)) return; iv.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const g = gest(), p = iv.g, a = area(); if (!p || p.n !== g.n) { iv.g = g; return; }
  if (g.n >= 2 && p.d > 0) { const ns = Math.min(max() * 1.4, Math.max(iv.fit * .6, iv.s * g.d / p.d)); Object.assign(iv, zoomAt(p.cx - a.l, p.cy - a.t, ns)); }
  iv.x += g.cx - p.cx; iv.y += g.cy - p.cy; iv.g = g; apply();
}
function end(e) {
  if (!iv.ptr.has(e.pointerId)) return; iv.ptr.delete(e.pointerId); iv.g = gest(); if (iv.ptr.size) return;
  const d = iv.down, now = performance.now(); iv.down = null;
  if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10 && now - d.t < 300) {
    if (now - iv.tap < 320) { iv.tap = 0; const a = area(); if (iv.s > iv.fit * 1.05) to(clamp(iv.fit, 0, 0)); else { const z = zoomAt(e.clientX - a.l, e.clientY - a.t, iv.fit * 2.5); to(clamp(z.s, z.x, z.y)); } return; }
    iv.tap = now;
  }
  if (d && iv.s <= iv.fit * 1.02 && Math.abs(e.clientX - d.x) > 60 && Math.abs(e.clientX - d.x) > 1.5 * Math.abs(e.clientY - d.y) && now - d.t < 600) { go(e.clientX < d.x ? 1 : -1); return; }
  let t = clamp(iv.s, iv.x, iv.y);
  if (iv.s > max()) { const a = area(), z = zoomAt(a.w / 2, a.h / 2, max()); t = clamp(z.s, z.x, z.y); }
  to(t);
}
export const __gal = iv;
