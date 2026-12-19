// PayapA+ · ฝึกจำชื่อกระดูก — ไฮไลต์กระดูกสีแดงบนโครงกระดูก 3 มิติ (มุมหลัก + มุมเล็ก 2 มุม) แล้วพิมพ์ชื่อ 3 รอบ: พิมพ์ตาม → เติมคำ → จำเอง
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { BONES, LEVELS, ROUNDS, SKULL } from './train_data.js?v=1797700640';
if (window.HN_SPLASH) window.HN_SPLASH.step(50);

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ALL_IDS = Object.keys(BONES);
const idsOf = lv => lv.bones || ALL_IDS;
const cap = s => s.replace(/^./, c => c.toUpperCase());
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DAY = 864e5;

// ---------- เก็บความคืบหน้าในเครื่อง (ทวนตามช่วงเวลา) ----------
const SKEY = 'pa-train-v1';
let SAVE = {}; try { SAVE = JSON.parse(localStorage.getItem(SKEY) || '{}') || {}; } catch (e) { SAVE = {}; }
if (!SAVE || typeof SAVE !== 'object' || Array.isArray(SAVE)) SAVE = {};
for (const k in SAVE) { const s = SAVE[k]; if (!s || typeof s !== 'object' || !isFinite(s.due) || !isFinite(s.n)) delete SAVE[k]; else s.stars = (s.stars | 0) & 7; }
const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(SAVE)); } catch (e) { } };
const INT = [3, 7, 14, 30, 60];
// นับเป็นวันตามปฏิทิน (เริ่มวันเวลา 00:00 ของเครื่อง)
const sod = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const daysTo = t => Math.max(0, Math.round((sod(t) - sod(Date.now())) / DAY));
const dueTxt = t => { const d = daysTo(t); return d <= 0 ? 'วันนี้' : d === 1 ? 'พรุ่งนี้' : `อีก ${d} วัน`; };

// ---------- เสียง ----------
let sndOn = true; try { sndOn = localStorage.getItem('pa-train-snd') !== '0'; } catch (e) { }
let AC = null;
function beep(f, ms, type = 'sine', g = .045, f2) {
  if (!sndOn) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), v = AC.createGain(), t = AC.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + ms / 1000);
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(v).connect(AC.destination); o.start(t); o.stop(t + ms / 1000 + .02);
  } catch (e) { }
}
const sTick = () => beep(1250, 35, 'triangle', .03), sBad = () => beep(150, 150, 'square', .035), sDone = () => { beep(660, 110, 'sine', .05); setTimeout(() => beep(990, 160, 'sine', .05), 90); };
function syncSnd() { $('#snd').textContent = sndOn ? 'เสียง: เปิด' : 'เสียง: ปิด'; $('#snd').classList.toggle('off', !sndOn); }
$('#snd').onclick = () => { sndOn = !sndOn; try { localStorage.setItem('pa-train-snd', sndOn ? '1' : '0'); } catch (e) { } syncSnd(); if (sndOn) sTick(); };
syncSnd();

