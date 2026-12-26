/**
 * scroll.js - scrubbed scroll engine for one pinned stage. No dependencies.
 *
 *   import { createScroll, range } from './scroll.js';
 *
 *   const scroll = createScroll({
 *     track: document.querySelector('#track'),   // empty element in normal flow; its height is set here
 *     scenes: [
 *       { id: 'intro', length: 1.5, rest: 0 },   // length = screens of scrolling
 *       { id: 'cause', length: 3, rest: [0.3, 0.8] }, // several rest points = several beats
 *     ],
 *     onUpdate(state) { ... },                   // only when something changed
 *     onScene(scene, previous) { ... },          // active scene changed (previous is null the first time)
 *   });
 *
 * The page scrolls natively; nothing is hijacked. Put visuals in a separate position:fixed stage.
 *
 * OPTIONS (defaults)
 *   smoothing 0.16      seconds of lag for wheel/keyboard (time constant; 0 = none)
 *   touchSmoothing 0.07 same, after touch input (iOS momentum is already smooth)
 *   jumpDuration 1.8    seconds for a jump to the neighbouring rest point; long jumps take up to 2x
 *   settle 0.22         when scrolling stops within this many screens BEFORE a rest point (in the travel
 *                       direction) glide onto it; 0 = off
 *   keys true           Down/Right/PageDown/Space = next, Up/Left/PageUp/Shift+Space = previous, Home, End
 *   reducedMotion 'auto'  'auto' follows the OS setting live, or true / false
 *   autoRaf true        false: call scroll.tick(performance.now()) from your own render loop
 *
 * STATE (same object every time: read it, do not keep or change it)
 *   progress   0..1 over the whole page, smoothed
 *   target     0..1, where the scrollbar is
 *   index      active scene index
 *   scenes[]   { id, index, progress 0..1 inside the scene, active }
 *   stop       index of the nearest rest point; stops = how many there are
 *   reduced    true: progress only ever equals a rest point, so crossfade between states instead of moving
 *
 * METHODS
 *   next() prev()            neighbouring rest point; repeated calls queue up
 *   goTo(id | stopIndex, { immediate })   first rest point of a scene, or rest point by number
 *   tick(now)                advance one frame; true if the state changed
 *   refresh()                re-measure (resize and rotation are handled already)
 *   destroy()
 *
 * range(p, from, to) maps p to 0..1 between two points: range(scene.progress, 0.2, 0.5)
 */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);

export const range = (p, from, to) => clamp((p - from) / (to - from));

