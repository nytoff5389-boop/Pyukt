// PayapA+ · หน้าผิวหนังและเนื้อเยื่อ (บทที่ 2) — โมเดล 3D + หมุดชี้ + แผงข้อมูล + สไลด์
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GROUPS, PARTS, MODELS } from './skin_data.js?v=1796573635';
import { buildModel } from './skin_models.js?v=1796573635';
import { IMGS } from './skin_imgs.js?v=1796573635';
import { ART } from './skin_art.js?v=1796573635';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
if (window.HN_SPLASH) window.HN_SPLASH.step(60);   // โหลด three.js และข้อมูลเสร็จแล้ว

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- ฉาก ----------
const stage = $('#stage'), cvs = $('#cvs');
const R = new THREE.WebGLRenderer({ canvas: cvs, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
// ฉากหลัง 2 โทน: สว่าง = เทาอ่อน (เห็นเส้นขน/โครงสร้างสีเข้ม) · มืด = ดำ — สลับด้วยปุ่ม “พื้นหลัง”
const BG = { light: { c: 0xd6d8db, line: 'rgba(28,28,32,.6)', needle: 0x8a8f98 }, dark: { c: 0x000000, line: 'rgba(255,255,255,.55)', needle: 0xdedede } };
let bgDark = document.documentElement.classList.contains('bg-dark'); const bgT = () => BG[bgDark ? 'dark' : 'light'];
const scene = new THREE.Scene(); scene.background = new THREE.Color(bgT().c);
const cam = new THREE.PerspectiveCamera(30, 1, .01, 200); scene.add(cam);
scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1a1a, .8));
const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(2, 3, 3); cam.add(key);
const fill = new THREE.DirectionalLight(0xffffff, .55); fill.position.set(-3, 0, 1); cam.add(fill);
const rim = new THREE.DirectionalLight(0x9fcbff, .6); rim.position.set(0, 2, -4); cam.add(rim);
const ctl = new OrbitControls(cam, cvs); ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
let dirty = true, moving = false, idleT = 0; const need = () => { dirty = true; };
ctl.addEventListener('change', () => { dirty = true; moving = true; clearTimeout(idleT); idleT = setTimeout(() => { moving = false; occDirty = true; dirty = true; }, 220); });

const st = { m: null, focus: null, labels: true, xray: true, anim: false, hist: [], v3d: false, proc: false };
const cache = {}; let cur = null;   // { mv, M, R: รัศมี }
const ghostMat = new THREE.MeshStandardMaterial({ color: 0xcfd4dc, transparent: true, opacity: .08, depthWrite: false, side: THREE.DoubleSide });
const MV = id => MODELS.find(m => m.id === id);
const partInfo = k => PARTS[k] || [k, '', [], []];

// ---------- เปิดโมเดล ----------
function open(id, part, o = {}) {
  const mv = MV(id) || MODELS[0];
  if (!o.nohist && cur && (st.m !== mv.id || st.focus !== (part || null))) st.hist.push([st.m, st.focus]);
  if (cur && st.m !== mv.id) scene.remove(cur.M.root);
  if (st.m !== mv.id) { st.v3d = false; st.proc = false; }
  if (part && ART[mv.id]) st.proc = true;   // เลือกส่วน → ใช้โมเดลที่มีป้ายชื่อ
  const bid = mv.base && mv.base !== 'skin' ? mv.base : mv.id;
  if (!cache[mv.id]) { const M = buildModel(bid === 'glands' ? 'skin' : bid); M.root.updateMatrixWorld(true); M.root.traverse(o => { if (o.isMesh) o.userData.mat = o.material; }); cache[mv.id] = M; }
  const M = cache[mv.id]; if (!cur || cur.M !== M) scene.add(M.root);
  const b = new THREE.Box3().setFromObject(M.root); cur = { mv, M, R: b.getBoundingSphere(new THREE.Sphere()).radius, box: b };
  st.m = mv.id; st.focus = o.explicit ? (part || null) : (part || mv.focus || null); st.anim = false; resetAnim();
  applyLook(); buildPins(); renderPanel(); renderCrumbs(); syncNav(); syncDock(); syncImg(); applyArt();
  if (!o.keepView) frame(V3(...(artMode() ? ART[mv.id].view : mv.view)).normalize());
  const h = '#m/' + mv.id + (st.focus ? '/' + st.focus : ''); if (location.hash !== h) history.replaceState(null, '', h);
}
const allowed = k => !cur.mv.only || cur.mv.only.includes(k);
function applyLook() {
  const M = cur.M, f = st.focus;
  for (const [k, p] of Object.entries(M.parts)) for (const m of p.meshes) {
    const base = m.userData.mat, ok = allowed(k), layer = ['epidermis', 'papillary', 'reticular', 'hypodermis', 'dermis', 'lamina', 'ground', 'finger'].includes(k);
    m.visible = ok || layer;
    m.material = (f && k !== f && !(k === 'nucleus' && ['cell', 'basal', 'topcell'].includes(f))) || (!ok && layer) ? ghostMat : base;
    if (m.material === base && base.userData.xr) { const x = st.xray; base.transparent = x; base.opacity = x ? base.userData.xr : 1; base.depthWrite = !x; base.needsUpdate = true; }
  }
  need();
}