// ---------- 3 มิติ ----------
const VD = { F: [0, .12, 1], B: [0, .15, -1], R: [-1, .1, .12], L: [1, .1, .12], T: [0, 1, .25], U: [0, -1, .45], FR: [-.75, .18, 1], FL: [.75, .18, 1], BR: [-.75, .2, -1] };
const VTH = { F: 'ด้านหน้า', B: 'ด้านหลัง', R: 'ด้านข้าง', L: 'ด้านข้าง', T: 'ด้านบน', U: 'ด้านล่าง', FR: 'หน้าเฉียง', FL: 'หน้าเฉียง', BR: 'หลังเฉียง' };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), vd = k => V3(...VD[k]).normalize();
const cv = $('#cv'), view = $('#view');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.autoClear = false;
R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight(0xffffff, 0x20222a, .95));
const L1 = new THREE.DirectionalLight(0xffffff, 1.5); L1.position.set(2, 3, 4); scene.add(L1);
const L2 = new THREE.DirectionalLight(0xbfd4ff, .7); L2.position.set(-3, 1, -3); scene.add(L2);
const L3 = new THREE.DirectionalLight(0xffffff, .45); L3.position.set(0, -3, 2); scene.add(L3);
const cam = new THREE.PerspectiveCamera(30, 1, .005, 60), mcam = [new THREE.PerspectiveCamera(30, 1, .005, 60), new THREE.PerspectiveCamera(30, 1, .005, 60)];
const ghost = new THREE.MeshStandardMaterial({ color: 0xdfe4ec, emissive: 0x2a2e36, roughness: .6, transparent: true, opacity: .2, depthWrite: false });
const red = new THREE.MeshStandardMaterial({ color: 0xe8402f, emissive: 0x3a0804, roughness: .45 });
const regMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: 0x1a0402 });
let M = null;   // { meshes, H, skull: Sphere, regions }
const loadModel = (async () => {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const [lm, g] = await Promise.all([fetch('landmarks.json?v=1797700640').then(r => r.json()), loader.loadAsync('skeleton.glb?v=1797700640')]);
  scene.add(g.scene); g.scene.updateMatrixWorld(true);
  const meshes = []; g.scene.traverse(o => { if (!o.isMesh) return; if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); o.geometry.computeBoundingBox(); meshes.push(o); });
  const all = new THREE.Box3(); meshes.forEach(m => all.expandByObject(m));
  const sk = new THREE.Box3(); meshes.filter(m => LEVELS[0].show.test(m.name) && !/^vert_|^hyoid/.test(m.name)).forEach(m => sk.expandByObject(m));
  M = { meshes, H: all.getSize(V3()).y, skull: sk.getBoundingSphere(new THREE.Sphere()), regions: lm.regions.map(r => r[0].toLowerCase()) };
  $('#vload').hidden = true;
  return M;
})().catch(e => { $('#vload').textContent = 'โหลดโมเดลไม่สำเร็จ: ' + e.message; throw e; });

