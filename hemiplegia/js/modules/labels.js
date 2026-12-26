// Anatomical labels: HTML text with a hand-drawn SVG leader pinned to a point on the 3D model.
// Reads (all optional): shared.textBox, shared.open, shared.strokeBoxes (toy pipes, from vessels.js), shared.mediaBoxes (px boxes per beat id, from media.js).
import { at } from '../context.js';

// `sub` is the short Thai gloss. open: only shown once the brain is open. hint: the small body-map words.
const DEFS = [
  { id: 'mca', text: 'Middle cerebral artery', sub: 'หลอดเลือดที่เลี้ยงสมองด้านข้าง', color: 'vessel', beats: ['cause-stroke-types', 'treatment-medication'] },
  { id: 'motor', text: 'Primary motor area', color: 'motor', beats: ['cause-internal-capsule', 'cause-motor-cortex'] },
  { id: 'sensory', text: 'Primary somatosensory area', wide: true, color: 'sensory', beats: ['cause-internal-capsule', 'cause-motor-cortex'] },
  { id: 'leg', text: 'ขา', hint: true, beats: ['cause-motor-cortex'] },
  { id: 'arm', text: 'แขน', hint: true, beats: ['cause-motor-cortex'] },
  { id: 'face', text: 'หน้า', hint: true, beats: ['cause-motor-cortex'] },
  { id: 'capsule', text: 'Internal capsule', sub: 'Posterior limb ซีกซ้าย', open: true, beats: ['cause-internal-capsule'] },
  { id: 'caudate', text: 'Caudate', open: true, beats: ['cause-basal-ganglia'] },
  { id: 'putamen', text: 'Putamen', open: true, beats: ['cause-basal-ganglia'] },
  { id: 'pallidum', text: 'Globus pallidus', open: true, beats: ['cause-basal-ganglia'] },
  { id: 'thalamus', text: 'Thalamus', open: true, wide: true, beats: ['cause-internal-capsule', 'cause-basal-ganglia'] },
  { id: 'ganglia', text: 'Basal ganglia', open: true, want: -1, wide: true, beats: ['cause-internal-capsule'] },
  { id: 'tract', text: 'Corticospinal tract', open: true, beats: ['cause-corticospinal'] },
  { id: 'midbrain', text: 'Midbrain', beats: ['cause-brainstem'] },
  { id: 'pons', text: 'Pons', beats: ['cause-brainstem'] },
  { id: 'medulla', text: 'Medulla', beats: ['cause-internal-capsule', 'cause-brainstem', 'cause-decussation'] },
  { id: 'cnsbrain', text: 'Brain', sub: 'สมอง', beats: ['cause-cns'] },
  { id: 'cnscord', text: 'Spinal cord', sub: 'ไขสันหลัง', beats: ['cause-cns'] },
  { id: 'decussation', text: 'Pyramidal decussation', sub: 'จุดไขว้', beats: ['cause-decussation'] },
  { id: 'cord', text: 'Cervical spinal cord', sub: 'ไขสันหลังส่วนคอ', beats: ['cause-spinal'] },
];