// ---------- หมุดชี้ ----------
const pinG = new THREE.Group(); scene.add(pinG);
const lblBox = $('#labels'), svg = $('#lines'); let pins = [], occDirty = true;
const headMat = new THREE.MeshStandardMaterial({ color: 0xe5484d, roughness: .4 }), headFoc = new THREE.MeshStandardMaterial({ color: 0xff9000, roughness: .4 }), needleMat = new THREE.MeshStandardMaterial({ color: bgT().needle, roughness: .5 });
function buildPins() {
  pinG.clear(); lblBox.textContent = ''; svg.textContent = ''; pins = [];
  if (!st.labels || artMode()) return need();
  const L0 = cur.R * .11, hr = cur.R * .012, nr = cur.R * .0025;
  for (const [k, p] of Object.entries(cur.M.parts)) {
    if (!p.pin || !p.pin[0] || !allowed(k) || !PARTS[k]) continue;
    if (st.focus && k !== st.focus) continue;
    const [pt, d, len] = p.pin, L = L0 * (len || 1), head = pt.clone().addScaledVector(d, L);
    const nd = new THREE.Mesh(new THREE.CylinderGeometry(nr, nr * .4, L, 6), needleMat); nd.position.copy(pt).addScaledVector(d, L / 2); nd.quaternion.setFromUnitVectors(V3(0, 1, 0), d);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(hr, 12, 8), st.focus === k ? headFoc : headMat); hd.position.copy(head); pinG.add(nd, hd);
    const e = document.createElement('button'); e.className = 'lbl' + (st.focus === k ? ' foc' : ''); e.textContent = PARTS[k][0].replace(/ \(.*\)$/, ''); e.title = PARTS[k][1]; e.onclick = ev => { ev.stopPropagation(); setFocus(st.focus === k ? null : k); };
    lblBox.appendChild(e); pins.push({ k, pt, d, L, head, nd, hd, el: e, w: 0, h: 0 });
  }
  pins.forEach(q => { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }); occDirty = true; need();
}
const NS = 'http://www.w3.org/2000/svg';
function drawLabels() {
  if (!pins.length) return; const r = stage.getBoundingClientRect(), placed = [];
  svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); svg.textContent = '';
  const cv = cur.box.getCenter(V3()).project(cam), cx = (cv.x + 1) / 2 * r.width, f = freeRect(); let mL = 1e9, mR = -1e9;
  for (let i = 0; i < 8; i++) { const b = cur.box, v = V3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(cam), x = (v.x + 1) / 2 * r.width; mL = Math.min(mL, x); mR = Math.max(mR, x); }
  const items = pins.map(q => { const v = q.head.clone().project(cam); return { q, x: (v.x + 1) / 2 * r.width, y: (1 - v.y) / 2 * r.height, z: v.z }; }).sort((a, b) => Math.abs(a.y - (f.t + f.b) / 2) - Math.abs(b.y - (f.t + f.b) / 2));
  const free = (x, y, w, h) => !placed.some(p => x < p.x + p.w + 4 && x + w + 4 > p.x && y < p.y + p.h + 2 && y + h + 2 > p.y);
  for (const it of items) {
    const { q } = it; if (it.z > 1) { q.el.style.display = 'none'; continue; } q.el.style.display = '';
    const left = it.x < cx; let lx = left ? Math.min(it.x - 16, mL - 10) - q.w : Math.max(it.x + 16, mR + 10); lx = Math.max(4, Math.min(f.r - q.w - 4, lx));
    let ly = it.y - q.h / 2, best = null;
    for (let n = 0; n < 40 && best === null; n++) { const k = n % 2 ? (n + 1) / 2 : -n / 2, y = it.y - q.h / 2 + k * (q.h + 3); if (y < f.t || y + q.h > f.b) continue; if (free(lx, y, q.w, q.h)) best = y; }
    if (best === null) { const ox = left ? Math.max(it.x + 16, mR + 10) : Math.min(it.x - 16, mL - 10) - q.w, x2 = Math.max(4, Math.min(f.r - q.w - 4, ox));   // ฝั่งเดิมเต็ม → ลองอีกฝั่ง
      for (let n = 0; n < 40 && best === null; n++) { const k = n % 2 ? (n + 1) / 2 : -n / 2, y = it.y - q.h / 2 + k * (q.h + 3); if (y < f.t || y + q.h > f.b) continue; if (free(x2, y, q.w, q.h)) { best = y; lx = x2; } } }
    if (best !== null) ly = best; ly = Math.max(4, Math.min(r.height - q.h - 4, ly));
    placed.push({ x: lx, y: ly, w: q.w, h: q.h }); q.el.style.transform = `translate(${lx | 0}px,${ly | 0}px)`;
    { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', it.x); l.setAttribute('y1', it.y); l.setAttribute('x2', left ? lx + q.w : lx); l.setAttribute('y2', ly + q.h / 2); l.setAttribute('stroke', bgT().line); l.setAttribute('stroke-width', '1.2'); svg.appendChild(l); }
  }
  if (occDirty && !moving) { occDirty = false; const ray = new THREE.Raycaster(), vis = []; cur.M.root.traverse(o => { if (o.isMesh && o.visible && o.material !== ghostMat && !(o.material.transparent && o.material.opacity < .7)) vis.push(o); });
    for (const q of pins) { const d = q.head.clone().sub(cam.position), dist = d.length(); ray.set(cam.position, d.normalize()); ray.far = dist; const h = ray.intersectObjects(vis, false)[0]; q.el.classList.toggle('dim', !!h && h.distance < dist - cur.R * .02); } }
}

