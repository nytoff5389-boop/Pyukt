// Loader, navigation, first-visit hint, presenter helpers, patient left/right marker, failure notice.
// Publishes: ctx.shared.onProgress(0..1), ctx.shared.onReady(), ctx.shared.introDone (true once the curtain has gone),
// ctx.shared.chrome = { top, bottom } px kept by the controls; same values as CSS --chrome-top / --chrome-bottom on <html>.
import { BEATS, at, clamp } from '../context.js';

const UI = {   // interface words only; the talk itself lives in content.js (content.ui may override any of these)
  nav: 'ฉากของงานนำเสนอ', menu: 'เปิดเมนูฉาก', close: 'ปิดเมนู', full: 'เต็มจอ (F)', unfull: 'ออกจากเต็มจอ (F)',
  scroll: 'เลื่อนลง', swipe: 'ปัดขึ้น', loading: 'กำลังโหลด', slow: 'เน็ตช้ากว่าปกติ รออีกนิด หรือลองโหลดใหม่',
  noModel: 'โหลดภาพ 3 มิติไม่สำเร็จ ยังอ่านเนื้อหาได้ครบ', noGl: 'เครื่องนี้แสดงภาพ 3 มิติไม่ได้ ยังอ่านเนื้อหาได้ครบ',
  prev: 'ฉากก่อนหน้า', next: 'ฉากถัดไป', retry: 'ลองใหม่', dismiss: 'ปิดข้อความ', left: 'ซ้าย', right: 'ขวา', patient: 'ผู้ป่วย', leftFull: 'ซ้ายของผู้ป่วย', rightFull: 'ขวาของผู้ป่วย',
};
const HALF = 'M160 46C151 18 117 14 105 38C80 24 50 42 56 70C28 74 18 106 37 125C16 145 28 180 57 180C64 207 97 214 113 198C126 214 151 212 160 194Z';
const FOLDS = 'M88 57C99 66 91 80 106 86M54 98C70 92 78 106 92 101M122 60C133 68 124 82 139 90M46 150C60 142 70 154 80 146M88 183C90 172 101 172 104 164';
const half = (side) => `<g class="ld-half ld-${side}"${side === 'nap' ? ' transform="matrix(-1 0 0 1 320 0)"' : ''}>
  <path class="ld-skin" d="${HALF}"/><path class="ld-shade" clip-path="url(#ld-clip)" d="M10 142C36 176 92 188 160 172V230H10Z"/><path class="ld-rim" d="${HALF}"/><path class="ld-shine" d="M44 114C38 100 46 88 57 85"/><path class="ld-fold" d="${FOLDS}"/></g>`;
// Seen from the front, so the patient's LEFT half (the one that dozes) is on the viewer's right.
const BRAIN = `<svg class="ld-brain" viewBox="0 0 320 232" aria-hidden="true"><clipPath id="ld-clip"><path d="${HALF}"/></clipPath>${half('up')}${half('nap')}
  <path class="ld-out" d="M160 46C157 66 163 84 160 112"/>
  <ellipse class="ld-eye" cx="130" cy="136" rx="7" ry="9"/><g class="ld-eye2"><ellipse class="ld-eye" cx="190" cy="136" rx="7" ry="9"/></g><path class="ld-out ld-shut" d="M180 135Q190 144 200 135"/>
  <ellipse class="ld-blush" cx="112" cy="153" rx="10" ry="6"/><ellipse class="ld-blush" cx="208" cy="153" rx="10" ry="6"/>
  <path class="ld-out ld-mouth" d="M150 149Q160 160 170 149"/>
  <g class="ld-z"><path d="M276 34h19l-19 21h19"/><path d="M306 2h13l-13 15h13"/></g></svg>`;
const WAVE = (() => { let d = 'M0 0V40'; for (let i = 0; i < 9; i++) d += `q${100 / 9 / 2} ${i % 2 ? 30 : 44} ${100 / 9} 0`; return d + 'V0'; })();
const wave = (c) => `<svg class="ld-wave ${c}" viewBox="0 0 100 66" preserveAspectRatio="none" aria-hidden="true"><path d="${WAVE}"/></svg>`;