export function create(ctx) {
  if (!ctx.brain) return null;
  const { THREE, shared } = ctx, { nodes, root } = ctx.brain;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const layer = ctx.layer('labels');
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true'); layer.append(svg);

  // ---- anchors: chosen once on the assembled model, stored in node space so they follow any pose ----
  root.updateWorldMatrix(true, true);
  const toRoot = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), tmp = V();
  function verts(name) {                                    // vertices in model space (1 unit = 100 mm, +X = patient's left)
    const n = nodes[name], p = n?.geometry?.attributes.position; if (!p) return null;
    M.multiplyMatrices(toRoot, n.matrixWorld);
    return { n, list: Array.from({ length: p.count }, (_, i) => V(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(M)) };
  }
  const pin = (n, p) => ({ n, p: n.worldToLocal(p.clone().applyMatrix4(root.matrixWorld)) });
  const mean = (l) => l.reduce((s, p) => s.add(p), V()).divideScalar(l.length || 1);
  const pick = (name, filter, score) => {                   // the vertex with the best score
    const v = verts(name); if (!v) return null;
    const l = filter ? v.list.filter(filter) : v.list; if (!l.length) return null;
    return pin(v.n, l.reduce((a, b) => (score(b) > score(a) ? b : a)));
  };
  const centre = (name, filter) => {
    const v = verts(name); if (!v) return null;
    const l = filter ? v.list.filter(filter) : v.list; return pin(v.n, mean(l.length ? l : v.list));
  };
  // a point on the crown of a gyrus; s = 0 at the lateral (face) end, 1 at the medial (leg) end
  const crown = (name, s) => {
    const v = verts(name); if (!v) return null;
    const c = V(0.05, -0.05, 0), ang = (p) => Math.atan2(p.y - c.y, p.x - c.x), out = v.list.filter((p) => p.x > 0.05);
    let lo = 9, hi = -9; for (const p of out) { const a = ang(p); lo = Math.min(lo, a); hi = Math.max(hi, a); }
    const want = lo + (hi - lo) * s, band = out.filter((p) => Math.abs(ang(p) - want) < 0.08), rad = (p) => Math.hypot(p.x - c.x, p.y - c.y);
    return band.length ? pin(v.n, band.reduce((a, b) => (rad(b) > rad(a) ? b : a))) : null;
  };
  const marks = ctx.tractData?.tracts?.left?.landmarks || [];
  const mark = (re) => { const m = marks.find((l) => re.test(l.name)); return m && pin(nodes.core || root, V(...m.position)); };
  const anchors = {
    mca: pick('artery_mca_stem_L', null, (p) => p.x) || centre('artery_mca_cortical_L'),
    motor: crown('precentral_L', 0.34), sensory: crown('postcentral_L', 0.78),
    leg: crown('precentral_L', 0.95), arm: crown('precentral_L', 0.55), face: crown('precentral_L', 0.14),
    capsule: mark(/^posterior limb of internal capsule$/) || centre('internal_capsule_L'),
    caudate: centre('caudate_L', (p) => p.z > 0.02 && p.y > -0.08), putamen: centre('putamen_L'),
    pallidum: centre('globus_pallidus_L'), thalamus: centre('thalamus_L'),
    medulla: pick('medulla', (p) => p.y > -0.78 && p.y < -0.7, (p) => p.x) || centre('medulla'),
    decussation: mark(/pyramidal decussation/) || pin(nodes.core || root, V(0.012, -0.866, -0.115)),
    ganglia: centre('putamen_L'), tract: mark(/cerebral peduncle|midbrain/) || centre('midbrain'), midbrain: pick('midbrain', null, (p) => p.x), pons: pick('pons', null, (p) => p.x),
    cnsbrain: crown('postcentral_L', 0.6), cnscord: centre('spinal_cord_cervical'),
    cord: centre('spinal_cord_cervical') || mark(/^contralateral cord/),
  };

  // A sparse cloud of surface points tells the solver where the subject is on screen.
  const cloud = [];
  for (const [name, n] of Object.entries(nodes)) {
    if (!/^(cortex|cerebellum|medulla|pons|midbrain|spinal|thalamus|putamen)/.test(name) || !n.isMesh) continue;
    const p = n.geometry.attributes.position, count = /cortex/.test(name) ? 90 : 20;
    for (let i = 0; i < count; i++) { const j = Math.floor((i * 0.6180339 % 1) * p.count); cloud.push({ n, p: V(p.getX(j), p.getY(j), p.getZ(j)) }); }
  }

  const items = DEFS.filter((d) => anchors[d.id]).map((d, n) => {
    const el = document.createElement('div');
    el.className = `lb${d.hint ? ' lb-hint' : ''}`; el.lang = d.hint ? 'th' : 'en';
    el.innerHTML = `<span class="lb-t"></span>${d.sub ? '<span class="lb-s" lang="th"></span>' : ''}`;
    el.firstChild.textContent = d.text; if (d.sub) el.lastChild.textContent = d.sub;
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = '<path class="lb-halo" pathLength="1"/><path class="lb-line" pathLength="1"/><circle class="lb-dot"/>';
    if (d.color) for (const e of [el, g]) { e.style.setProperty('--c', `var(--${d.color})`); e.classList.add('lb-c'); }
    svg.append(g); layer.append(el);
    return { ...d, n, el, g, paths: g.querySelectorAll('path'), dot: g.lastChild, idx: d.beats.map(at), a: anchors[d.id],
      s: { x: 0, y: 0 }, last: null, w: 0, h: 0, mid: 0, tx: 0, ty: 0, dx: 0, dy: 0, side: 1, on: false, placed: false };
  });
  let set = '', view = ctx.view, still = 0, sig = '';
  const measure = () => {
    for (const l of items) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; l.mid = l.el.firstChild.offsetHeight / 2; l.placed = false; }
    ctx.invalidate();
  };
  measure(); document.fonts.ready.then(measure);

  function project(a, out) {
    a.n.localToWorld(tmp.copy(a.p)); tmp.project(ctx.camera);
    out.x = (tmp.x + 1) / 2 * view.w; out.y = (1 - tmp.y) / 2 * view.h; out.front = tmp.z < 1; return out;
  }
  const shown = (n) => { for (let o = n; o; o = o.parent) if (!o.visible) return false; return true; };

  // ---- placement ----
  const boxAt = (l, x, y, side) => ({ x: side > 0 ? x : x - l.w, y: y - l.mid, w: l.w, h: l.h });
  const over = (a, b, pad) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + pad) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + pad);
  const cross = (p, q, r, s) => {
    const o = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    return o(p, q, r) * o(p, q, s) < 0 && o(r, s, p) * o(r, s, q) < 0;
  };
  const hits = (p, q, b, pad = 5) => {
    for (let i = 0; i <= 12; i++) {
      const x = p.x + (q.x - p.x) * i / 12, y = p.y + (q.y - p.y) * i / 12;
      if (x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.h + pad) return true;
    }
    return false;
  };
  function walls(id) {
    const { w, h, portrait } = view, t = shared.textBox;
    const text = t?.w > 1 ? t : portrait ? { x: 0, y: h * 0.6, w, h: h * 0.4 } : { x: 0, y: h * 0.2, w: w * 0.42, h: h * 0.6 };
    // chrome's left/right compass sits near the bottom of the stage
    const lr = document.querySelector('.ch-lr')?.getBoundingClientRect();
    return [text, ...(shared.mediaBoxes?.[id] || []), ...(shared.strokeBoxes || []), ...(lr?.width ? [{ x: lr.x, y: lr.y, w: lr.width, h: lr.height }] : [])];
  }
  function solve(list, id) {
    const blocks = walls(id), { w, h } = view, m = Math.max(16, w * 0.025), u = Math.min(w, h) / 100;
    const top = Math.max(56, h * 0.08), bottom = h - (view.portrait ? 28 : Math.max(64, h * 0.1));
    const pts = []; for (const c of cloud) if (shown(c.n)) { const o = project(c, {}); if (o.x > 0 && o.x < w && o.y > 0 && o.y < h) pts.push(o); }
    const cands = new Map();
    for (const l of list) {
      const c = []; l.pick = null;
      for (const r of l.hint ? [6, 9, 12, 17, 23, 30, 40] : [10, 13, 18, 24, 32, 42, 54]) for (let i = 0; i < 20; i++) {
        const th = (i + 0.5) / 20 * Math.PI * 2, x = l.s.x + Math.cos(th) * r * u * 1.15, y = l.s.y + Math.sin(th) * r * u, side = Math.cos(th) >= 0 ? 1 : -1;
        const b = boxAt(l, x, y, side), end = { x: x - side * 8, y };
        if (b.x < m || b.x + b.w > w - m || b.y < top || b.y + b.h > bottom) continue;
        let cost = (l.want && l.want !== side ? 900 : 0) + r * 0.9 + Math.abs(Math.sin(th)) * 7;
        for (const k of blocks) { if (over(b, k, 14)) cost += 4000; if (hits(l.s, end, k)) cost += 300; }
        let n = 0; for (const p of pts) if (p.x > b.x - 10 && p.x < b.x + b.w + 10 && p.y > b.y - 6 && p.y < b.y + b.h + 6) n++;
        cost += Math.min(n, 8) * 11;
        for (const o of list) if (o !== l && over(b, { x: o.s.x - 9, y: o.s.y - 9, w: 18, h: 18 }, 4)) cost += 200;
        for (const o of list) if (o !== l && hits(l.s, end, { x: o.s.x - 6, y: o.s.y - 6, w: 12, h: 12 }, 8)) cost += 120;
        c.push({ x, y, side, b, end, cost });
      }
      cands.set(l, c.sort((a, b) => a.cost - b.cost).slice(0, 90));
    }
    for (let pass = 0; pass < 4; pass++) for (const l of list) {
      let best = null, bc = Infinity;
      for (const c of cands.get(l)) {
        let cost = c.cost;
        for (const o of list) if (o !== l && o.pick) {
          const q = o.pick;
          if (over(c.b, q.b, 12)) cost += 5000;
          if (cross(l.s, c.end, o.s, q.end)) cost += 400;
          if (hits(l.s, c.end, q.b) || hits(o.s, q.end, c.b)) cost += 400;
          if (c.side === q.side) cost += Math.min(6, Math.abs(c.x - q.x) / u * 0.35);     // prefer tidy columns
        }
        if (cost < bc) { bc = cost; best = c; }
      }
      l.pick = best; l.bad = bc >= 4000;                    // no clean place: better no label than one on top of the text
    }
    for (const l of list) {
      l.placed = true; if (!l.pick) continue;
      l.tx = l.pick.x - l.s.x; l.ty = l.pick.y - l.s.y; l.side = l.pick.side;
      if (!l.on) { l.dx = l.tx; l.dy = l.ty; }
    }
  }

  function draw(l) {                                        // a slightly bowed pen stroke that stops short of the dot
    const x = l.s.x + l.dx, y = l.s.y + l.dy, d = l.side, b = boxAt(l, x, y, d), r = view.w < 600 ? 5 : 7;
    l.el.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px)`; l.el.dataset.side = d;
    const ex = x - d * 9, dx = ex - l.s.x, dy = y - l.s.y, len = Math.hypot(dx, dy) || 1, bow = (l.n % 2 ? 1 : -1) * Math.min(9, len * 0.08);
    const nx = -dy / len, ny = dx / len, sx = l.s.x + dx / len * r, sy = l.s.y + dy / len * r, p = (k, o) => `${(sx + (ex - sx) * k + nx * o).toFixed(1)} ${(sy + (y - sy) * k + ny * o).toFixed(1)}`;
    const path = `M${p(0, 0)}C${p(0.3, bow)} ${p(0.62, bow * 1.15)} ${p(1, 0)}`;
    l.paths.forEach((e) => e.setAttribute('d', path));
    l.dot.setAttribute('cx', l.s.x.toFixed(1)); l.dot.setAttribute('cy', l.s.y.toFixed(1)); l.dot.setAttribute('r', r - 1);
  }
  const show = (l, on) => { if (l.on === on) return; l.on = on; l.el.classList.toggle('on', on); l.g.classList.toggle('on', on); };

  return {
    update(f) {
      const want = items.filter((l) => l.idx.some((i) => Math.abs(f.k - i) < 0.12) && !(l.open && shared.open < 0.9));
      for (const l of items) if (!want.includes(l)) { show(l, false); l.last = null; }
      if (!want.length) { set = ''; return false; }
      const id = f.index + want.map((l) => l.id).join(); let busy = false;
      ctx.camera.updateMatrixWorld(); root.updateWorldMatrix(true, true);
      if (id !== set) { set = id; still = 0; want.forEach((l) => { l.placed = false; }); }

      let speed = 0, change = 0; const lim = Math.min(view.w, view.h);
      for (const l of want) {
        project(l.a, l.s);
        speed = l.last ? Math.max(speed, Math.hypot(l.s.x - l.last.x, l.s.y - l.last.y) / Math.max(f.dt, 0.016)) : Infinity;
        l.last = { x: l.s.x, y: l.s.y };
        if (l.at0) change = Math.max(change, Math.hypot(l.s.x - l.at0.x, l.s.y - l.at0.y));
      }
      still = speed < lim * (want[0].on ? 0.5 : 0.12) ? still + 1 : 0;
      if (still < 2) { want.forEach((l) => { show(l, false); l.placed = false; }); return true; }

      const now = walls(f.beat.id).map((t) => `${t.x | 0},${t.y | 0},${t.w | 0},${t.h | 0}`).join(';');
      if (want.some((l) => !l.placed) || change > lim * 0.06 || now !== sig) {
        sig = now; solve(want, f.beat.id); want.forEach((l) => { l.at0 = { x: l.s.x, y: l.s.y }; });
      }
      const m = 6, ease = f.reduced ? 1 : 1 - Math.exp(-f.dt * 7);
      for (const l of want) {
        const inside = l.s.front && l.s.x > m && l.s.x < view.w - m && l.s.y > m && l.s.y < view.h - m;
        l.dx += (l.tx - l.dx) * ease; l.dy += (l.ty - l.dy) * ease;
        if (Math.hypot(l.tx - l.dx, l.ty - l.dy) > 0.3) busy = true; else { l.dx = l.tx; l.dy = l.ty; }
        draw(l); show(l, inside && !l.bad && !(l.wide && view.w < 600));
      }
      return busy;
    },
    resize(v) { view = v; svg.setAttribute('viewBox', `0 0 ${v.w} ${v.h}`); svg.style.width = `${v.w}px`; svg.style.height = `${v.h}px`; measure(); },
  };
}