// ---------- กล้อง ----------
function freeRect() {
  const r = stage.getBoundingClientRect(), vb = $('#viewbar').getBoundingClientRect(), cr = $('#crumbs').getBoundingClientRect(), dk = $('#dock').getBoundingClientRect();
  let b = r.height; if (!$('#viewbar').classList.contains('hid')) b = Math.min(b, vb.top - r.top - 6);
  if (innerWidth < 760) { const s = $('#panel').getBoundingClientRect(); b = Math.min(b, s.top - r.top - 8); }
  const t = cr.bottom - r.top + 6, rr = dk.width && !$('#dock').classList.contains('hid') ? Math.min(r.width, dk.left - r.left - 6) : r.width;
  return { w: r.width, h: r.height, t, b: Math.max(t + 80, b), r: rr };
}
let tw = null;
function frame(dir) {
  if (imgMode()) ivLayout();
  const r = stage.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; cam.aspect = r.width / r.height;
  const b = new THREE.Box3(), ar = artMode() && artOf(cur.mv.id)?.root;
  if (ar) b.setFromObject(ar); else cur.M.root.traverse(o => { if (o.isMesh && o.visible) b.expandByObject(o); });
  if (b.isEmpty()) b.copy(cur.box);
  const c = b.getCenter(V3()), f = freeRect(), fov = cam.fov * Math.PI / 180, th = Math.tan(fov / 2);
  const d = (dir || cam.position.clone().sub(ctl.target)).clone().normalize(), up = Math.abs(d.y) > .99 ? V3(0, 0, -1) : V3(0, 1, 0), rt = V3().crossVectors(up, d).normalize(), uu = V3().crossVectors(d, rt);
  let ex = 0, ey = 0, ez = 0; for (let i = 0; i < 8; i++) { const q = V3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(c); ex = Math.max(ex, Math.abs(q.dot(rt))); ey = Math.max(ey, Math.abs(q.dot(uu))); ez = Math.max(ez, Math.abs(q.dot(d))); }
  const lab = st.labels && !artMode() && !imgMode() ? .5 : .9, dist = Math.max(ey / (th * (f.b - f.t) / f.h * .9), ex / (th * cam.aspect * lab * f.r / f.w)) + ez;
  cam.setViewOffset(f.w, f.h, (f.w - f.r) / 2, f.h / 2 - (f.t + f.b) / 2, f.w, f.h); cam.updateProjectionMatrix();
  tw = { t0: performance.now(), ft: ctl.target.clone(), fp: cam.position.clone(), t: c, p: c.clone().addScaledVector(d, dist) };
  ctl.minDistance = cur.R * .2; ctl.maxDistance = dist * 4; need();
}
function resize() { const r = stage.getBoundingClientRect(); if (r.width < 2) return; R.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); need(); }
let roT = 0; new ResizeObserver(() => { resize(); clearTimeout(roT); roT = setTimeout(() => cur && frame(), 150); }).observe(stage);
const DIRS = { front: V3(0, 0, 1), back: V3(0, 0, -1), right: V3(1, 0, 0), left: V3(-1, 0, 0), top: V3(0, 1, .001), bottom: V3(0, -1, .001) };
$$('#viewbar [data-v]').forEach(b => b.onclick = () => frame(b.dataset.v === 'reset' ? V3(...cur.mv.view) : DIRS[b.dataset.v]));
$('#vbHide')?.addEventListener('click', () => { $('#viewbar').classList.toggle('hid'); });