const regBox = {};
function regionBox(m, name) {   // กรอบของ region (เช่น Ilium) จากจุดยอดที่มีค่า _region ตรงกัน
  const k = m.name + '|' + name; if (regBox[k]) return regBox[k];
  const idx = M.regions.indexOf(name.toLowerCase()), rg = m.geometry.attributes._region, pa = m.geometry.attributes.position, b = new THREE.Box3(), t = V3();
  for (let i = 0; i < rg.count; i++) if ((rg.getX(i) | 0) === idx) b.expandByPoint(m.localToWorld(t.fromBufferAttribute(pa, i)));
  return (regBox[k] = b);
}
function paintRegion(m, name) {
  const idx = M.regions.indexOf(name.toLowerCase()), g = m.geometry, rg = g.attributes._region;
  let col = g.attributes.color; if (!col) { col = new THREE.BufferAttribute(new Float32Array(rg.count * 3), 3); g.setAttribute('color', col); }
  const a = new THREE.Color(0xe8402f), b = new THREE.Color(0xc9ccd2);
  for (let i = 0; i < rg.count; i++) { const c = (rg.getX(i) | 0) === idx ? a : b; col.setXYZ(i, c.r, c.g, c.b); }
  col.needsUpdate = true;
}
const C = { c: V3(), r: 1, dir: V3(0, 0, 1), tc: V3(), tr: 1, tdir: V3(0, 0, 1), minis: ['R', 'B'], yaw: 0, pitch: 0, drag: 0 };
// ชิ้นของกะโหลก (รวม hyoid) ใช้กรอบภาพแบบกะโหลกเสมอ แม้อยู่ในเลเวล 'ทั้งตัว'
const SKULL_IDS = new Set(LEVELS.filter(l => l.near === 'skull').flatMap(l => l.bones));
function show3d(id, lv) {
  const b = BONES[id], box = new THREE.Box3(), sk = lv.near === 'skull' || SKULL_IDS.has(id), show = sk ? SKULL : lv.show;
  for (const m of M.meshes) {
    const tgt = b.m.test(m.name), on = tgt || !show || show.test(m.name);
    m.visible = on; if (!on) continue;
    if (tgt) { if (b.reg) { paintRegion(m, b.reg); m.material = regMat; box.union(regionBox(m, b.reg)); } else { m.material = red; box.expandByObject(m); } m.renderOrder = 0; }
    else { m.material = ghost; m.renderOrder = 1; }
  }
  const sph = box.getBoundingSphere(new THREE.Sphere()), near = sk ? M.skull.radius * 1.02 : (b.nr || lv.near) * M.H;
  C.tc.copy(sph.center); if (sk) C.tc.lerp(M.skull.center, .55);
  C.tr = Math.max(sph.radius * 1.3, near); C.tdir.copy(vd(b.v)); C.yaw = 0; C.pitch = 0;
  const main = C.tdir; C.minis = b.mv || ['R', 'F', 'B', 'T', 'U'].filter(k => vd(k).dot(main) < .55).slice(0, 2);
  $('#mc1').textContent = VTH[C.minis[0]]; $('#mc2').textContent = VTH[C.minis[1]];
  if (!C.init) { C.c.copy(C.tc); C.r = C.tr; C.dir.copy(C.tdir); C.init = 1; }
}
function fit(camera, r, aspect) { const v = camera.fov * Math.PI / 360, h = Math.atan(Math.tan(v) * aspect); return r / Math.sin(Math.min(v, h)); }
function place(camera, c, dir, r, aspect) {
  camera.aspect = aspect; camera.updateProjectionMatrix();
  const d = fit(camera, r, aspect); camera.position.copy(c).addScaledVector(dir, d); camera.near = d / 50; camera.far = d * 6; camera.updateProjectionMatrix();
  camera.up.set(0, 1, 0); if (Math.abs(dir.y) > .97) camera.up.set(0, 0, -1); camera.lookAt(c);
}
let W = 1, H = 1, raf = 0;
new ResizeObserver(() => { W = view.clientWidth; H = view.clientHeight; R.setSize(W, H, false); layoutMinis(); }).observe(view);
let MR = [];
function layoutMinis() {
  const wide = W >= 640, s = Math.round(wide ? Math.min(W * .2, H * .42, 240) : Math.min(W * .27, H * .3, 160));
  MR = wide ? [{ x: 16, y: Math.round(H / 2 - s / 2), s }, { x: W - s - 16, y: Math.round(H / 2 - s / 2), s }] : [{ x: 8, y: 8, s }, { x: W - s - 8, y: 8, s }];
  MR.forEach((r, i) => { const e = $('#mc' + (i + 1)); e.style.left = r.x + 'px'; e.style.top = r.y + r.s + 4 + 'px'; e.style.width = r.s + 'px'; });
}
function draw(t) {
  if (!M || W < 2) return;
  C.c.lerp(C.tc, .12); C.r += (C.tr - C.r) * .12; C.dir.lerp(C.tdir, .1).normalize();
  const auto = performance.now() - C.drag > 2500 ? Math.sin(t * .00045) * .5 : 0;
  const d = C.dir.clone().applyAxisAngle(V3(0, 1, 0), C.yaw + auto); const rt = V3().crossVectors(V3(0, 1, 0), d).normalize(); if (rt.lengthSq() > .1) d.applyAxisAngle(rt, -C.pitch);
  R.setScissorTest(false); R.setViewport(0, 0, W, H); R.setClearColor(0x0b0b0e, 1); R.clear();
  place(cam, C.c, d, C.r, W / H); R.render(scene, cam);
  C.minis.forEach((k, i) => {
    const r = MR[i]; if (!r) return; R.setViewport(r.x, H - r.y - r.s, r.s, r.s); R.setScissor(r.x, H - r.y - r.s, r.s, r.s); R.setScissorTest(true);
    R.setClearColor(0x17171c, 1); R.clear(); place(mcam[i], C.tc, vd(k), C.tr, 1); R.render(scene, mcam[i]);
  });
  R.setScissorTest(false);
}
function loop(t) { raf = requestAnimationFrame(loop); draw(t); }
const run = on => { if (on && !raf) raf = requestAnimationFrame(loop); if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
// ลากเพื่อหมุนดูเอง
let dg = null;
cv.addEventListener('pointerdown', e => { dg = { x: e.clientX, y: e.clientY, yaw: C.yaw, pitch: C.pitch }; try { cv.setPointerCapture(e.pointerId); } catch (er) { } });
cv.addEventListener('pointermove', e => { if (!dg) return; C.yaw = dg.yaw - (e.clientX - dg.x) * .01; C.pitch = Math.max(-1.2, Math.min(1.2, dg.pitch + (e.clientY - dg.y) * .01)); C.drag = performance.now(); });
const dgEnd = () => { dg = null; C.drag = performance.now(); };
cv.addEventListener('pointerup', dgEnd); cv.addEventListener('pointercancel', dgEnd);

// ---------- หน้าจอ ----------
function screen(id) { ['home', 'play', 'res'].forEach(k => $('#' + k).hidden = k !== id); run(id === 'play'); document.body.dataset.scr = id; if (id !== 'play') scrollTo(0, 0); }
function levelState(lv) {
  const s = SAVE[lv.id]; if (!s) return { txt: 'ยังไม่เคยเล่น', cls: 'new', stars: 0 };
  const due = daysTo(s.due) <= 0;
  return { txt: due ? 'ถึงเวลาทวนแล้ว' : 'ทวน' + dueTxt(s.due), cls: due ? 'due' : 'ok', stars: s.stars || 0 };
}
const starHTML = n => [0, 1, 2].map(i => `<i class="${n & (1 << i) ? 'on' : ''}">★</i>`).join('');
function levelCards(cur) {
  return `<div class="lvs">${LEVELS.map((lv, i) => { const s = levelState(lv); return `<button class="lv ${s.cls}${cur === lv.id ? ' cur' : ''}" data-lv="${lv.id}"><span class="lvn">LEVEL ${i + 1}</span><b>${esc(lv.t)}</b><small>${esc(lv.s)}</small><span class="lvf"><span>${idsOf(lv).length} ชื่อ · ${lv.speed ? 'รอบเดียว' : '3 รอบ'}</span><span class="st">${starHTML(s.stars)}</span></span><span class="lvs-t">${esc(s.txt)}</span></button>`; }).join('')}</div>`;
}
function renderHome() {
  $('#home').innerHTML = `<div class="wrap"><div class="kick">ระบบกระดูกโครงร่าง · บทที่ 3</div><h1>ฝึกจำชื่อกระดูก</h1>
  <p class="lead">กระดูกชิ้นที่ต้องจำจะเป็น<b class="rd">สีแดง</b>บนโครงกระดูก 3 มิติ ทั้งมุมหลักและอีก 2 มุมเล็ก ให้พิมพ์ชื่อภาษาอังกฤษให้ถูก</p>
  <ol class="how"><li><b>รอบ 1 · พิมพ์ตาม</b><span>เห็นชื่อเต็ม พิมพ์ตาม</span></li><li><b>รอบ 2 · เติมคำ</b><span>เห็นแค่ตัวแรก ๆ กับจำนวนตัวอักษร</span></li><li><b>รอบ 3 · จำเอง</b><span>ไม่มีคำใบ้ ติดตรงไหนกด "ใบ้"</span></li></ol>
  ${levelCards()}<p class="note">ไม่รวมกระดูกมือและเท้า (ยกเว้น calcaneus) · ความคืบหน้าและวันทวนเก็บไว้ในเครื่องนี้</p></div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-lv]'); if (b) startLevel(b.dataset.lv); });

// ---------- เกม ----------
let G = null;
async function startLevel(id) {
  const lv = LEVELS.find(l => l.id === id); if (!lv) return;
  if (G) clearTimeout(G.tm);
  const g = G = { lv, rounds: lv.speed ? [3] : [1, 2, 3], ri: 0, ids: idsOf(lv), miss: {}, keys: 0, ok: 0, chars: 0, ms: 0, busy: true };
  screen('play'); $('#tsub').textContent = lv.t; $('#word').innerHTML = ''; $('#sub').textContent = ''; $('#rline').textContent = '';
  try { await loadModel; } catch (e) { return; }
  if (G !== g) return;   // ออก/เปลี่ยนเลเวลระหว่างโหลดโมเดล
  startRound();
}
function startRound() {
  G.round = G.rounds[G.ri]; G.order = shuffle(G.ids); G.i = 0; G.busy = true; G.done = false;
  const R0 = ROUNDS[G.round], it = $('#inter');
  it.innerHTML = `<div><span>${G.lv.speed ? 'ทวนรวดเดียว' : `รอบ ${G.round} / 3`}</span><b>${esc(R0.t)}</b><small>${esc(R0.s)}</small><button id="go">เริ่ม</button></div>`;
  it.hidden = false; const g = G, go = () => { if (G !== g || it.hidden) return; it.hidden = true; ask(); };
  $('#go').onclick = go; clearTimeout(G.tm); G.tm = setTimeout(go, 1800);
}
function ask() {
  G.cur = G.order[G.i]; G.typed = ''; G.wrong = 0; G.wOk = 0; G.qt = performance.now(); G.busy = false; G.done = false;
  show3d(G.cur, G.lv); renderHud();
}
const ansOf = id => BONES[id].ans;
// ตรวจคำตอบเฉพาะตัวอักษร a–z ตามลำดับ: ไม่สนพิมพ์เล็ก/ใหญ่ ช่องว่าง หรือเครื่องหมายอื่น ๆ
const lettersOf = id => ansOf(id).toLowerCase().replace(/[^a-z]/g, '');
function renderHud() {
  const id = G.cur, b = BONES[id], a = ansOf(id), L = lettersOf(id), n = G.typed.length, r = G.round, hintN = Math.max(1, Math.ceil(L.length / 3));
  $('#rline').innerHTML = `${G.lv.speed ? 'ทวนรวดเดียว' : `รอบ ${r} · ${esc(ROUNDS[r].t)}`} · <b>${G.i + 1} / ${G.order.length}</b>`;
  let h = '', li = 0;
  for (let i = 0; i < a.length; i++) {
    const isL = /[a-z]/i.test(a[i]), ch = a[i] === ' ' ? '&nbsp;' : esc(a[i]), k = li;   // k = ลำดับตัวอักษรของตำแหน่งนี้
    if (isL) li++;
    if (G.done || (isL ? k < n : (r === 3 ? k < n : k <= n) && n > 0 && k > 0)) { h += `<span class="t">${ch}</span>`; continue; }
    if (r === 1) h += `<span class="g${isL && k === n ? ' nx' : ''}">${ch}</span>`;
    else if (r === 2) h += !isL ? `<span class="g">${ch}</span>` : `<span class="g${k === n ? ' nx' : ''}">${k < hintN ? ch : '·'}</span>`;
  }
  if (r === 3 && !G.done) h += '<span class="car"></span>';
  $('#word').innerHTML = h;
  $('#word').classList.toggle('done', G.done);
  $('#sub').innerHTML = r === 3 && !G.done ? 'พิมพ์ชื่อภาษาอังกฤษของกระดูก<b class="rd">สีแดง</b> · ติดตรงไหนกด <b>ใบ้</b>' : `<b>${esc(b.th)}</b> · ${esc(b.hint)}`;
  $$('#kb [data-k]').forEach(k => k.classList.toggle('nx', r === 1 && !G.done && k.dataset.k === L[n]));
}
function flashKey(ch, cls) { const k = $(`#kb [data-k="${ch}"]`); if (!k) return; k.classList.remove('ok', 'ng'); void k.offsetWidth; k.classList.add(cls); }
function markMiss() { (G.miss[G.cur] = G.miss[G.cur] || new Set()).add(G.round); }
function key(ch) {
  if (!G || G.busy || G.done || typeof ch !== 'string') return;
  const L = lettersOf(G.cur), want = L[G.typed.length];
  if (ch === 'HINT') { markMiss(); G.typed += want; G.keys++; flashKey(want, 'ng'); sTick(); return after(); }
  if (ch === 'SKIP') { markMiss(); G.typed = L; G.keys++; return after(); }
  ch = ch.toLowerCase(); if (!/^[a-z]$/.test(ch)) return;   // ช่องว่าง ตัวเลข เครื่องหมาย → ไม่นับ ไม่ถือว่าผิด
  G.keys++;
  if (ch === want) { G.ok++; G.wOk++; G.typed += ch; G.wrong = 0; flashKey(ch, 'ok'); sTick(); return after(); }
  markMiss(); G.wrong++; flashKey(ch, 'ng'); sBad();
  const w = $('#word'); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake');
  if (G.wrong >= 3 && G.round > 1) toast('ติดอยู่ใช่ไหม? กด "ใบ้" เพื่อดูตัวอักษรถัดไป');
}
function after() {
  const L = lettersOf(G.cur);
  if (G.typed.length < L.length) return renderHud();
  G.done = true; G.ms += performance.now() - G.qt; G.chars += G.wOk; sDone(); renderHud();   // wpm นับเฉพาะตัวที่พิมพ์เองถูก ไม่นับที่ใบ้/ข้าม
  clearTimeout(G.tm); G.tm = setTimeout(next, G.round === 3 ? 1500 : 950);
}
function next() {
  if (!G || !G.done || G.busy) return; clearTimeout(G.tm);
  G.i++; if (G.i < G.order.length) return ask();
  G.ri++; if (G.ri < G.rounds.length) return startRound();
  finish();
}
let toastT = 0;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2400); }

