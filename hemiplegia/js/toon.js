// Toon look shared by every 3D module: 3-step ramp, tinted shadow, ink outline.
import * as THREE from 'three';
export const C = {
  ink: '#3B2A52', cream: '#FFF9EE', brain: '#FFB9CB', brainShade: '#F58FB0', inside: '#FFECEA',
  apricot: '#FFC48F', lilac: '#CDB8FF', coral: '#FF9F92', aqua: '#9FE0EA', signal: '#FFD65C', lesion: '#7D4E86',
  silent: '#C3BCCF', motor: '#7FA8FF', sensory: '#86DDB4', vessel: '#FF8A8F', body: '#FFEEDD', dusk: '#B3ABD6',
};
const ramp = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255, 150, 150, 150, 255, 255, 255, 255, 255, 255, 255, 255, 255]), 4, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;

// One key light direction for the whole film (view space, so the shading reads the same from every camera).
export const LIGHT = { value: new THREE.Vector3(-0.45, 0.75, 0.6).normalize() };

// Unlit base, shaded in the fragment by a 3-step ramp towards `shade`. Colours on screen equal the hex.
export function toon(color, { shade, soft = 0.03, rim = 0.0, ...rest } = {}) {
  const base = new THREE.Color(color);
  const sh = shade ? new THREE.Color(shade) : base.clone().lerp(new THREE.Color(C.ink), 0.22).offsetHSL(-0.02, 0.08, 0);
  const m = new THREE.MeshBasicMaterial({ color: base, toneMapped: false, ...rest });
  m.userData.toon = { uShade: { value: sh }, uLight: LIGHT, uSoft: { value: soft }, uRim: { value: rim } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.userData.toon);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTn; varying vec3 vTv;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvec3 tN = normal;\n#ifdef USE_SKINNING\n tN = objectNormal;\n#endif\nvTn = normalize(normalMatrix * tN); vTv = -mvPosition.xyz;')
      .replace('#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )', '#if 1');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTn; varying vec3 vTv; uniform vec3 uShade, uLight; uniform float uSoft, uRim;')
      .replace('#include <opaque_fragment>', `
        vec3 n = normalize(vTn) * (gl_FrontFacing ? 1. : -1.);
        float d = dot(n, uLight);
        float k = .55 * smoothstep(-.18 - uSoft, -.18 + uSoft, d) + .45 * smoothstep(.22 - uSoft, .22 + uSoft, d);
        outgoingLight = mix(uShade * (outgoingLight / max(diffuse, vec3(.001))), outgoingLight, k);
        outgoingLight = mix(outgoingLight, vec3(1.), uRim * smoothstep(.93, .95, d));
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon1';
  return m;
}

// Inverted hull. width is in world units at distance 5 and stays roughly constant on screen.
export function outline(mesh, width = 0.018, color = C.ink) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, toneMapped: false });
  m.userData.w = { value: width };
  m.onBeforeCompile = (s) => {
    s.uniforms.uW = m.userData.w;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uW;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec3 oN = normalize(normalMatrix * normal);
        mvPosition.xyz += oN * uW * clamp(-mvPosition.z / 5., .35, 6.);
        gl_Position = projectionMatrix * mvPosition;`);
  };
  m.customProgramCacheKey = () => 'outline1';
  const o = mesh.isSkinnedMesh ? new THREE.SkinnedMesh(mesh.geometry, m) : new THREE.Mesh(mesh.geometry, m);
  if (mesh.isSkinnedMesh) o.bind(mesh.skeleton, mesh.bindMatrix);
  if (mesh.morphTargetInfluences) o.morphTargetInfluences = mesh.morphTargetInfluences;
  o.name = mesh.name + '__ink'; o.raycast = () => {}; o.renderOrder = mesh.renderOrder;
  mesh.add(o); mesh.userData.ink = o;
  return o;
}
export function setFade(mesh, v) {
  const on = v > 0.004; mesh.visible = on; if (!on) return;
  for (const m of [mesh.material, mesh.userData.ink?.material]) if (m) {
    const t = v < 0.996; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = v;
  }
}
