// Pyukt Guitar · holographic 3D layer (three.js)
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const CY = 0x5eeaff, AMBER = 0xffb547, RED = 0xff4d6d;
const SCALE = 26, NFRET = 15;
const fx = n => SCALE * (1 - Math.pow(2, -n / 12));        // fret position
const sz = s => (s - 2.5) * 0.62;                           // string 0..5 (low E → high e)

function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const GLOW = glowTex();

function buildNeck() {
  const g = new THREE.Group();
  const lm = c => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: .55 });
  const L = fx(NFRET), W = 2 * sz(5) + .5;
  // board outline + depth (wire box)
  const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(L + 1, .35, W)), lm(CY));
  box.position.set(L / 2 - .5, -.25, 0); g.add(box);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(L + 1, W), new THREE.MeshBasicMaterial({ color: 0x0a3550, transparent: true, opacity: .35, side: THREE.DoubleSide }));
  plane.rotation.x = -Math.PI / 2; plane.position.set(L / 2 - .5, -.06, 0); g.add(plane);
  // frets
  const fp = [];
  for (let n = 0; n <= NFRET; n++) { const x = fx(n); fp.push(x, 0, -W / 2, x, 0, W / 2); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
  const frets = new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ color: CY, transparent: true, opacity: .8 })); g.add(frets);
  // nut
  const nut = new THREE.Mesh(new THREE.BoxGeometry(.18, .2, W), new THREE.MeshBasicMaterial({ color: 0xe6fbff }));
  nut.position.set(-.09, .05, 0); g.add(nut);
  // inlays
  [3, 5, 7, 9, 12, 15].forEach(n => {
    const x = (fx(n - 1) + fx(n)) / 2, zs = n === 12 ? [-.62, .62] : [0];
    zs.forEach(z => { const m = new THREE.Mesh(new THREE.CircleGeometry(.14, 24), new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: .55 }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, -.04, z); g.add(m); });
  });
  // strings (as animated lines)
  const strings = [];
  for (let s = 0; s < 6; s++) {
    const N = 80, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = -0.2 + (L + .4) * i / (N - 1); pos[i * 3 + 1] = .12; pos[i * 3 + 2] = sz(s); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xcfefff, transparent: true, opacity: .55 + s * .05 }));
    line.userData = { amp: 0, N, L }; g.add(line); strings.push(line);
  }
  const dots = new THREE.Group(); g.add(dots);
  g.position.x = -L / 2;
  return { g, strings, dots };
}

function noteDot(x, z, color, label) {
  const grp = new THREE.Group();
  const s = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 16), new THREE.MeshBasicMaterial({ color }));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(1.3, 1.3, 1);
  grp.add(s, halo);
  // light beam
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.6, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .35 }));
  beam.position.y = .8; grp.add(beam);
  if (label) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g2 = c.getContext('2d');
    g2.fillStyle = '#012029'; g2.font = 'bold 40px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(label, 32, 34);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sp.scale.set(.32, .32, 1); sp.position.y = .02; grp.add(sp);
  }
  grp.position.set(x, .32, z); grp.userData.t = 0;
  return grp;
}

function setChord(neck, pos, rootPc) {
  const TUNE = [40, 45, 50, 55, 59, 64];
  neck.dots.clear();
  if (!pos) return;
  const [frets, fingers, base] = pos;
  frets.forEach((f, s) => {
    if (f < 0) { // X marker
      const m = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, .5), new THREE.MeshBasicMaterial({ color: RED }));
      const m2 = m.clone(); m.rotation.y = Math.PI / 4; m2.rotation.y = -Math.PI / 4;
      const x = new THREE.Group(); x.add(m, m2); x.position.set(-.7, .15, sz(s)); neck.dots.add(x); return;
    }
    const abs = f === 0 ? 0 : f + base - 1, pc = (TUNE[s] + abs) % 12, col = pc === rootPc ? RED : CY;
    if (abs === 0) { const r = new THREE.Mesh(new THREE.TorusGeometry(.16, .035, 8, 24), new THREE.MeshBasicMaterial({ color: col }));
      r.rotation.y = Math.PI / 2; r.position.set(-.7, .2, sz(s)); neck.dots.add(r); return; }
    const x = (fx(abs - 1) + fx(abs)) / 2;
    neck.dots.add(noteDot(x, sz(s), col, fingers[s] ? String(fingers[s]) : ''));
  });
}

function pluck(neck, s, a = .18) { if (neck.strings[s]) neck.strings[s].userData.amp = a; }

function animStrings(neck, t) {
  neck.strings.forEach((ln, s) => {
    const u = ln.userData; if (u.amp < .001) { if (u.amp) { u.amp = 0; } }
    const p = ln.geometry.attributes.position.array;
    for (let i = 0; i < u.N; i++) { const k = i / (u.N - 1); p[i * 3 + 1] = .12 + u.amp * Math.sin(Math.PI * k) * Math.sin(t * (40 + s * 9)); }
    ln.geometry.attributes.position.needsUpdate = true; u.amp *= .955;
    ln.material.color.setHex(u.amp > .01 ? CY : 0xcfefff);
  });
  neck.dots.children.forEach(d => { if (d.userData.t !== undefined) { d.userData.t += .05; const k = Math.min(1, d.userData.t); d.scale.setScalar(.2 + .8 * (1 - Math.pow(1 - k, 3))); } });
}