// แป้นพิมพ์บนจอ + แป้นพิมพ์จริง
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
$('#kb').innerHTML = ROWS.map(r => `<div class="kr">${[...r].map(c => `<button data-k="${c}">${c}</button>`).join('')}</div>`).join('') + `<div class="kr"><button data-k="HINT" class="w hint">ใบ้</button><button data-k=" " class="sp">space</button><button data-k="SKIP" class="w skip">ข้าม</button></div>`;
$('#kb').addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); key(b.dataset.k); });
addEventListener('keydown', e => {
  if (document.body.dataset.scr !== 'play' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!$('#lock').hidden) return;
  const k = e.key.toLowerCase();
  if (!$('#inter').hidden && (k === 'enter' || k === ' ')) { e.preventDefault(); $('#go').click(); return; }
  if (G && G.done && k === 'enter') { e.preventDefault(); clearTimeout(G.tm); next(); return; }
  if (k === 'tab') { e.preventDefault(); key('HINT'); return; }
  if (e.repeat) return;   // กดค้าง ไม่นับซ้ำ
  // แป้นภาษาไทยเปิดอยู่ → ใช้ตำแหน่งปุ่มจริง (e.code) แทน
  const m = /^Key([A-Z])$/.exec(e.code || '');
  if (m && !/^[a-z]$/i.test(e.key)) { e.preventDefault(); key(m[1].toLowerCase()); return; }
  if (e.key.length === 1) { e.preventDefault(); key(k); }
});
$('#word').addEventListener('click', () => { if (G && G.done) { clearTimeout(G.tm); next(); } });
$('#quit').onclick = () => { if (G && confirm('ออกจากเลเวลนี้? ความคืบหน้ารอบนี้จะไม่ถูกบันทึก')) { clearTimeout(G.tm); G = null; renderHome(); screen('home'); $('#tsub').textContent = 'ชื่อกระดูก'; } };

