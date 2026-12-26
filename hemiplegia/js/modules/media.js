// Real medical pictures, shown like prints taped into the picture book. Tap one to enlarge it.
// Data: img/images.json { file, w, h, beats, caption, detail, alt, author, by (short), licence, licenceUrl, source }. The pictures are never altered.
// Publishes shared.mediaBoxes { beatId: [px box] } so labels keep clear.
import { at } from '../context.js';

const UI = { open: 'ขยายภาพ', close: 'ปิดภาพ', by: 'ภาพ', src: 'ที่มา' };
const TILT = [-2.6, 2.2, -1.6, 2.8];

export function create(ctx) {
  const pics = (Array.isArray(ctx.images) ? ctx.images : []).filter((m) => m.file && m.beats?.length);
  if (!pics.length) return null;
  const { shared } = ctx, boxes = shared.mediaBoxes = {}, layer = ctx.layer('media');
  const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };

  // ---- one group of prints per beat ----
  const groups = [];
  for (const id of [...new Set(pics.flatMap((m) => m.beats))]) {
    const g = { id, i: at(id), el: el('div', `md md-at-${id}`), on: false, placed: '', wait: 0, list: pics.filter((m) => m.beats.includes(id)) };
    g.list.forEach((m, n) => {
      const b = el('button', 'md-print'); b.type = 'button'; b.setAttribute('aria-label', `${UI.open}: ${m.alt}`);
      b.style.setProperty('--tilt', `${TILT[(g.i + n) % TILT.length]}deg`); b.style.setProperty('--n', n); b.style.setProperty('--ar', m.w / m.h);
      const img = el('img', 'md-img'); img.alt = ''; img.width = m.w; img.height = m.h; img.decoding = 'async'; img.dataset.src = `img/${m.file}`;
      b.append(el('i', 'md-tape'), img, el('span', 'md-cap', m.caption), el('span', 'md-by', `${UI.by}: ${m.by || m.author} / ${m.licence}`));
      b.onclick = () => open(m, b); g.el.append(b);
    });
    layer.append(g.el); groups.push(g);
  }
  const loadImages = (g) => g.el.querySelectorAll('img[data-src]').forEach((i) => { i.src = i.dataset.src; delete i.dataset.src; });

  // ---- lightbox: a native modal dialog, so focus is trapped and Escape works; no key reaches the slides ----
  const dlg = el('dialog', 'md-box'), fig = el('figure', 'md-fig'), big = el('img', 'md-big'), cap = el('figcaption', 'md-info');
  const shut = el('button', 'md-shut'); shut.type = 'button'; shut.setAttribute('aria-label', UI.close);
  shut.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5C10 10 14 14 19 18.5M18.5 5C14 10 10 14 5.5 19"/></svg>';
  fig.append(big, cap); dlg.append(fig, shut); document.body.append(dlg);
  let from = null;
  function open(m, b) {
    from = b; big.src = `img/${m.file}`; big.alt = m.alt; big.width = m.w; big.height = m.h; big.style.setProperty('--ar', m.w / m.h);
    cap.replaceChildren(el('p', 'md-h', m.caption), el('p', 'md-d', m.detail || ''));
    const c = el('p', 'md-c', `${UI.by}: ${m.author} / `), l = el('a', '', m.licence), s = el('a', '', UI.src);
    l.href = m.licenceUrl; s.href = m.source; for (const a of [l, s]) { a.target = '_blank'; a.rel = 'noopener'; }
    c.append(l, ' / ', s); cap.append(c); dlg.setAttribute('aria-label', m.alt); dlg.showModal();
  }
  const close = () => dlg.open && dlg.close();
  shut.onclick = close;
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target === fig) close(); });
  dlg.addEventListener('close', () => from?.focus({ preventScroll: true }));
  addEventListener('keydown', (e) => {                      // capture: runs before the slide keys
    if (!dlg.open) return;
    e.stopImmediatePropagation();
    if (/^(Arrow|Page|Home|End)/.test(e.key) || (e.key === ' ' && !e.target.closest?.('button,a'))) { e.preventDefault(); close(); }
  }, true);
  for (const t of ['wheel', 'touchmove']) dlg.addEventListener(t, (e) => { if (!(e.touches?.length > 1)) e.preventDefault(); e.stopPropagation(); }, { passive: false });

  // ---- placement: the emptiest spot next to the subject, measured on a coarse grid of what is on screen ----
  let view = ctx.view; const v3 = ctx.THREE && new ctx.THREE.Vector3(), COL = 48, ROW = 30;
  function occupied() {
    const g = new Uint8Array(COL * ROW); if (!ctx.renderer) return g;
    ctx.camera.updateMatrixWorld(); ctx.scene.updateMatrixWorld();
    ctx.scene.traverseVisible((o) => {
      if (!o.isMesh || /__ink|word/i.test(o.name) || o.isInstancedMesh || o.material?.opacity < 0.15) return;
      const p = o.geometry.attributes.position; if (!p) return;
      const n = Math.min(p.count, 260);
      for (let i = 0; i < n; i++) {
        o.getVertexPosition(Math.floor(i / n * p.count), v3); v3.applyMatrix4(o.matrixWorld).project(ctx.camera);
        if (v3.z > 1) continue; const x = Math.floor((v3.x + 1) / 2 * COL), y = Math.floor((1 - v3.y) / 2 * ROW);
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (x + a >= 0 && x + a < COL && y + b >= 0 && y + b < ROW) g[(y + b) * COL + x + a] = 1;
      }
    });
    return g;
  }
  const hit = (a, b, p = 0) => a.x < b.x + b.w + p && b.x < a.x + a.w + p && a.y < b.y + b.h + p && b.y < a.y + a.h + p;
  function place(g) {
    const { w, h, portrait } = view, grid = occupied(), t = shared.textBox;
    const text = t?.w > 1 ? t : portrait ? { x: 0, y: h * 0.6, w, h: h * 0.4 } : { x: 0, y: h * 0.2, w: w * 0.42, h: h * 0.6 };
    const walls = [text, ...(shared.strokeBoxes || [])];
    for (const e of document.querySelectorAll('.ch-lr,.ch-btn,.ch-full,.ch-menu,.ch-bar')) { const r = e.getBoundingClientRect(); if (r.width && r.width < w * 0.95) walls.push({ x: r.x, y: r.y, w: r.width, h: r.height }); }
    const m = w < 600 ? 12 : Math.max(20, w * 0.022), top = w < 600 ? 60 : Math.max(24, h * 0.04), bottom = h - (portrait ? 16 : Math.max(70, h * 0.11));
    const toys = [...document.querySelectorAll('.layer-info [data-id^="o"]')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 4).map((r) => ({ x: r.x, y: r.y, w: r.width, h: r.height }));
    let best = null;
    for (const dir of g.list.length > 1 ? ['column', 'row'] : ['row']) for (const size of [1, 0.84, 0.7]) {
      g.el.style.setProperty('--size', size); g.el.style.flexDirection = dir;
      const bw = g.el.offsetWidth, bh = g.el.offsetHeight;
      for (let i = 0; i <= 16; i++) for (let j = 0; j <= 12; j++) {
        const b = { x: m + (w - 2 * m - bw) * i / 16, y: top + (bottom - top - bh) * j / 12, w: bw, h: bh };
        if (b.x < 0 || b.y < 0) continue;
        let n = 0, c = 0;
        for (let y = Math.floor(b.y / h * ROW); y <= (b.y + bh) / h * ROW && y < ROW; y++) for (let x = Math.floor(b.x / w * COL); x <= (b.x + bw) / w * COL && x < COL; x++) { c++; n += grid[y * COL + x]; }
        let cost = n / c * 100 + (1 - size) * 30 - i / 16 * 4;               // prefer full size, then the right side
        for (const k of walls) if (hit(b, k, 10)) cost += 500;
        for (const k of toys) if (hit(b, k, 2)) cost += 60;
        if (!best || cost < best.cost) best = { ...b, cost, size, dir };
      }
    }
    g.el.style.setProperty('--size', best.size); g.el.style.flexDirection = best.dir;
    g.el.style.transform = `translate(${best.x.toFixed(0)}px,${best.y.toFixed(0)}px)`;
    g.bad = best.cost > 400; boxes[g.id] = g.bad ? [] : [{ x: best.x, y: best.y, w: best.w, h: best.h }];
  }

  let cam = '', still = 0;
  const pose = () => { const e = ctx.camera.matrixWorld.elements, p = ctx.camera.projectionMatrix.elements; return [e[12], e[13], e[14], e[8], e[9], e[10], p[8], p[9], p[0]].map((x) => x.toFixed(3)).join(); };
  return {
    update(f) {
      let busy = false; const now = pose(); still = now === cam ? still + 1 : 0; cam = now;
      for (const g of groups) {
        const d = Math.abs(f.k - g.i); if (d < 1.5) loadImages(g);
        const want = d < 0.1;
        if (want && !g.placed) {                              // wait until the camera has settled (or 1.6 s at most)
          g.wait += f.dt; if (still < 2 && g.wait < 1.6) busy = true; else { place(g); g.placed = 'y'; ctx.invalidate(); }
        }
        if (d > 0.5) { g.placed = ''; g.wait = 0; }
        const on = want && !!g.placed && !g.bad;
        if (on !== g.on) { g.on = on; g.el.classList.toggle('on', on); }
      }
      return busy;
    },
    resize(v) { view = v; for (const g of groups) { g.placed = ''; g.wait = 0; } ctx.invalidate(); },
  };
}
