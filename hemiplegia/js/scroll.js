/**
 * scroll.js - page position for the talk. The browser never scrolls: only the on-screen buttons and the
 * Left / Right arrow keys change page, so a wheel, a swipe, the address bar or full screen cannot move it.
 *
 *   const scroll = createScroll({ scenes: [{ id: 'intro' }, ...] });
 *   scroll.next() / prev()             neighbouring page; quick presses add up, and turning back halfway is smooth
 *   scroll.goTo(id | index, { immediate })
 *   scroll.tick(now)                   advance one frame; true if something changed
 *   scroll.state                       { progress, target 0..1, index, stop, stops, reduced, scenes[] { id, index, progress, active } }
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const KEEP = 'hemi-page';       // a reload in the middle of the talk stays on the same page

export function createScroll({ scenes, onChange, pace = 0.3 }) {
  const n = scenes.length, last = n - 1;
  const state = { progress: 0, target: 0, index: 0, stop: 0, stops: n, reduced: false, scenes: scenes.map((s, index) => ({ id: s.id, index, progress: 0, active: false })) };
  let page = 0, pos = 0, speed = 0, lastNow = 0, dirty = true;
  try { page = pos = clamp(Math.round(+sessionStorage.getItem(KEEP)) || 0, 0, last); } catch { /* storage blocked */ }

  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const readMotion = () => { state.reduced = media.matches; dirty = true; onChange?.(); };
  media.addEventListener('change', readMotion); state.reduced = media.matches;

  function publish() {
    const at = pos + 0.5;       // a page rests in the middle of its own stretch
    state.progress = at / n; state.target = (page + 0.5) / n;
    state.index = state.stop = clamp(Math.round(pos), 0, last);
    state.scenes.forEach((s, i) => { s.progress = clamp(at - i); s.active = i === state.index; });
  }
  function goTo(where, { immediate = false } = {}) {
    const i = typeof where === 'string' ? scenes.findIndex((s) => s.id === where) : where;
    if (!(i >= 0 && i <= last)) return;
    page = i; dirty = true;
    if (immediate) { pos = page; speed = 0; }
    try { sessionStorage.setItem(KEEP, page); } catch { /* storage blocked */ }
    onChange?.();
  }
  // Critically damped spring: starts and stops softly, never overshoots, keeps its speed when the target changes.
  function tick(now) {
    const dt = clamp((now - lastNow) / 1000, 0, 0.1); lastNow = now;
    if (state.reduced) { pos = page; speed = 0; }
    if (pos === page) { if (!dirty) return false; dirty = false; publish(); return true; }
    const w = 2 / pace, x = pos - page, e = Math.exp(-w * dt), q = (speed + w * x) * dt;
    pos = page + (x + q) * e; speed = (speed - w * q) * e;
    if (Math.abs(pos - page) < 0.002 && Math.abs(speed) < 0.02) { pos = page; speed = 0; }
    dirty = false; publish(); return true;
  }

  const step = (by) => goTo(clamp(page + by, 0, last));
  addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    if (!e.repeat) step(by);     // holding the key down is still one page
  });

  publish();
  return { state, tick, goTo, next: () => step(1), prev: () => step(-1) };
}