// ---------- สรุปผล ----------
function finish() {
  const lv = G.lv, ids = G.ids, last = G.rounds[G.rounds.length - 1];
  const clean = ids.filter(id => !(G.miss[id] && G.miss[id].has(last))).length, recall = Math.round(clean / ids.length * 100);
  const acc = G.keys ? Math.round(G.ok / G.keys * 100) : 100, wpm = G.ms ? Math.round(G.chars / 5 / (G.ms / 60000)) : 0;
  // ทวนตามช่วงเวลา: ขยับขั้น (n) เฉพาะเมื่อกลับมาทวนตอนถึงวันแล้วและผ่าน ≥80% · เล่นซ้ำก่อนถึงวันไม่ยืดช่วง
  const prev = SAVE[lv.id], now = Date.now(), reviewed = !!(prev && daysTo(prev.due) <= 0), pass = recall >= 80;
  const n = !prev ? 1 : reviewed ? (pass ? (prev.n | 0) + 1 : 1) : (prev.n || 1);
  const due = !pass ? sod(now) + DAY : (prev && !reviewed) ? Math.min(prev.due, sod(now) + INT[Math.min(n - 1, INT.length - 1)] * DAY) : sod(now) + INT[Math.min(n - 1, INT.length - 1)] * DAY;
  const runStars = 1 | (clean === ids.length ? 2 : 0) | (reviewed ? 4 : 0);
  const stars = runStars | (prev ? prev.stars & 6 : 0);
  SAVE[lv.id] = { n, last: now, due, stars, best: { recall: Math.max(recall, prev?.best?.recall || 0), wpm: Math.max(wpm, prev?.best?.wpm || 0) } }; persist();
  const st = id => { const m = G.miss[id]; if (!m || !m.size) return ['ครั้งแรก', 'ok']; if (m.has(last)) return [`ยังผิดในรอบ${lv.speed ? 'นี้' : 'สุดท้าย'} · ทวนอีกครั้ง`, 'ng']; return [`ผิดรอบ ${[...m].sort().join(', ')} · แก้ได้รอบ 3`, 'fx']; };
  const date = new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' }), i = LEVELS.indexOf(lv), nx = LEVELS[i + 1];
  $('#res').innerHTML = `<div class="wrap"><div class="kick">${esc(lv.t)} · ผ่านแล้ว · ${date}</div>
  <h1>ตอนนี้คุณบอกชื่อกระดูก${lv.near === 'skull' ? 'ของกะโหลก' : ''}ได้ ${ids.length} ชื่อ จากหลายมุมมอง</h1>
  <div class="stats"><div><small>จำได้ถูกใน${lv.speed ? 'รอบนี้' : 'รอบสุดท้าย'}</small><b>${recall}%</b></div><div><small>ทวนครั้งถัดไป</small><b>${dueTxt(due)}</b></div><div><small>ความเร็ว · ความแม่น</small><b>${wpm} <i>wpm</i> · ${acc}%</b></div></div>
  <ul class="stars"><li class="on"><i>★</i>ผ่านเลเวล</li><li class="${runStars & 2 ? 'on' : ''}"><i>★</i>${lv.speed ? 'ไม่ผิดเลยสักชิ้น' : 'รอบ 3 ไม่ผิดเลย'}</li><li class="${stars & 4 ? 'on' : ''}"><i>★</i>กลับมาทวนอีกวัน <small>(ทวนครั้งถัดไป${dueTxt(due)})</small></li></ul>
  <h4>ชื่อที่ทำได้</h4><div class="cards">${ids.map(id => { const b = BONES[id], [t, c] = st(id); return `<div class="card ${c}"><b>${esc(b.ans)}</b><span>${esc(b.th)}</span><small>${esc(t)}</small></div>`; }).join('')}</div>
  <h4>มุมข้อสอบ</h4><ul class="exam">${ids.map(id => `<li><b>${esc(cap(BONES[id].ans))}:</b> ${esc(BONES[id].exam)}</li>`).join('')}</ul>
  <div class="acts"><button class="pri" data-lv="${lv.id}">เล่นอีกครั้ง</button>${nx ? `<button class="pri2" data-lv="${nx.id}">เลเวลถัดไป →</button>` : ''}<button id="toHome">เลือกเลเวล</button></div>
  <h4>ทุกเลเวล</h4>${levelCards(lv.id)}</div>`;
  $('#toHome').onclick = () => { renderHome(); screen('home'); };
  G = null; screen('res'); $('#tsub').textContent = 'สรุปผล';
}

// ---------- เริ่ม ----------
$('#back').addEventListener('click', () => { try { sessionStorage.setItem('pa-go', '#sec/all'); } catch (e) { } });
renderHome(); screen('home');
window.__train = { get G() { return G; }, startLevel, key, finish, loadModel, get M() { return M; }, C, SAVE, next, shot: () => { draw(performance.now()); return cv.toDataURL('image/jpeg', .85); } };
if (window.HN_SPLASH) { window.HN_SPLASH.step(85); requestAnimationFrame(() => requestAnimationFrame(() => window.HN_SPLASH.ready())); }
