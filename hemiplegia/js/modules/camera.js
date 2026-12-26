// camera.js - owns ctx.camera. One unbroken move through every beat; poses live in camera-poses.js.
// Publishes ctx.shared.cam = { k, az, el, dist, size } (size = world height of the full picture at the subject).
import { BEATS, clamp, lerp, range, smooth } from '../context.js';
import { POSES, TRAVEL, ZONE } from './camera-poses.js';
import { createWord } from './word.js';

const RAD = Math.PI / 180;
const KEYS = ['x', 'y', 'z', 'az', 'el', 'size', 'fov', 'sx', 'sy'];
const LAG = 0.12;                // seconds of weight on the camera
const FAR_JUMP = 2.2, FLIGHT = 1.7;

export function resolve(id, view) {
  const base = POSES[id] || POSES['opening-title'], p = view.portrait ? { ...base, ...base.tall } : base;
  const [l, t, r, b] = view.portrait ? ZONE.tall : ZONE.wide, aspect = view.w / view.h;
  const size = Math.max(p.fit[1] / (b - t), p.fit[0] / ((r - l) * aspect));
  const [sx, sy] = p.at || [(l + r) / 2, (t + b) / 2];
  return { x: p.look[0], y: p.look[1], z: p.look[2], az: p.az, el: p.el, size: Math.log(size), fov: p.fov || 28, sx, sy, bank: 0 };
}

// Zooming keeps a fixed point on screen: the look-at moves with the framing size, not with time.
export function mix(a, b, u, way, out) {
  if (way?.early) u = 1 - (1 - u) ** way.early;
  const d = b.size - a.size, z = Math.abs(d) < 1e-3 ? u : Math.expm1(d * u) / Math.expm1(d), bank = lerp(a.bank, b.bank, u);
  for (const n of KEYS) out[n] = lerp(a[n], b[n], n === 'x' || n === 'y' || n === 'z' ? z : u);
  const s = Math.sin(Math.PI * u) ** 2, late = Math.sin(Math.PI * range(u, 0.5, 1)) ** 2;
  out.bank = bank + (way?.bank || 0) * s;
  out.size += (way?.over || 0) * late * Math.sign(d) - (way?.dive || 0) * s;
  out.fov += (way?.lens || 0) * s; out.el += (way?.lift || 0) * s;
  return out;
}

export function create(ctx) {
  const { camera, shared } = ctx, last = BEATS.length - 1;
  if (!ctx.renderer) return null;
  camera.rotation.order = 'YXZ';
  const word = createWord(ctx);
  let poses = [], k = null, vk = 0, flight = null, lastGoal = -1, introAge = 0;
  const pose = resolve(BEATS[0].id, { w: 16, h: 9 });
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!ctx.mobile && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      mouse.tx = e.clientX / ctx.view.w * 2 - 1; mouse.ty = e.clientY / ctx.view.h * 2 - 1; ctx.invalidate();
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { mouse.tx = mouse.ty = 0; ctx.invalidate(); });
  }

  function sample(at, out) {
    const i = Math.min(last - 1, Math.max(0, Math.floor(at)));
    return mix(poses[i], poses[i + 1], clamp(at - i), TRAVEL[BEATS[i + 1].id], out);
  }

  function apply(view, drift, intro) {
    const p = pose, fov = clamp(p.fov, 12, 75);
    const dist = Math.exp(p.size) / (2 * Math.tan(fov * RAD / 2)) * (1 + intro * 0.25);
    const az = (p.az + drift + intro * 30 - mouse.x * 1.6) * RAD, el = clamp(p.el + intro * 5 + mouse.y * 1.1, -20, 80) * RAD;
    camera.position.set(p.x + dist * Math.sin(az) * Math.cos(el), p.y + dist * Math.sin(el), p.z + dist * Math.cos(az) * Math.cos(el));
    camera.rotation.set(-el, az, p.bank * RAD);
    camera.fov = fov; camera.near = clamp(dist * 0.05, 0.02, 2); camera.far = dist * 4 + 40;
    camera.setViewOffset(view.w, view.h, (0.5 - p.sx) * view.w, (0.5 - p.sy) * view.h, view.w, view.h);
    camera.updateMatrixWorld();
    shared.cam = Object.assign(shared.cam || {}, { k, az: p.az, el: p.el, dist, size: Math.exp(p.size) });
  }

  return {
    resize(view) { poses = BEATS.map((b) => resolve(b.id, view)); word.resize(view); },
    update(f) {
      const { dt, reduced } = f;
      if (k === null) { introAge = f.k < 0.5 && !reduced ? 0 : 9; k = f.k; }
      if (reduced) { k = f.k; vk = 0; flight = null; introAge = 9; }

      // A long jump (menu, Home, End) flies straight there instead of replaying every shot on the way.
      const goal = clamp(ctx.scroll.state.target * BEATS.length - 0.5, 0, last), stop = Math.round(goal);
      const steady = Math.abs(goal - stop) < 0.01 && Math.abs(goal - lastGoal) < 1e-4; lastGoal = goal;
      if (!reduced && steady && flight?.to !== stop && Math.abs(stop - k) > FAR_JUMP && Math.abs(f.t - stop) > 1) {
        const from = { ...pose }, to = poses[stop];
        from.az += Math.round((to.az - from.az) / 360) * 360;
        flight = { from, to: stop, u: 0, k0: k, way: { dive: Math.abs(to.size - from.size) > 0.8 ? 0 : -0.5, lens: 12, lift: 10 } };
      }
      let moving = false;
      if (flight) {
        flight.u = Math.min(1, flight.u + dt / FLIGHT); moving = true;
        mix(flight.from, poses[flight.to], smooth(flight.u), flight.way, pose);
        if (flight.u >= 1) { k = flight.to; vk = 0; flight = null; }
      } else {
        // Critically damped: the camera has weight, so a clicker press still reads as a real move.
        if (!reduced && dt) {
          const w = 2 / LAG, e = Math.exp(-w * dt), d = k - f.k, j = (vk + w * d) * dt;
          k = f.k + (d + j) * e; vk = (vk - w * j) * e;
        }
        if (Math.abs(k - f.k) < 2e-4 && Math.abs(vk) < 2e-3) { k = f.k; vk = 0; } else moving = true;
        sample(k, pose);
      }

      // Scrolling through a resting beat keeps a few degrees of orbit alive.
      const drift = reduced || flight ? 0 : (f.t - f.k) * 9;
      introAge += dt;
      const intro = introAge < 3.2 ? (1 - introAge / 3.2) ** 3 : 0;      // once, on the opening shot
      if (reduced) mouse.x = mouse.y = 0;
      else {
        const e = 1 - Math.exp(-dt * 4);
        mouse.x += (mouse.tx - mouse.x) * e; mouse.y += (mouse.ty - mouse.y) * e;
        if (Math.abs(mouse.tx - mouse.x) + Math.abs(mouse.ty - mouse.y) > 0.004) moving = true;
      }
      apply(ctx.view, drift, intro);
      const at = flight ? (flight.u < 0.5 ? flight.k0 : flight.to) : k;
      word.update({ k: at, t: flight ? at : k + f.t - f.k, veil: flight ? range(Math.abs(flight.u - 0.5), 0.2, 0.5) : 1, intro, mouse, reduced });
      return moving || intro > 0;
    },
  };
}
