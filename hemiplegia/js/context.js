// Shared helpers. Every visual module keys itself to beat ids, never to scroll pixels or beat numbers.
import { CONTENT } from './content.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => k * k * (3 - 2 * k);
export const range = (v, a, b) => clamp((v - a) / (b - a));

export const BEATS = CONTENT.scenes.flatMap((s, scene) =>
  s.beats.map((b, i) => ({ ...b, scene, sceneId: s.id, sceneTitle: s.title, inScene: i, ofScene: s.beats.length })));
export const at = (id) => {
  const i = BEATS.findIndex((b) => b.id === id || b.sceneId === id);
  return i < 0 ? 999 : i;      // a beat that is not in this talk: far away, so whatever is keyed to it never plays
};

// Raw position t -> held position k: each beat rests on its integer for the first and last 15% of its travel.
export const hold = (t) => { const i = Math.floor(t); return i + smooth(range(t - i, 0.15, 0.85)); };

// track({ 'opening-title': 0, 'cause-motor-cortex': 1 }) -> fn(k). Missing beats keep the previous value.
// Values: number, or array of numbers (returned array is reused between calls).
export function track(map) {
  const keys = Object.entries(map).map(([id, v]) => [at(id), v]).filter((e) => e[0] < BEATS.length).sort((a, b) => a[0] - b[0]);
  const full = []; let cur = keys[0][1], n = 0;
  for (let i = 0; i < BEATS.length; i++) { while (n < keys.length && keys[n][0] <= i) cur = keys[n++][1]; full.push(cur); }
  const out = Array.isArray(cur) ? cur.slice() : null;
  return (k) => {
    k = clamp(k, 0, full.length - 1);
    const i = Math.min(full.length - 2, Math.floor(k)), f = k - i, a = full[i], b = full[i + 1];
    if (!out) return lerp(a, b, f);
    for (let j = 0; j < out.length; j++) out[j] = lerp(a[j], b[j], f);
    return out;
  };
}
// 1 while resting on the beat, 0 one beat away. near(k, 'cause-below')
export const near = (k, id, width = 1) => clamp(1 - Math.abs(k - at(id)) / width);
