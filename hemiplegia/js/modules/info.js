// Small drawn 2D pictures for the beats the 3D does not already explain. Plain SVG, scrubbed by scroll.
import { at, clamp, range, smooth } from '../context.js';
import { C } from '../toon.js';

const NS = 'http://www.w3.org/2000/svg';
const pop = (k) => { k = clamp(k) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };   // small overshoot
const T = (x, y, s = 1, r = 0) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${Math.max(0.001, s).toFixed(4)})`;
// A rope: ink line with a colour line on top. pathLength lets both be drawn with one number.
const rope = (id, d, color, w = 13) => `<g class="rope" data-id="${id}"><path d="${d}" pathLength="1" stroke-width="${w + 9}"/><path d="${d}" pathLength="1" stroke="${color}" stroke-width="${w}"/></g>`;
const setRope = (g, k) => { g.style.opacity = k > 0.002 ? 1 : 0; for (const p of g.children) p.style.strokeDasharray = `${clamp(k)} 2`; };

const mitten = (fill, cuff) => `
  <path d="M8-24C2-50 24-64 36-50C46-38 40-26 34-18Z" fill="${fill}"/>
  <path d="M0-22C22-36 66-38 82-20C96-4 88 24 62 28C40 32 14 28 0 22Z" fill="${fill}"/>
  <path d="M12-20C18-24 26-26 33-25" stroke="${fill}" stroke-width="9"/>
  <path d="M46 16C56 18 66 15 72 8" class="thin"/>
  <rect x="-22" y="-28" width="28" height="56" rx="10" fill="${cuff}"/><path d="M-8-26V26" class="thin"/>`;

const brain = (fill = C.brain) => `
  <path d="M56 58C60 72 60 80 62 90H76C76 78 74 70 78 58Z" fill="${C.inside}"/>
  <path d="M66 62C68 78 92 80 98 66C102 54 86 48 76 52Z" fill="${C.brainShade}"/><path d="M76 70C84 70 90 67 94 62" class="thin"/>
  <path d="M12 50C0 40 6 22 22 20C26 6 46 2 56 10C68 2 86 10 88 24C102 30 104 50 92 58C88 68 76 70 68 64C60 74 44 72 40 64C30 70 14 64 12 50Z" fill="${fill}"/>
  <path d="M26 22C38 20 42 32 32 37M54 12C48 24 62 28 60 38M88 26C78 24 72 32 78 40M14 48C24 40 36 46 34 56M46 50C54 42 68 46 66 58" class="thin"/>`;

// Every drawing covers the stage in px. place(v, ctx) picks positions clear of text and of the 3D subject (null = no room);
// draw(q, r, d, L): r 0..1 arrival, d = beats past the rest point, L = what place returned.
const PICS = {
  // Right beside the two terms: the same command, no movement or a weak one.
  'opening-definition': {
    svg: () => `
      <g data-id="g0">${rope('flat', '', C.silent)}<g data-id="h0">${mitten(C.dusk, C.silent)}</g><path d="M-6 32H104" class="thin" data-id="floor"/></g>
      <g data-id="g1">${rope('weak', '', C.signal)}<g data-id="h1">${mitten(C.body, C.aqua)}</g><path d="M88-30L104-44M100-4L118-8M94 22L110 32" class="thin" data-id="shake"/></g>`,
    place(v, ctx, q) {
      const rows = [...ctx.stage.querySelectorAll('#text-opening-definition .tb-pair .ln')]; if (rows.length !== 2) return null;
      const s = v.portrait ? clamp(v.w / 620, 0.56, 1) : v.h / 900, o = ctx.stage.getBoundingClientRect(), L = [];
      const boxes = rows.map((n) => ({ y: n.getBoundingClientRect(), r: n.getBoundingClientRect().left - o.left + n.querySelector('.in').offsetWidth }));
      const x0 = Math.max(...boxes.map((b) => b.r)) + 30 * s, x1 = v.portrait ? v.w - boxes[0].y.left - 4 : Math.min(v.w * 0.47, x0 + 460 * s), len = (x1 - x0) / s - 112;
      if (len < 40) return null;
      boxes.forEach((b, i) => {
        q['g' + i].setAttribute('transform', T(x0, b.y.top - o.top + b.y.height / 2, s));
        let d = 'M0 0'; for (let x = 4; x <= len; x += 4) d += `L${x} ${i ? (-Math.sin(x / 15) * 15 * Math.sin((Math.PI * x) / len) ** 0.6).toFixed(1) : 0}`;
        for (const p of q[i ? 'weak' : 'flat'].children) p.setAttribute('d', d);
        L.push(len);
      });
      q.floor.setAttribute('transform', T(len, 0)); q.shake.setAttribute('transform', T(len, 0)); return L;
    },
    draw(q, r, d, L) {
      setRope(q.flat, r); setRope(q.weak, r);
      const lift = smooth(range(r, 0.6, 1)) + 0.3 * Math.sin(clamp(d, 0, 0.5) * 16);
      q.h0.setAttribute('transform', T(L[0] * r + 14, 4, 0.92, 3)); q.h1.setAttribute('transform', T(L[1] * r + 14, -5 * lift, 0.92, -15 * lift));
      q.floor.style.opacity = q.shake.style.opacity = range(r, 0.82, 1);
    },
  },
  // Five stickers around the slowly turning brain, clockwise in the order of the lines.
  'cause-others': {
    svg() {
      const germ = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0-10V-21" transform="rotate(${a + 15})"/><circle r="4" cy="-23" fill="${C.aqua}" transform="rotate(${a + 15})" class="thin"/>`).join('')}<circle r="14" fill="${C.aqua}"/><circle cx="-4" cy="-3" r="2.6" class="dot"/><circle cx="5" cy="4" r="3.2" class="dot"/></g>`;
      const sheath = (x, body = C.cream) => `<rect x="${x}" y="-15" width="35" height="30" rx="11" fill="${body}"/><path d="M${x + 9}-6H${x + 17}" class="thin"/>`;
      const items = [
        ['Trauma', `<g transform="rotate(-6 50 45)">${brain()}<path d="M9 30L95 44L93 57L10 45Z" fill="${C.cream}"/><path d="M36 38l9 10M45 37l-9 11" class="thin"/></g>
          <path d="M8-6L16 5L29 0L25 13L37 21L23 26L24 40L12 31L0 38L3 25L-9 18L4 12Z" fill="${C.apricot}"/>`],
        ['Tumour', `${brain()}<path d="M44 34C40 22 52 14 61 19C70 12 84 20 80 31C88 39 80 52 69 49C62 57 46 53 47 44C41 42 40 37 44 34Z" fill="${C.lilac}"/><path d="M56 28C60 26 64 27 65 30M68 40C71 40 73 38 73 35" class="thin"/>`],
        ['Infection', `${brain()}${germ(16, 14, 1)}${germ(88, 28, 0.86)}${germ(40, 70, 0.76)}`],
        ['MS', `<g transform="translate(50 45) rotate(-24)"><path d="M-62 0H62" stroke-width="17"/><path d="M-62 0H62" stroke="${C.signal}" stroke-width="8"/>${sheath(-57)}${sheath(-18)}<rect x="21" y="-15" width="35" height="30" rx="11" class="thin" stroke-dasharray="1 8"/>
          <circle cx="28" cy="-29" r="4" fill="${C.cream}" class="thin"/><circle cx="44" cy="-26" r="3" fill="${C.cream}" class="thin"/><circle cx="36" cy="28" r="3.6" fill="${C.cream}" class="thin"/></g>`],
        ['Cerebral palsy', `<circle cx="8" cy="54" r="9" fill="${C.body}"/><circle cx="92" cy="54" r="9" fill="${C.body}"/>
          <circle cx="50" cy="48" r="42" fill="${C.body}"/><g transform="translate(24 8) scale(.5)">${brain()}</g><path d="M50 6C44-6 58-12 60-3"/>
          <path d="M27 58C31 63 37 63 41 58M59 58C63 63 69 63 73 58M46 72C49 75 52 75 55 72" class="thin"/>`],
      ];
      return items.map(([name, a], i) => `<path class="dash" data-id="l${i}"/><g data-id="i${i}">${a}</g><text data-id="t${i}" text-anchor="middle">${name}</text>`).join('');
    },
    place(v, ctx, q) {
      const p = v.portrait, s = p ? Math.min(v.w / 480, v.h / 1000) : v.h / 620, cx = v.w * (p ? 0.5 : 0.69), cy = v.h * (p ? 0.32 : 0.46);
      const at5 = p ? [[0.16, 0.16], [0.5, 0.115], [0.85, 0.2], [0.86, 0.425], [0.17, 0.425]] : [[0.5, 0.2], [0.885, 0.2], [0.93, 0.48], [0.895, 0.735], [0.5, 0.665]];
      return at5.map(([fx, fy], i) => {
        const x = fx * v.w, y = fy * v.h, dx = cx - x, dy = cy - y, l = Math.hypot(dx, dy), t = q['t' + i];
        t.setAttribute('x', x); t.setAttribute('y', y + 50 * s + (p ? 18 : 26)); t.style.fontSize = `${p ? 16 : Math.max(18, v.h * 0.026)}px`;
        q['l' + i].setAttribute('d', `M${x + (dx / l) * 62 * s} ${y + (dy / l) * 62 * s}L${x + (dx / l) * 92 * s} ${y + (dy / l) * 92 * s}`);
        return [x, y, s, dx, dy, p];
      });
    },
    draw(q, r, d, L) {
      L.forEach(([x, y, s, dx, dy, p], i) => {
        const k = range(r, i * 0.14, i * 0.14 + 0.4), g = q['i' + i], b = pop(k);      // each one springs out from the brain
        g.style.opacity = k > 0.02 ? 1 : 0;
        g.setAttribute('transform', `${T(x + dx * 0.35 * (1 - b), y + dy * 0.35 * (1 - b), 0.92 * s * b, [-5, 6, -4, 0, 5][i] + clamp(d, -0.1, 0.5) * 18 * (i % 2 ? 1 : -1))} translate(-50 -42)`);
        q['t' + i].style.opacity = range(k, 0.5, 1); q['l' + i].style.opacity = p ? 0 : range(k, 0.6, 1) * 0.7;
      });
    },
  },
  // 12-hour face: the wedge fills to 4.5 h = 135 degrees.
  'treatment-medication': {
    svg() {
      const ticks = Array.from({ length: 12 }, (_, i) => `<path d="M0-${i % 3 ? 74 : 70}V-80" transform="rotate(${i * 30})" ${i % 3 ? 'class="thin"' : ''}/>`).join('');
      return `<g data-id="g"><path d="M56 188L42 210M164 188L178 210" stroke-width="13"/>
        <path d="M30 62C20 34 52 14 74 28Z" fill="${C.coral}"/><path d="M190 62C200 34 168 14 146 28Z" fill="${C.coral}"/><path d="M110 28V12M96 11H124" stroke-width="9"/>
        <g transform="translate(110 118)"><circle r="92" fill="${C.coral}"/><circle r="78" fill="${C.cream}" class="thin"/>
        <path data-id="wedge" fill="${C.aqua}" class="thin"/>${ticks}
        <g data-id="hand"><path d="M0 8V-56" stroke-width="8"/><path d="M-10-50L0-68L10-50Z" fill="${C.ink}"/></g><circle r="9" fill="${C.cream}"/></g></g>`;
    },
    place(v, ctx, q) {
      const p = v.portrait, s = p ? Math.min(v.w / 780, v.h / 1500) : v.h / 740;
      return [v.w * (p ? 0.17 : 0.905), v.h * (p ? 0.15 : 0.23), s];
    },
    draw(q, r, d, [x, y, s]) {
      q.g.setAttribute('transform', `${T(x, y, s * pop(range(r, 0, 0.4)), 5 + 10 * (1 - r))} translate(-110 -118)`); r = range(r, 0.2, 1);
      const a = Math.max(0.5, 135 * r), p = (a * Math.PI) / 180, R = 64;       // 12-hour face: 4.5 h = 135 degrees
      q.wedge.setAttribute('d', `M0 0V-${R}A${R} ${R} 0 0 1 ${(R * Math.sin(p)).toFixed(2)} ${(-R * Math.cos(p)).toFixed(2)}Z`);
      q.hand.setAttribute('transform', `rotate(${a.toFixed(2)})`);
    },
  },
  // The bubble comes out of the figure's mouth; the voice returns from left to right.
  'treatment-speech': {
    svg() {
      const bars = Array.from({ length: 21 }, (_, i) => `<rect data-id="b${i}" width="13" rx="6.5" class="bar"/>`).join('');
      return `<g data-id="g"><path d="M40 14H480C500 14 512 28 512 46V118C512 138 500 150 480 150H132L84 186L92 150H40C20 150 8 138 8 118V46C8 28 20 14 40 14Z" fill="${C.cream}"/>${bars}</g>`;
    },
    place(v) {
      const p = v.portrait, s = p ? (v.w * 0.6) / 520 : Math.min((v.w * 0.27) / 520, v.h / 820);
      return [v.w * (p ? 0.35 : 0.97) - (p ? 0 : 520 * s), v.h * (p ? 0.1 : 0.12), s];
    },
    draw(q, r, d, [x, y, s]) {
      q.g.setAttribute('transform', `translate(${x} ${y}) ${T(84 * s, 186 * s, s * pop(range(r, 0, 0.45)))} translate(-84 -186)`); r = range(r, 0.2, 1);
      for (let i = 0; i < 21; i++) {
        const u = i / 20, k = smooth(range(r * 1.35, u * 0.9, u * 0.9 + 0.45));
        const word = Math.abs(Math.sin(u * 9.2 + 0.5)) * (0.72 + 0.28 * Math.sin(i * 2.3));
        const better = smooth(range(u + clamp(d, 0, 0.5) * 0.8, 0.12, 0.72));      // the voice comes back from left to right
        const h = 13 + k * (better * 94 * word + (1 - better) * 7 * (i % 3));
        const b = q['b' + i]; b.setAttribute('x', 38 + i * 21.8); b.setAttribute('y', (82 - h / 2).toFixed(1)); b.setAttribute('height', h.toFixed(1));
        b.style.fill = `color-mix(in srgb, ${C.coral} ${Math.round(better * k * 100)}%, ${C.silent})`;
      }
    },
  },
  // A day that keeps coming round: routine, food, a safe home, family circle the figure.
  'treatment-ongoing': {
    svg() {
      const art = [
        // daily routine, food, a safe home, family: the same order as the lines
        `<g transform="rotate(-38)"><rect x="-46" y="-7" width="66" height="14" rx="7" fill="${C.aqua}"/><path d="M18-7H48V7H18Z" fill="${C.aqua}"/><path d="M20-7V-22H46V-7M29-20V-9M37-20V-9" fill="${C.cream}" class="thin"/></g><circle cx="33" cy="-42" r="6" fill="${C.cream}" class="thin"/><circle cx="46" cy="-30" r="4" fill="${C.cream}" class="thin"/>`,
        `<path d="M-36-4C-36-26-16-34 0-32C18-36 36-24 36-4Z" fill="${C.cream}"/><path d="M-44-6H44C44 20 26 34 0 34S-44 20-44-6Z" fill="${C.apricot}"/><path d="M-16 36H16" stroke-width="8"/><path d="M-12-18l5 3M4-22l6 1M18-14l4-3" class="thin"/><path d="M-14-46C-20-52-8-56-14-63M10-46C4-52 16-56 10-63" class="thin"/>`,
        `<path d="M-32-6V36H32V-6" fill="${C.cream}"/><path d="M-46-2L0-42L46-2Z" fill="${C.coral}"/><path d="M-10 36V10C-10 2 10 2 10 10V36Z" fill="${C.lilac}"/><path d="M36 38V20H56V38" class="thin"/>`,
        `<path d="M0 36C-52 6-42-34-18-34C-6-34 0-24 0-18C0-24 6-34 18-34C42-34 52 6 0 36Z" fill="${C.brain}"/><path d="M-26-14C-26-20-22-23-18-23" class="thin"/>`,
      ];
      return `<ellipse class="dash" data-id="ring"/>` + art.map((a, i) => `<g data-id="o${i}">${a}</g>`).join('') + [0, 1].map((i) => `<path data-id="a${i}" d="M-11-11L4 0L-11 11"/>`).join('');
    },
    place(v, ctx, q) {
      const p = v.portrait, L = { x: v.w * (p ? 0.5 : 0.7), y: v.h * (p ? 0.32 : 0.47), rx: p ? v.w * 0.39 : Math.min(v.w * 0.235, v.h * 0.44), ry: v.h * (p ? 0.19 : 0.335), s: p ? Math.min(v.w / 560, v.h / 1150) : v.h / 640 };
      for (const [k, n] of [['cx', L.x], ['cy', L.y], ['rx', L.rx], ['ry', L.ry]]) q.ring.setAttribute(k, n); return L;
    },
    draw(q, r, d, L) {
      const turn = -1.2 * (1 - r) + clamp(d, 0, 0.5) * 0.9;
      const on = (a) => [L.x + L.rx * Math.cos(a), L.y + L.ry * Math.sin(a)];
      for (let i = 0; i < 4; i++) q['o' + i].setAttribute('transform', T(...on(Math.PI * (1.24 + i * 0.5) + turn), L.s * pop(range(r, i * 0.1, i * 0.1 + 0.5))));
      for (let i = 0; i < 2; i++) { const a = Math.PI * i + turn; q['a' + i].setAttribute('transform', T(...on(a), r * L.s * 0.8, (Math.atan2(L.ry * Math.cos(a), -L.rx * Math.sin(a)) * 180) / Math.PI)); }
      q.ring.style.opacity = r * 0.6;
    },
  },
};

export function create(ctx) {
  const layer = ctx.layer('info'); layer.setAttribute('aria-hidden', 'true');
  const pics = Object.entries(PICS).filter(([id]) => ctx.beats.some((b) => b.id === id)).map(([id, p]) => {
    const el = document.createElementNS(NS, 'svg'); el.setAttribute('class', 'pic'); el.innerHTML = p.svg(); layer.append(el);
    const q = {}; el.querySelectorAll('[data-id]').forEach((n) => { q[n.dataset.id] = n; });
    return { i: at(id), p, el, q, on: null, L: null };
  });
  const view = () => ({ w: layer.clientWidth, h: layer.clientHeight, portrait: ctx.view.portrait });
  return {
    resize() { pics.forEach((o) => { o.on = null; }); },
    update(f) {
      for (const o of pics) {
        const d = f.reduced ? Math.round(f.k) - o.i : f.t - o.i, on = Math.abs(d) < 0.5;
        if (on !== o.on) {
          o.on = on; o.el.style.display = on ? '' : 'none';
          if (on) { o.L = o.p.place(view(), ctx, o.q); if (!o.L) o.el.style.display = 'none'; }
        }
        if (!on || !o.L) continue;
        o.el.style.opacity = Math.min(range(d, -0.5, -0.4), 1 - range(d, 0.32, 0.46));
        o.p.draw(o.q, smooth(range(d, -0.46, -0.04)), d, o.L);
      }
      return false;
    },
  };
}