// ---------- แตะเลือกส่วน ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
cvs.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; tw = null; });
cvs.addEventListener('pointerup', e => { if (artMode()) return down = null; if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || performance.now() - down.t > 350) return down = null; down = null;
  const r = cvs.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam);
  const list = []; cur.M.root.traverse(o => { if (o.isMesh && o.visible && o.material !== ghostMat && o.userData.part && PARTS[o.userData.part]) list.push(o); });
  const h = ray.intersectObjects(list, false); const pick = h.find(x => !['ground', 'finger'].includes(x.object.userData.part) && !(x.object.material.transparent && x.object.material.opacity < .3 && h.length > 1)) || h[0];
  setFocus(pick ? (pick.object.userData.part === st.focus ? null : pick.object.userData.part) : null);
});
function setFocus(k) { open(st.m, k, { keepView: true, explicit: true }); }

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
    h += `<div class="pzctl" style="margin:10px 0 16px"><button class="press" data-unfocus="1">← กลับไปดูทั้งโมเดล</button></div>`;
  } else h += `<header><div class="kicker">${esc(g.t)} · ${esc(g.s)}</div><h2>${esc(mv.t)}</h2><p class="th">${esc(mv.s)}</p></header>` + pgCard(mv.pg, mv.t);
  if (mv.anim && !artMode()) h += `<div class="pzlive"><div class="pzph" id="trState"><b>กระเพาะปัสสาวะว่าง</b><span>เซลล์ชั้นบนเป็นรูป cuboid (โดม)</span></div><div class="pzctl"><button class="press" id="trBtn">${st.anim ? 'หยุด' : 'เล่น: ยืด ↔ หด'}</button></div></div>`;
  if (!st.focus) for (const [t, list] of Object.entries(mv.info || {})) h += sec(t, `<ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`);
  const im = imgMode(), L = IMGS[mv.id];
  const keys = Object.keys(cur.M.parts).filter(k => PARTS[k] && allowed(k) && cur.M.parts[k].pin);
  h += sec(im ? 'ส่วนประกอบ' : 'ส่วนประกอบในโมเดลนี้', `<div class="chips">${keys.map(k => `<button class="press${k === st.focus ? ' on' : ''}" data-part="${k}">${esc(PARTS[k][0])}</button>`).join('')}</div><p class="hint">${im ? 'แตะชื่อเพื่ออ่านรายละเอียดของส่วนนั้น' : 'แตะชื่อหรือแตะส่วนในโมเดล เพื่อดูรายละเอียดของส่วนนั้น'}</p>`);
  const A = ART[mv.id]; if (A) h += sec('ที่มาของโมเดล 3D', `<ul class="cred"><li>${esc(A.name)} — ${esc(A.by)} (Sketchfab) · <a href="${esc(A.url)}" target="_blank" rel="noopener">ต้นฉบับ</a> · <a href="${esc(A.licurl)}" target="_blank" rel="noopener">${esc(A.lic)}</a></li></ul><p class="hint">${A.nd ? 'แสดงตามต้นฉบับ ไม่ดัดแปลงรูปทรง (บีบอัดไฟล์เพื่อให้โหลดเร็วเท่านั้น) · ' : ''}${artMode() ? 'ป้ายชื่อมีในโมเดลจำลอง: กดปุ่ม “แบบมีป้ายชื่อ”' : 'กดปุ่ม “โมเดลศิลปิน” เพื่อดูโมเดลที่ศิลปินปั้น'}</p>`);
  if (L) h += sec('ที่มาของรูป', `<ul class="cred">${L.map(x => `<li>${esc(x.cap)} — ${esc(x.by)} · <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.lic)}</a></li>`).join('')}</ul><p class="hint">รูปจาก Wikimedia Commons (ย่อขนาดเพื่อใช้บนเว็บ) ใช้ตามสัญญาอนุญาตที่ระบุ</p>`);
  h += `<footer>${artMode() ? 'โมเดล 3D ปั้นโดยศิลปินบน Sketchfab (ใช้ตามสัญญาอนุญาต Creative Commons)' : im ? 'หัวข้อนี้แสดงรูปจริงจากแหล่งเปิดแทนโมเดลจำลอง (กดปุ่ม “โมเดล 3D” เพื่อดูโมเดล)' : 'โมเดล 3D สร้างขึ้นจากโครงสร้างที่อธิบายในสไลด์บทที่ 2 (ภาพจำลองเพื่อการเรียน สัดส่วนไม่ใช่ขนาดจริง)'} · เนื้อหา: สไลด์บทที่ 2 เนื้อเยื่อและระบบปกคลุมร่างกาย ผศ.พัชรินทร์ ไรเดน มหาวิทยาลัยพายัพ</footer>`;
  const pb = $('#pbody'); pb.innerHTML = h; pb.scrollTop = 0; pb.classList.remove('enter'); void pb.offsetWidth; pb.classList.add('enter');
  $('#trBtn')?.addEventListener('click', () => { st.anim = !st.anim; if (!st.anim) resetAnim(); $('#trBtn').textContent = st.anim ? 'หยุด' : 'เล่น: ยืด ↔ หด'; syncDock(); need(); });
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
}
$('#crumbs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'back') { const s = st.hist.pop(); if (s) open(s[0], s[1], { nohist: true, explicit: true }); return; } if (b.dataset.m) open(b.dataset.m); if (b.dataset.g) open(MODELS.find(m => m.g === b.dataset.g).id); });

// ---------- สารบัญ ----------
function buildNav() {
  $('#nav').innerHTML = GROUPS.map(g => `<div class="ng"><div class="nt">${esc(g.t)} · ${esc(g.s)}</div>${MODELS.filter(m => m.g === g.id).map(m => `<div class="ni"><button class="nb" data-m="${m.id}"><span>${esc(m.t)}</span><small>${esc(m.s)}</small></button></div>`).join('')}</div>`).join('');
}
function syncNav() { $$('#nav .nb').forEach(b => b.classList.toggle('on', b.dataset.m === st.m)); }
$('#nav').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; open(b.dataset.m); document.body.classList.remove('navopen'); });
$('#menu').onclick = () => { if (innerWidth < 1100) document.body.classList.toggle('navopen'); else { document.body.classList.toggle('navhide'); setTimeout(() => frame(), 260); } };
$('#scrim').onclick = () => document.body.classList.remove('navopen');
$('#brand').onclick = () => open('skin');