export function createScroll({
  track, scenes, onUpdate, onScene,
  smoothing = 0.16, touchSmoothing = 0.07, jumpDuration = 1.8, settle = 0.22,
  keys = true, reducedMotion = 'auto', autoRaf = true,
}) {
  if (!track || !scenes?.length) throw new Error('createScroll: track and scenes are required');

  // Positions are in "screens" (one screen = 100lvh), so nothing depends on the address bar.
  let total = 0;
  const list = scenes.map((s) => {
    const length = s.length ?? 1;
    const start = total;
    total += length;
    return { id: s.id, start, length, rests: [s.rest ?? 0.5].flat() };
  });
  const stops = list.flatMap((s, scene) =>
    s.rests.map((r) => ({ scene, at: s.start + clamp(r) * s.length }))).sort((a, b) => a.at - b.at);

  const state = {
    progress: 0, target: 0, index: -1, stop: 0, stops: stops.length, reduced: false,
    scenes: list.map((s, index) => ({ id: s.id, index, progress: 0, active: false })),
  };

  // 100lvh in px. window.innerHeight changes when the iOS address bar moves; this does not.
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none';
  document.body.append(probe);

  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const on = (el, type, fn, passive = true) => el.addEventListener(type, fn, { passive, signal: events.signal });

  let screen = 0;       // px per screen
  let current = 0;      // smoothed position, in screens
  let jump = null;      // { from, to, stop, t0, ms }
  let used = false;     // before the first input, follow instantly (covers scroll restoration on reload)
  let touching = false;
  let byTouch = false;
  let direction = 0;
  let lastTarget = 0;
  let lastWheel = -1e9;
  let settleTimer = 0;
  let raf = 0;
  let lastNow = 0;
  let dirty = true;

  const readTarget = () => clamp(window.scrollY / screen, 0, total);
  const write = (pos) => window.scrollTo({ top: pos * screen, behavior: 'instant' });
  const nearest = (pos) => stops.reduce((best, s, i) =>
    Math.abs(s.at - pos) < Math.abs(stops[best].at - pos) ? i : best, 0);

  function refresh() {
    const height = probe.offsetHeight || window.innerHeight;
    if (height === screen) return;
    const keep = screen ? (jump ? jump.to : lastTarget) : null;
    screen = height;
    track.style.height = `${Math.round((total + 1) * screen)}px`;
    if (keep !== null) {      // rotation or resize: stay on the same moment
      jump = null;
      write(keep);
      current = keep;
    }
    lastTarget = readTarget();
    dirty = true;
    wake();
  }

  function readMotion() {
    state.reduced = reducedMotion === 'auto' ? media.matches : !!reducedMotion;
    dirty = true;
    wake();
  }

  function publish() {
    const pos = state.reduced ? stops[nearest(current)].at : current;
    let index = list.findIndex((s) => pos < s.start + s.length);
    if (state.reduced) index = stops[nearest(current)].scene;
    if (index < 0) index = list.length - 1;
    state.progress = pos / total;
    state.target = (jump ? jump.to : lastTarget) / total;
    state.stop = nearest(pos);
    list.forEach((s, i) => {
      state.scenes[i].progress = clamp((pos - s.start) / s.length);
      state.scenes[i].active = i === index;
    });
    const previous = state.scenes[state.index] ?? null;
    const changed = index !== state.index;
    state.index = index;
    onUpdate?.(state);
    if (changed) onScene?.(state.scenes[index], previous);
  }

  function tick(now) {
    const dt = clamp((now - lastNow) / 1000, 0, 0.25);
    lastNow = now;
    const before = current;
    if (jump) {
      jump.t0 ??= now;
      const t = jump.ms ? clamp((now - jump.t0) / jump.ms) : 1;
      current = jump.from + (jump.to - jump.from) * ease(t);
      write(current);
      lastTarget = current;
      if (t === 1) jump = null;
    } else {
      const lag = state.reduced || !used ? 0 : byTouch ? touchSmoothing : smoothing;
      const gap = lastTarget - current;
      if (!lag || Math.abs(gap) * screen < 0.3) current = lastTarget;
      else current += gap * (1 - Math.exp(-dt / lag));   // same feel at 60 and 120 Hz
    }
    const changed = dirty || current !== before;
    dirty = false;
    if (changed) publish();
    return changed;
  }

  function wake() {
    if (!autoRaf || raf || events.signal.aborted) return;
    lastNow = performance.now();
    const loop = (now) => {
      tick(now);
      raf = jump || dirty || current !== lastTarget ? requestAnimationFrame(loop) : 0;
    };
    raf = requestAnimationFrame(loop);
  }

  function startJump(stop, seconds, immediate) {
    const to = stops[stop].at;
    const hops = Math.abs(to - current);
    const instant = immediate || state.reduced || hops * screen < 0.5;
    clearTimeout(settleTimer);
    used = true;
    jump = { from: current, to, stop, t0: null, ms: instant ? 0 : seconds * 1000 };
    wake();
  }

  function step(by) {
    let i;
    if (jump) i = jump.stop + by;
    else {
      const pos = lastTarget, tolerance = 0.03;
      i = by > 0
        ? stops.findIndex((s) => s.at > pos + tolerance)
        : stops.findLastIndex((s) => s.at < pos - tolerance);
      if (i < 0) i = by > 0 ? stops.length - 1 : 0;
    }
    startJump(clamp(i, 0, stops.length - 1), jumpDuration);
  }

  function goTo(where, { immediate = false } = {}) {
    let stop = where;
    if (typeof where === 'string') {
      const scene = list.findIndex((s) => s.id === where);
      stop = stops.findIndex((s) => s.scene === scene);
    }
    if (!stops[stop]) return;
    const apart = Math.abs(stop - nearest(current));
    startJump(stop, jumpDuration * clamp(0.75 + apart * 0.25, 1, 2), immediate);
  }

  function trySettle() {
    if (jump || touching || state.reduced || !settle || !direction) return;
    const ahead = stops.findIndex((s) => {
      const d = (s.at - lastTarget) * direction;
      return d * screen > 1 && d <= settle;
    });
    if (ahead >= 0) startJump(ahead, 0.6);
  }
  const armSettle = () => { clearTimeout(settleTimer); settleTimer = setTimeout(trySettle, 160); };
  const interrupt = () => { used = true; jump = null; clearTimeout(settleTimer); wake(); };

  on(window, 'scroll', () => {
    if (jump) return;         // our own writes
    const t = readTarget();
    if (t !== lastTarget) direction = Math.sign(t - lastTarget);
    lastTarget = t;
    if (used) armSettle();
    wake();
  });
  on(window, 'wheel', (e) => {
    if (e.ctrlKey) return;    // pinch zoom
    const inertia = e.timeStamp - lastWheel < 150;
    lastWheel = e.timeStamp;
    byTouch = false;
    if (jump && inertia) return;   // trackpad tail must not cancel a key press
    interrupt();
  });
  on(window, 'touchstart', () => { touching = byTouch = true; interrupt(); });
  const touchEnd = (e) => { touching = e.touches.length > 0; armSettle(); };
  on(window, 'touchend', touchEnd);
  on(window, 'touchcancel', touchEnd);
  on(window, 'pointerdown', (e) => { if (e.pointerType !== 'touch') interrupt(); });

  if (keys) on(window, 'keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const el = e.target instanceof Element ? e.target : null;
    if (el?.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])')) return;
    if (e.key === ' ' && el?.closest('button,a,summary,video,audio')) return;
    const action = {
      ArrowDown: () => step(1), ArrowRight: () => step(1), PageDown: () => step(1),
      ArrowUp: () => step(-1), ArrowLeft: () => step(-1), PageUp: () => step(-1),
      ' ': () => step(e.shiftKey ? -1 : 1),
      Home: () => goTo(0), End: () => goTo(stops.length - 1),
    }[e.key];
    if (!action) return;
    e.preventDefault();
    if (e.repeat && jump) return;   // a held key moves one beat at a time
    byTouch = false;
    action();
  }, false);

  on(window, 'resize', refresh);
  on(media, 'change', readMotion);

  refresh();
  current = lastTarget;
  readMotion();
  tick(performance.now());

  return {
    state, tick, goTo, refresh,
    next: () => step(1),
    prev: () => step(-1),
    destroy() {
      events.abort();
      cancelAnimationFrame(raf);
      clearTimeout(settleTimer);
      probe.remove();
      track.style.height = '';
    },
  };
}