const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const button = (cls, label, html = '') => { const b = el('button', cls, html); b.type = 'button'; b.setAttribute('aria-label', label); return b; };
// A mouse click must not leave focus behind, or the presenter's next Space would press the button again.
const onTap = (b, fn) => b.addEventListener('click', (e) => { if (e.detail) b.blur(); fn(e); });
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k) { try { localStorage.setItem(k, '1'); } catch { /* private mode */ } } };

export function create(ctx) {
  const T = { ...UI, ...ctx.content.ui }, { meta, scenes } = ctx.content, root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const direct = new URLSearchParams(location.search).has('beat');
  const ui = ctx.layer('chrome');
  const reload = () => location.reload();

  /* ---------- loader ---------- */
  const ld = el('div', 'loader', `<div class="ld-line"><svg aria-hidden="true"><path class="a"/><path class="b"/><path class="c"/></svg></div>
    <div class="ld-mid">${BRAIN}<div class="ld-text"><span class="ld-name"></span><span class="ld-num">0</span></div>
    <div class="ld-slow" role="status" hidden><p></p></div></div>${wave('w2')}${wave('w1')}`);
  ld.setAttribute('role', 'progressbar'); ld.setAttribute('aria-label', T.loading);
  ld.setAttribute('aria-valuemin', 0); ld.setAttribute('aria-valuemax', 100);
  ld.querySelector('.ld-name').textContent = meta.titleTh;
  const slow = ld.querySelector('.ld-slow'), num = ld.querySelector('.ld-num'), paths = [...ld.querySelectorAll('.ld-line path')];
  slow.querySelector('p').textContent = T.slow;
  const again = button('ch-pill', T.retry, T.retry); onTap(again, reload); slow.append(again);
  ctx.stage.append(ld);
  let got = 0, shown = 0, ready = false, drawn = false, over = false, lastT = performance.now(), lastNews = lastT;

  function drawLine() {
    const w = ctx.stage.clientWidth, y = 110, loop = w > 700 ? 1 : 0.55;
    const curl = (x) => `L${x} ${y}C${x + 56 * loop} ${y} ${x + 64 * loop} ${y - 74 * loop} ${x + 22 * loop} ${y - 74 * loop}C${x - 20 * loop} ${y - 74 * loop} ${x - 12 * loop} ${y} ${x + 44 * loop} ${y}`;
    const d = `M-20 ${y}${w > 560 ? curl(w * 0.16) + curl(w * 0.8) : ''}L${w + 20} ${y}`;
    paths.forEach((p) => { p.setAttribute('d', d); p.setAttribute('pathLength', 1); });
  }
  drawLine();
  function run(now) {
    if (over) return;
    const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    // 88% is the download; unpacking and shader work creep through the rest, only onReady finishes it
    const creep = 0.1 * (1 - Math.exp(-(now - lastNews) / 6000));
    const goal = ready && drawn ? 1 : got * 0.88 + creep;
    shown = Math.max(shown, shown + Math.min(dt * 1.3, (goal - shown) * (1 - Math.exp(-dt * 7)) + (goal === 1 ? dt * 0.15 : 0)));
    shown = Math.min(1, shown);
    paths[2].style.strokeDashoffset = 1 - shown;
    const n = Math.round(shown * 100);
    if (num.textContent !== String(n)) { num.textContent = n; ld.setAttribute('aria-valuenow', n); }
    if (!ready && now - lastNews > 20000 && slow.hidden) slow.hidden = false;
    if (shown >= 1) { over = true; wake(); } else requestAnimationFrame(run);
  }
  function wake() {
    ld.classList.add('awake');
    setTimeout(lift, calm ? 200 : 620);
  }
  function lift() {
    over = true; slow.hidden = true;
    ld.classList.add(calm || direct ? 'fade' : 'lift');
    ui.classList.add('on'); ctx.shared.introDone = true; ctx.invalidate();
    setTimeout(() => ld.remove(), calm || direct ? 350 : 1300);
  }
  requestAnimationFrame(run);
  ctx.shared.introDone = false;
  ctx.shared.onProgress = (p) => { if (p > got) { got = clamp(p); lastNews = performance.now(); slow.hidden = true; } };
  ctx.shared.onReady = () => {
    ready = true; ctx.invalidate();
    setTimeout(() => { drawn = true; if (direct) lift(); }, direct ? 400 : 1500);   // even if no frame is ever drawn
    if (ctx.tier === 'none') notice(T.noGl); else if (!ctx.brain) notice(T.noModel);
  };

  /* ---------- failure notice: a strip, never a wall ---------- */
  function notice(text) {
    const n = el('div', 'ch-notice', '<p></p>'); n.setAttribute('role', 'alert');
    n.firstChild.textContent = text;
    const r = button('ch-pill', T.retry, T.retry), x = button('ch-x', T.dismiss, CROSS);
    onTap(r, reload); onTap(x, () => n.remove());
    n.append(r, x); ui.append(n);
  }

  /* ---------- navigation ---------- */
  const starts = scenes.map((s) => at(s.id)), counts = scenes.map((s) => s.beats.length);
  const go = (i) => ctx.scroll?.goTo(BEATS[starts[i]].id);
  const nav = el('nav', 'ch-nav'); nav.setAttribute('aria-label', T.nav);
  const segs = scenes.map((s, i) => {
    const b = button('ch-seg', `${i + 1}. ${s.title}`, '<span class="ch-name"></span><span class="ch-bar"><i></i></span>');
    b.style.flexGrow = counts[i]; b.querySelector('.ch-name').textContent = s.title;
    onTap(b, () => go(i)); nav.append(b);
    return { b, fill: b.querySelector('i') };
  });
  const tools = el('div', 'ch-tools');
  const menuBtn = button('ch-btn ch-menu', T.menu, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h8"/></svg>');
  menuBtn.setAttribute('aria-haspopup', 'dialog'); menuBtn.setAttribute('aria-expanded', 'false');

  const panel = el('div', 'ch-panel'); panel.inert = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', T.nav);
  const closeBtn = button('ch-btn ch-close', T.close, CROSS), list = el('ol', 'ch-list');
  const items = scenes.map((s, i) => {
    const li = el('li', ''), b = button('ch-item', s.title, '<span class="n"></span><span class="t"></span>');
    b.querySelector('.n').textContent = i + 1; b.querySelector('.t').textContent = s.title;
    onTap(b, () => { openMenu(false); go(i); }); li.append(b); list.append(li);
    return b;
  });
  panel.append(closeBtn, list);
  let menuOpen = false;
  function openMenu(v) {
    if (v === menuOpen) return;
    menuOpen = v; panel.inert = !v; panel.classList.toggle('open', v); menuBtn.setAttribute('aria-expanded', String(v));
    nav.inert = tools.inert = steps.inert = v;
    if (v) (items[scene] ?? closeBtn).focus({ preventScroll: true }); else menuBtn.focus({ preventScroll: true });
  }
  menuBtn.addEventListener('click', () => openMenu(true)); closeBtn.addEventListener('click', () => openMenu(false));
  for (const type of ['wheel', 'touchmove']) panel.addEventListener(type, (e) => { if (list.scrollHeight <= list.clientHeight || !list.contains(e.target)) e.preventDefault(); }, { passive: false });
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') openMenu(false);
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], all = [closeBtn, ...items], here = all.indexOf(document.activeElement);
    if (step || e.key === 'Tab') { all[(here + (step ?? (e.shiftKey ? -1 : 1)) + all.length) % all.length].focus(); e.preventDefault(); }
    if (e.key !== 'Enter' && e.key.toLowerCase() !== 'f') e.stopPropagation();        // arrows and Space belong to the menu, not the page
  });

  /* ---------- full screen ---------- */
  const canFull = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const toggleFull = () => {
    if (!canFull) return;
    const p = isFull() ? (document.exitFullscreen ?? document.webkitExitFullscreen).call(document) : (root.requestFullscreen ?? root.webkitRequestFullscreen).call(root);
    p?.catch?.(() => {});
  };
  if (canFull) {
    const b = button('ch-btn ch-full', T.full, '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="in" d="M4 9V4h5M20 15v5h-5M20 9V4h-5M4 15v5h5"/><path class="ex" d="M9 4v5H4M15 20v-5h5M15 4v5h5M9 20v-5H4"/></svg>');
    onTap(b, toggleFull); tools.append(b);
    const sync = () => { b.classList.toggle('is', isFull()); b.setAttribute('aria-label', isFull() ? T.unfull : T.full); wakeCursor(); };
    document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync);
  }
  tools.append(menuBtn);
  let idle = 0;   // in full screen the pointer and the button step aside while the presenter talks
  const wakeCursor = () => { clearTimeout(idle); root.classList.remove('ch-idle'); if (isFull()) idle = setTimeout(() => root.classList.add('ch-idle'), 2500); };
  addEventListener('pointermove', wakeCursor, { passive: true });
  addEventListener('keydown', (e) => {
    if (e.code !== 'KeyF' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
    toggleFull();      // by key position, so it also works on a Thai keyboard layout
  });

  /* ---------- edge taps: listened for, not covered, so swipes, links and text selection keep working ---------- */
  let down = null;
  addEventListener('pointerdown', (e) => { down = e.isPrimary && e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY, t: e.timeStamp, s: scrollY } : null; }, { passive: true });
  addEventListener('click', (e) => {
    const d = down; down = null;
    if (!d || menuOpen || !ctx.shared.introDone || e.timeStamp - d.t > 350 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || Math.abs(scrollY - d.s) > 4) return;
    if (e.target.closest?.('a,button,input,video,audio,summary,[role=button]') || String(getSelection())) return;
    const x = e.clientX / innerWidth;
    if (x > 0.88) ctx.scroll?.next(); else if (x < 0.08) ctx.scroll?.prev();
  });

  /* ---------- first-visit hint ---------- */
  let hint = null;
  if (!store.get('hemi-hint') && !direct) {
    const touch = matchMedia('(pointer: coarse)').matches;
    hint = button(`ch-hint${touch ? ' swipe' : ''}`, touch ? T.swipe : T.scroll, '<span></span><svg viewBox="0 0 30 46" aria-hidden="true"><path d="M15 3C7 9 23 14 15 21C8 27 16 33 15 42M5 32L15 43L25 32"/></svg>');
    hint.firstChild.textContent = touch ? T.swipe : T.scroll;
    onTap(hint, () => ctx.scroll?.next()); ui.append(hint);
  }

  /* ---------- patient left / right ---------- */
  const lr = el('div', 'ch-lr', `<span class="s"><b></b><em></em></span><span class="mid"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 3L3 10L10 17"/></svg><i></i><small></small><i></i><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M2 3L9 10L2 17"/></svg></span><span class="s"><em></em><b></b></span>`);
  lr.querySelector('small').textContent = T.patient; lr.setAttribute('role', 'img');
  const [sideA, sideB] = lr.querySelectorAll('.s');
  let facing = 0, want = false, swap = 0;
  const from = at('symptoms'), to = at('sources');
  function putSides(s) {          // s = +1: patient's left is on the right of the screen (seen from the front)
    const L = [T.left, 'L'], R = [T.right, 'R'], a = s > 0 ? R : L, b = s > 0 ? L : R;
    for (const [n, v] of [[sideA, a], [sideB, b]]) { n.querySelector('em').textContent = v[0]; n.querySelector('b').textContent = v[1]; }
    lr.setAttribute('aria-label', s > 0 ? `${T.rightFull} | ${T.leftFull}` : `${T.leftFull} | ${T.rightFull}`);
  }
  function compass() {            // runs after the frame, when the camera is final: x of its right axis = where world +X (patient's left) points
    ctx.camera.updateMatrixWorld();
    const x = ctx.camera.matrixWorld.elements[0], side = Math.abs(x) > (facing ? 0.3 : 0.42) ? Math.sign(x) : 0;
    const on = want && !!side;
    if (side && side !== facing) {
      const old = facing; facing = side; clearTimeout(swap); swap = 0;
      if (old && lr.classList.contains('on')) { lr.classList.remove('on'); swap = setTimeout(() => { swap = 0; putSides(facing); compass(); }, 180); return; }
      putSides(facing);
    } else if (!side) facing = 0;
    if (!swap || !on) lr.classList.toggle('on', on && !swap);
  }

  /* ---------- previous / next ---------- */
  const steps = el('div', 'ch-steps'), arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const back = button('ch-step', T.prev, arrow('M15 4.5L7.5 12L15 19.5')), count = el('span', 'ch-count'), ahead = button('ch-step ch-next', T.next, arrow('M9 4.5L16.5 12L9 19.5'));
  onTap(back, () => ctx.scroll?.prev()); onTap(ahead, () => ctx.scroll?.next());
  steps.append(back, count, ahead); let counted = -1;

  ui.append(lr, nav, tools, steps, panel);

  /* ---------- layout ---------- */
  let slim = false, scene = -1;
  function place() {
    const box = ctx.shared.textBox, { w, h, portrait } = ctx.view;
    if (portrait) {
      const free = ui.clientHeight || h;
      lr.style.top = `${Math.round(box?.h ? Math.min(free * 0.6, Math.max(free * 0.15, box.y - 46)) : free * 0.54)}px`;
    } else lr.style.top = '';
  }
  function resize({ w, h }) {
    slim = w < 900 || h < 520; ui.classList.toggle('slim', slim);
    if (!slim && menuOpen) openMenu(false);
    const top = slim ? 64 : 20, bottom = slim ? 68 : 76;
    ctx.shared.chrome = { top, bottom };
    root.style.setProperty('--chrome-top', `calc(${top}px + env(safe-area-inset-top))`);
    root.style.setProperty('--chrome-bottom', `calc(${bottom}px + env(safe-area-inset-bottom))`);
    if (!over) drawLine();
    place();
  }
  resize({ w: ctx.stage.clientWidth, h: ctx.stage.clientHeight });

  let frames = 0;
  return {
    resize,
    update(f) {
      if (!drawn && ready && ++frames >= 2) drawn = true;
      if (f.index !== counted) { counted = f.index; count.textContent = `${counted + 1}/${BEATS.length}`; back.disabled = !counted; ahead.disabled = counted === BEATS.length - 1; }
      const p = f.t + 0.5, now = scenes.findIndex((_, i) => f.index < starts[i] + counts[i]);
      segs.forEach(({ fill }, i) => { fill.style.transform = `scaleX(${clamp((p - starts[i]) / counts[i]).toFixed(4)})`; });
      if (now !== scene) {
        scene = now;
        segs.forEach(({ b }, i) => {
          b.classList.toggle('past', i < now); b.classList.toggle('now', i === now);
          for (const n of [b, items[i]]) if (i === now) n.setAttribute('aria-current', 'step'); else n.removeAttribute('aria-current');
        });
      }
      if (hint && ctx.shared.introDone && f.t > 0.3) { const h = hint; hint = null; store.set('hemi-hint'); h.classList.add('gone'); setTimeout(() => h.remove(), 400); }
      want = !!ctx.brain && f.beat.id !== 'cause-stroke-scan' && f.k > from - 0.4 && f.k < to - 0.6;
      queueMicrotask(() => { compass(); if (want) place(); });
      return ready && !drawn;
    },
  };
}
const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg>';