// ---------- เครื่องมือ ----------
function syncDock() {
  const set = (id, on, sub, show = true) => { const b = $(id); if (!b) return; b.style.display = show ? '' : 'none'; b.classList.toggle('on', !!on); const s = b.querySelector('small'); if (s) s.textContent = sub; };
  const hasXr = cur && Object.values(cur.M.parts).some(p => p.meshes.some(m => m.userData.mat?.userData?.xr));
  set('#tLabels', st.labels, st.labels ? 'เปิด' : 'ปิด'); set('#tXray', st.xray, st.xray ? 'โปร่งใส' : 'ทึบ', hasXr); set('#tAnim', st.anim, st.anim ? 'กำลังเล่น' : 'หยุด', !!cur?.mv.anim);
  const am = artMode(); set('#tArt', false, am ? 'มีป้ายชื่อ' : 'Sketchfab', !!ART[cur?.mv.id]); const ta = $('#tArt span'); if (ta) ta.textContent = am ? 'แบบมีป้าย' : 'โมเดลศิลปิน';
  if (am) { $('#tLabels').style.display = 'none'; $('#tXray').style.display = 'none'; $('#tAnim').style.display = 'none'; }
  set('#tBg', false, bgDark ? 'มืด' : 'สว่าง');
  set('#tImg', false, (IMGS[cur?.mv.id] || []).length + ' รูป', !!IMGS[cur?.mv.id]);
  set('#tBook', false, 'หน้า ' + ((st.focus && PARTS[st.focus][3][0]) || cur?.mv.pg[0] || ''));
}
$('#tLabels').onclick = () => { st.labels = !st.labels; buildPins(); syncDock(); frame(); };
$('#tXray').onclick = () => { st.xray = !st.xray; applyLook(); syncDock(); occDirty = true; };
$('#tAnim').onclick = () => { st.anim = !st.anim; if (!st.anim) resetAnim(); syncDock(); renderPanel(); need(); };
$('#tBook').onclick = () => openBook((st.focus && PARTS[st.focus][3][0]) || cur.mv.pg[0], st.focus ? PARTS[st.focus][0] : cur.mv.t);
$('#tArt').onclick = () => { st.proc = !st.proc; if (!st.proc) st.focus = null; open(st.m, st.proc ? st.focus : null, { nohist: true, explicit: true }); };
function setBg(dark) {
  bgDark = dark; document.documentElement.classList.toggle('bg-dark', dark); try { localStorage.setItem('pa-bg', dark ? 'dark' : 'light'); } catch (e) { }
  scene.background.set(bgT().c); needleMat.color.set(bgT().needle); svg.querySelectorAll('line').forEach(l => l.setAttribute('stroke', bgT().line)); syncDock(); need();
}
$('#tBg').onclick = () => setBg(!bgDark);
$('#tImg').onclick = () => { st.v3d = false; syncImg(); renderPanel(); syncDock(); };
const dock = $('#dock'); $('#dkHide').onclick = () => { dock.classList.add('hid'); setTimeout(() => frame(), 60); }; $('#dkShow').onclick = () => { dock.classList.remove('hid'); setTimeout(() => frame(), 60); };
$('#focusBtn').onclick = () => { const on = !$('#focusBtn').classList.contains('on'); $('#focusBtn').classList.toggle('on', on); dock.classList.toggle('hid', on); $('#viewbar').classList.toggle('hid', on); if (innerWidth >= 1100) document.body.classList.toggle('navhide', on); setTimeout(() => frame(), 280); };