// ---------- background scene ----------
function initBG(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x03070d, .028);
  const cam = new THREE.PerspectiveCamera(42, 1, .1, 200); cam.position.set(0, 7, 16);
  // particles
  const N = 2400, pp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - .5) * 90; pp[i * 3 + 1] = (Math.random() - .5) * 50; pp[i * 3 + 2] = (Math.random() - .5) * 90; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: CY, size: .12, transparent: true, opacity: .7, map: GLOW, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(pts);
  // floor grid
  const grid = new THREE.GridHelper(120, 60, CY, 0x0b3a52); grid.position.y = -5; grid.material.transparent = true; grid.material.opacity = .25; scene.add(grid);
  // holo rings
  const rings = new THREE.Group();
  [5.5, 6.4, 7.6].forEach((rad, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(rad, .02 + i * .01, 6, 120, Math.PI * (1.2 + i * .3)), new THREE.MeshBasicMaterial({ color: i === 1 ? AMBER : CY, transparent: true, opacity: .45 }));
    m.rotation.x = Math.PI / 2; m.userData.sp = (i % 2 ? -1 : 1) * (.002 + i * .0015); rings.add(m);
  });
  rings.position.set(6, -4.9, -4); scene.add(rings);
  // neck
  const neck = buildNeck(); neck.g.rotation.set(.45, -.5, .12); neck.g.position.set(1.5, 0, -2); neck.g.scale.setScalar(.9);
  const holder = new THREE.Group(); holder.add(neck.g); holder.position.set(3, -.6, 0); scene.add(holder);
  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
  addEventListener('deviceorientation', e => { if (e.gamma != null) { tx = e.gamma / 60; ty = (e.beta - 45) / 90; } });
  let scrollY = 0, camZ = 16, lookY = 0; addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });
  function size() { const w = innerWidth, h = innerHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const narrow = w < 760; holder.position.set(narrow ? -1.5 : 4, -.6, 0); camZ = narrow ? 36 : 16; lookY = narrow ? -15 : 0; neck.g.position.x = narrow ? -fx(NFRET) / 2 : 1.5; scene.fog.density = narrow ? .012 : .028; }
  addEventListener('resize', size); size();
  const clock = new THREE.Clock();
  (function loop() {
    const t = clock.getElapsedTime();
    mx += (tx - mx) * .05; my += (ty - my) * .05;
    cam.position.set(mx * 4, 7 - my * 3 - scrollY * .004, camZ); cam.lookAt(0, lookY - scrollY * .004, 0);
    holder.rotation.y = Math.sin(t * .25) * .25 + mx * .4; holder.rotation.x = my * .2;
    holder.position.y += (Math.sin(t * .8) * .004);
    pts.rotation.y = t * .015; rings.children.forEach(m => m.rotation.z += m.userData.sp);
    animStrings(neck, t);
    r.render(scene, cam); requestAnimationFrame(loop);
  })();
  return neck;
}

// ---------- chord viewer (orbitable) ----------
function viewer(el) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2));
  el.appendChild(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 100);
  const neck = buildNeck(); scene.add(neck.g);
  neck.g.position.x = -fx(5) / 2 - .5;   // focus on first frets
  let yaw = -.35, pitch = .75, dist = 9, drag = null, auto = true, alive = true;
  el.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, yaw, pitch]; auto = false; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!drag) return; yaw = drag[2] + (e.clientX - drag[0]) * .008; pitch = Math.max(.1, Math.min(1.4, drag[3] + (e.clientY - drag[1]) * .006)); });
  el.addEventListener('pointerup', () => drag = null);
  el.addEventListener('wheel', e => { e.preventDefault(); dist = Math.max(5, Math.min(18, dist + e.deltaY * .01)); }, { passive: false });
  function size() { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(el); size();
  const clock = new THREE.Clock();
  (function loop() {
    if (!alive) return;
    const t = clock.getElapsedTime(); if (auto) yaw = -.35 + Math.sin(t * .4) * .35;
    cam.position.set(Math.sin(yaw) * dist * Math.cos(pitch), Math.sin(pitch) * dist, Math.cos(yaw) * dist * Math.cos(pitch)); cam.lookAt(0, 0, 0);
    animStrings(neck, t); r.render(scene, cam); requestAnimationFrame(loop);
  })();
  return { set: (pos, pc) => setChord(neck, pos, pc), pluck: (s, a) => pluck(neck, s, a), destroy() { alive = false; r.dispose(); r.domElement.remove(); } };
}

let bgNeck = null;
try { bgNeck = initBG(document.getElementById('bg3d')); } catch (e) { console.warn('3D off', e); }
window.HUD3D = {
  viewer,
  chord: (pos, pc) => bgNeck && setChord(bgNeck, pos, pc),
  pluck: (s, a) => bgNeck && pluck(bgNeck, s, a)
};
window.dispatchEvent(new Event('hud3d-ready'));
