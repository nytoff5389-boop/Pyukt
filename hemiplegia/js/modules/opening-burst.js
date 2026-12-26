// Drawn 2D lines and paper shapes that fly out at the moment the brain opens. x runs 0..1 and scrubs both ways.
import { C } from '../toon.js';
import { clamp, smooth } from '../context.js';

export function createBurst({ THREE }) {
  const group = new THREE.Group(); group.name = 'opening-burst'; group.visible = false;
  const paint = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, side: THREE.DoubleSide, depthWrite: false });
  const mats = [C.cream, C.brain, C.aqua, C.apricot].map(paint), ink = paint(C.ink);

  // a brush stroke along +Y from 0 to 1: round, fat in the first half, tapering to its tail
  const s = new THREE.Shape();
  s.moveTo(-0.035, 0.1); s.quadraticCurveTo(-0.05, 0.7, -0.075, 0.9); s.quadraticCurveTo(-0.07, 1, 0, 1);
  s.quadraticCurveTo(0.07, 1, 0.075, 0.9); s.quadraticCurveTo(0.05, 0.7, 0.035, 0.1); s.quadraticCurveTo(0, 0, -0.035, 0.1);
  const stroke = new THREE.ShapeGeometry(s, 8);
  const star = new THREE.Shape();
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2, r = i % 2 ? 0.42 : 1; star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  const shapes = [new THREE.ShapeGeometry(star), new THREE.CircleGeometry(0.62, 24), new THREE.RingGeometry(0.5, 0.85, 28)];

  const N = 18, items = [];
  for (let i = 0; i < N; i++) {                          // fixed "random" so it is the same drawing every time
    const j = Math.sin(i * 12.9898) * 43758.5453 % 1, a = (i + 0.3 * j) / N * Math.PI * 2;
    const g = new THREE.Group(), line = i % 3 !== 2, k = line ? 0.4 + 0.22 * Math.abs(j) : 0.055 + 0.03 * Math.abs(j);
    const geo = line ? stroke : shapes[(i / 3 | 0) % 3], top = new THREE.Mesh(geo, mats[i % 4]);
    top.renderOrder = -4; g.add(top);
    if (!line) { const b = new THREE.Mesh(geo, ink); b.scale.setScalar(1.28); b.position.z = 0.02; b.renderOrder = -5; g.add(b); }
    items.push({ g, a, k, line, wait: 0.12 * Math.abs(j), far: line ? 1 : 1.12 }); group.add(g);
  }

  return {
    group,
    set(x, camera) {
      group.visible = x > 0.001 && x < 0.999; if (!group.visible) return;
      group.position.copy(camera.position).setLength(1.05).negate(); group.quaternion.copy(camera.quaternion);   // a flat drawing, always behind the brain
      for (const p of items) {
        const t = clamp((x - p.wait) / (1 - 0.12)), out = 1 - (1 - t) ** 3;
        const r = (0.72 + 0.85 * out) * p.far, len = Math.sin(Math.PI * Math.sqrt(t)), w = 1 - smooth(clamp((t - 0.35) / 0.65)) * 0.75;
        p.g.visible = len > 0.01;
        p.g.position.set(Math.sin(p.a) * r * 1.15, Math.cos(p.a) * r, 0);
        p.g.rotation.z = -p.a + (p.line ? 0 : t * 1.6);
        p.g.scale.set(p.k * (p.line ? w : len), p.k * len, 1);
      }
    },
  };
}