// ---------- ยืด–หด (transitional epithelium) ----------
const ANIM_PARTS = ['basal', 'cell', 'umbrella', 'nucleus'];
function resetAnim() { if (!cur) return; ANIM_PARTS.forEach(k => cur.M.parts[k]?.meshes.forEach(m => m.scale.set(1, 1, 1))); }
function stepAnim(now) {
  if (!st.anim || !cur?.mv.anim) return false; const s = (1 - Math.cos(now / 1000 * Math.PI / 2.2)) / 2, sy = 1 - .55 * s, sx = 1 + .4 * s;
  ANIM_PARTS.forEach(k => cur.M.parts[k]?.meshes.forEach(m => m.scale.set(sx, sy, sx)));
  pins.forEach(q => { if (!ANIM_PARTS.includes(q.k)) return; const p = q.pt.clone().multiply(V3(sx, sy, 1)); q.head.copy(p).addScaledVector(q.d, q.L); q.hd.position.copy(q.head); q.nd.position.copy(p).addScaledVector(q.d, q.L / 2); });
  const e = $('#trState'); if (e) { const full = s > .5; const want = full ? 'มีปัสสาวะเต็ม' : 'กระเพาะปัสสาวะว่าง'; if (!e.dataset.s || e.dataset.s !== want) { e.dataset.s = want; e.innerHTML = `<b>${want}</b><span>${full ? 'เซลล์ชั้นบนยืดออก แบนเป็นรูป squamous' : 'เซลล์ชั้นบนเป็นรูป cuboid (โดม)'}</span>`; } }
  return true;
}

// ---------- ค้นหา ----------
const q = $('#q'), res = $('#res');
q.oninput = () => {
  const s = q.value.trim().toLowerCase(); if (!s) { res.hidden = true; return; }
  const hits = [...Object.entries(PARTS).filter(([k, p]) => (p[0] + ' ' + p[1]).toLowerCase().includes(s)).map(([k, p]) => { const m = MODELS.find(m => buildable(m, k)); return m && { m: m.id, k, t: p[0], sub: p[1] + ' · ' + m.t }; }).filter(Boolean), ...MODELS.filter(m => (m.t + ' ' + m.s).toLowerCase().includes(s)).map(m => ({ m: m.id, t: m.t, sub: 'โมเดล' }))].slice(0, 20);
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
  if (!dd.hidden) { dd.hidden = true; return; }
  dd.innerHTML = GROUPS.map(g => `<div class="dh">${esc(g.t)}</div>` + MODELS.filter(m => m.g === g.id).map(m => `<button data-m="${m.id}" class="${m.id === st.m ? 'cur' : ''}"><span>${esc(m.t)}</span><small>${esc(m.s)}</small></button>`).join('')).join('');
  dd.hidden = false; const r = btn.getBoundingClientRect(); dd.style.top = r.bottom + 'px'; dd.style.left = Math.max(8, Math.min(innerWidth - dd.offsetWidth - 8, r.left)) + 'px';
}
$$('#modeSeg [data-dd]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); b.dataset.dd === 'book' ? openBook(cur.mv.pg[0], cur.mv.t) : ddOpen(b); }));
dd.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; dd.hidden = true; open(b.dataset.m); });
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
function setLv(i) { lv = i; panel.style.height = innerWidth < 760 ? LV[i] * 100 + 'dvh' : ''; setTimeout(() => { frame(); if (imgMode()) ivLayout(); }, 260); }
$('#grab').addEventListener('pointerdown', e => { if (innerWidth >= 760) return; dr = { y: e.clientY, h: panel.getBoundingClientRect().height }; panel.classList.add('drag'); e.currentTarget.setPointerCapture(e.pointerId); });
$('#grab').addEventListener('pointermove', e => { if (dr) panel.style.height = Math.max(innerHeight * .15, Math.min(innerHeight * .92, dr.h + dr.y - e.clientY)) + 'px'; });
$('#grab').addEventListener('pointerup', e => { if (!dr) return; panel.classList.remove('drag'); const f = panel.getBoundingClientRect().height / innerHeight; if (Math.abs(e.clientY - dr.y) < 6) setLv((lv + 1) % 3); else { let b = 0; LV.forEach((v, i) => { if (Math.abs(v - f) < Math.abs(LV[b] - f)) b = i; }); setLv(b); } dr = null; });
document.addEventListener('touchmove', e => { if (!e.target.closest('.scroll')) e.preventDefault(); }, { passive: false });
['gesturestart', 'gesturechange', 'gestureend', 'dblclick'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));

// ---------- วนวาด ----------
R.setAnimationLoop(now => {
  if (tw) { let k = Math.min(1, (performance.now() - tw.t0) / 550); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; ctl.target.lerpVectors(tw.ft, tw.t, k); cam.position.lerpVectors(tw.fp, tw.p, k); if (k >= 1) { tw = null; occDirty = true; } dirty = true; }
  ctl.update(); if (stepAnim(now)) dirty = true;
  if (!dirty) return; dirty = false; drawLabels(); R.render(scene, cam);
});

// ---------- โมเดลศิลปิน (Sketchfab) ----------
const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder);
const artObj = {};   // ไฟล์ → { root, sp, p: Promise } · เก็บไว้ทีละไฟล์ (ไฟล์ใหญ่ ปล่อยหน่วยความจำของไฟล์ก่อนหน้า)
const artOf = id => ART[id] && artObj[ART[id].f];
function artMode() { return !!(cur && ART[cur.mv.id] && !st.proc && !imgMode()); }
function freeArt(f) {
  const a = artObj[f]; if (!a) return; delete artObj[f]; if (!a.root) return;
  scene.remove(a.root);
  a.root.traverse(o => { if (!o.isMesh) return; o.geometry?.dispose(); [].concat(o.material || []).forEach(m => { for (const v of Object.values(m)) if (v && v.isTexture) v.dispose(); m.dispose(); }); });
}
function placeArt(a, id) {   // ปรับขนาดและตำแหน่งให้ตรงกับโมเดลจำลองของหัวข้อนั้น กล้อง/มุมมองจึงใช้ร่วมกันได้
  const ts = new THREE.Box3().setFromObject(cache[id].root).getBoundingSphere(new THREE.Sphere()), k = ts.radius / a.sp.radius;
  a.root.scale.setScalar(k); a.root.position.copy(ts.center).sub(a.sp.center.clone().multiplyScalar(k)); a.root.updateMatrixWorld(true);
}
function loadArt(id) {
  const f = ART[id].f, a = artObj[f] || (artObj[f] = {}); if (a.p) return a.p;
  a.p = new Promise((res, rej) => gl.load(f, g => {
    const r = g.scene; r.updateMatrixWorld(true);
    a.sp = new THREE.Box3().setFromObject(r).getBoundingSphere(new THREE.Sphere());
    r.traverse(o => { if (o.isMesh && o.material) [].concat(o.material).forEach(m => { m.side = THREE.DoubleSide; }); });
    r.visible = false; a.root = r; scene.add(r);
    if (artObj[f] !== a) { artObj[f] = a; freeArt(f); return rej(new Error('stale')); }   // ผู้ใช้เปลี่ยนหัวข้อไปแล้ว
    res(r);
  }, e => { const t = $('#artLoad'); if (t && e.total) t.textContent = 'กำลังโหลดโมเดล 3D ' + Math.round(e.loaded / e.total * 100) + '%'; }, rej));
  return a.p;
}
function applyArt() {
  const on = artMode(), id = cur.mv.id, A = ART[id];
  cur.M.root.visible = !on;
  for (const [f, a] of Object.entries(artObj)) { if (on && f === A.f) continue; if (a.root) a.root.visible = false; if (f !== A?.f) freeArt(f); }
  $('#artCap').hidden = !on; $('#artLoad').hidden = true;
  if (!on) return need();
  $('#artCap').innerHTML = `<b>${esc(A.name)}</b><small>โมเดลโดย ${esc(A.by)} · <a href="${esc(A.url)}" target="_blank" rel="noopener">Sketchfab</a> · <a href="${esc(A.licurl)}" target="_blank" rel="noopener">${esc(A.lic)}</a></small><button class="press" id="artProc">แบบมีป้ายชื่อ</button>`;
  $('#artProc').onclick = () => $('#tArt').click();
  const a = artOf(id);
  if (a?.root) { placeArt(a, id); a.root.visible = true; }
  else {
    $('#artLoad').hidden = false; $('#artLoad').textContent = 'กำลังโหลดโมเดล 3D…';
    loadArt(id).then(() => { if (cur.mv.id === id && artMode()) { applyArt(); frame(V3(...A.view).normalize()); } })
      .catch(e => { if (e && e.message === 'stale') return; if (cur.mv.id !== id) return; $('#artLoad').textContent = 'โหลดโมเดลศิลปินไม่สำเร็จ · แสดงโมเดลจำลองแทน'; st.proc = true; setTimeout(() => open(st.m, null, { nohist: true, keepView: true }), 1200); });
  }
  need();
}

// ---------- รูปจริงแทนโมเดล: ซูมด้วยสองนิ้ว / ลาก / แตะสองครั้ง ----------
const ivVp = $('#ivVp'), ivImg = $('#ivImg');
const iv = { list: null, i: 0, s: 1, x: 0, y: 0, fit: 1, w: 0, h: 0, ptr: new Map(), g: null, down: null, tap: 0, raf: 0, hint: 0 };
function imgMode() { return !!(cur && IMGS[cur.mv.id] && !st.v3d); }
function syncImg() {
  const on = imgMode(); stage.classList.toggle('imgmode', on);
  if (!on) return;
  const L = IMGS[cur.mv.id];
  if (iv.list !== L) {
    iv.list = L; iv.i = 0;
    $('#ivTh').innerHTML = L.map((x, k) => `<button data-k="${k}" aria-label="${esc(x.cap)}"><img src="${x.th}" alt="" loading="lazy"></button>`).join('');
    $('#ivTh').classList.toggle('one', L.length < 2); ivShow();
  } else ivLayout();
  $('#ivHint').classList.remove('off'); clearTimeout(iv.hint); iv.hint = setTimeout(() => $('#ivHint').classList.add('off'), 3500);
}
function ivShow() {
  const it = iv.list[iv.i];
  $$('#ivTh button').forEach((b, k) => b.classList.toggle('on', k === iv.i));
  $('#ivCap').innerHTML = `<b>${esc(it.cap)}</b><small>${esc(it.by)} · <a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.lic)}</a> · Wikimedia Commons</small>`;
  const done = () => { iv.w = ivImg.naturalWidth; iv.h = ivImg.naturalHeight; ivImg.style.width = iv.w + 'px'; ivImg.style.height = iv.h + 'px'; ivLayout(true); ivImg.classList.add('ok'); $('#ivSpin').hidden = true; };
  if (ivImg.getAttribute('src') === it.src && ivImg.complete && ivImg.naturalWidth) return done();
  ivImg.classList.remove('ok'); $('#ivSpin').hidden = false; $('#ivSpin').textContent = 'กำลังโหลดรูป…'; iv.w = 0;
  ivImg.onload = done; ivImg.onerror = () => { $('#ivSpin').textContent = 'โหลดรูปไม่สำเร็จ'; };
  ivImg.src = it.src; ivImg.alt = it.cap;
}
function ivArea() { const r = ivVp.getBoundingClientRect(), bh = $('#ivBar').offsetHeight; return { l: r.left, t: r.top, w: r.width, h: r.height, ah: Math.max(120, r.height - bh - 14) }; }
function ivLayout(reset) {
  const s = stage.getBoundingClientRect(), cr = $('#crumbs').getBoundingClientRect();
  stage.style.setProperty('--ivt', Math.max(0, Math.round(cr.bottom - s.top + 6)) + 'px');
  stage.style.setProperty('--ivb', (innerWidth < 760 ? Math.max(0, Math.round(s.bottom - $('#panel').getBoundingClientRect().top)) : 0) + 'px');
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
$('#ivBg').onclick = () => setBg(!bgDark);
$('#ivTo3d').onclick = () => { st.v3d = true; syncImg(); renderPanel(); syncDock(); frame(); };
$('#ivTh').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || +b.dataset.k === iv.i) return; iv.i = +b.dataset.k; ivShow(); });
addEventListener('keydown', e => {
  if (!imgMode() || !$('#book').hidden || e.target.closest('input')) return;
  if (e.key === '+' || e.key === '=') ivStep(1.6); if (e.key === '-') ivStep(1 / 1.6); if (e.key === '0') $('#ivFit').click();
});

// ---------- เริ่ม ----------
buildNav(); resize();
const [k0, a0, b0] = location.hash.replace(/^#/, '').split('/');
open(k0 === 'm' && MV(a0) ? a0 : 'skin', k0 === 'm' && b0 ? b0 : null, { nohist: true });
window.__skin = { open, st, get cur() { return cur; }, cam, ctl, art: artObj, artOf, iv, setBg, get bgDark() { return bgDark; } };
// ปิดหน้าโหลดหลังวาดโมเดลแรกเสร็จ
if (window.HN_SPLASH) { window.HN_SPLASH.step(85); requestAnimationFrame(() => requestAnimationFrame(() => window.HN_SPLASH.ready())); }
