// Toon fill and ink line for brain tissue, built on js/toon.js.
import { toon, C } from '../toon.js';

export const RES = { value: null };                                 // drawing buffer size, set by tissue.js

const NOISE = /* glsl */`
float tH(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float tN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(tH(i), tH(i + vec3(1,0,0)), f.x), mix(tH(i + vec3(0,1,0)), tH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(tH(i + vec3(0,0,1)), tH(i + vec3(1,0,1)), f.x), mix(tH(i + vec3(0,1,1)), tH(i + vec3(1,1,1)), f.x), f.y), f.z); }`;

// 1 on a crown, 0 at the bottom of a groove. The model bakes it into COLOR_0.r of the folded parts; elsewhere it is 1.
export function grooveAttribute(THREE, geo, folded) {
  if (geo.attributes.aGroove) return;
  const n = geo.attributes.position.count, c = folded && geo.attributes.color, out = new Float32Array(n).fill(1);
  if (c) for (let i = 0; i < n; i++) out[i] = c.getX(i);
  geo.setAttribute('aGroove', new THREE.BufferAttribute(out, 1));
}

export function makeMaterial(THREE, fill, o) {
  const v = (value) => ({ value }), ink = new THREE.Color(C.ink), col = (h) => new THREE.Color(h);
  const u = {
    uRest: v(o.rest), uCentre: v(o.centre), uTime: o.time, uBig: v(o.big ?? .3),
    uLine: v(col(o.shade || fill).lerp(ink, .62)),
    uHi: v(o.hi ?? 0), uDots: v(o.dots ? 1 : 0),
    uPaint: v(0), uGlow: v(0), uTint: v(col(o.tint)), uTintSh: v(col(o.tint).lerp(ink, .3)),
    uSig: v(col(C.signal)), uSigSh: v(col(C.signal).lerp(col(C.coral), .55)), uCream: v(col(C.cream)), uRes: RES,
  };
  const make = () => {
    const m = toon(fill, { shade: o.shade, side: o.side ?? THREE.FrontSide });
    const base = m.onBeforeCompile;
    m.defines = { TQ: o.quality };
    m.onBeforeCompile = (s) => {
      base(s); Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aGroove; uniform mat4 uRest; uniform vec3 uCentre; varying float vG; varying vec3 vP, vB, vO;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          vG = aGroove; vP = (uRest * vec4(position, 1.)).xyz;
          vB = (viewMatrix * vec4(mat3(modelMatrix) * (inverse(mat3(uRest)) * (vP - uCentre)), 0.)).xyz;
          vec4 tO = projectionMatrix * viewMatrix * vec4(0., 0., 0., 1.); vO = vec3(tO.xy, projectionMatrix[1][1]) / max(tO.w, .01);`);
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>
          varying float vG; varying vec3 vP, vB, vO;
          uniform vec2 uRes; uniform vec3 uLine, uTint, uTintSh, uSig, uSigSh, uCream;
          uniform float uTime, uBig, uHi, uDots, uPaint, uGlow;
          ${NOISE}`)
        .replace('#include <opaque_fragment>', `
          vec3 nD = normalize(vTn) * (gl_FrontFacing ? 1. : -1.), nB = normalize(vB);
          vec3 nS = normalize(mix(nD, nB, uBig));                    // shade the big form, not every bump, as an illustrator would
          float wob = tN(vP * 9.) - .5, dk = dot(nS, uLight) + wob * .07, aa = max(fwidth(dk), .004);
          float kk = smoothstep(.02 - aa, .02 + aa, dk);
          vec3 fillC = diffuse, shadeC = uShade, lineC = uLine;
          // paint and signal wipe on from the midline outwards with a brushy edge
          float along = abs(vP.x) / .74 + wob * .16;
          float p = (1. - smoothstep(uPaint * 1.25 - .04, uPaint * 1.25 - .03, along)) * step(.001, uPaint);
          fillC = mix(fillC, uTint, p); shadeC = mix(shadeC, uTintSh, p); lineC = mix(lineC, uTintSh * .45, p);
          float g = (1. - smoothstep(uGlow * 1.25 - .04, uGlow * 1.25 - .03, along)) * step(.001, uGlow);
          float band = step(.62, fract(along * 2.6 - uTime * .9 + wob * .25));
          fillC = mix(fillC, mix(uSig, uSigSh, band * .55), g); shadeC = mix(shadeC, uSigSh, g); lineC = mix(lineC, uSigSh * .5, g);
          vec3 tc = mix(shadeC, fillC, kk);
          #if TQ > 0
          {                                                         // halftone past the shadow edge, anchored to the brain and scaled with it
            vec2 q = (gl_FragCoord.xy / uRes * 2. - 1. - vO.xy) * vec2(uRes.x / uRes.y, 1.) / (vO.z * .024);
            q = mat2(.8, -.6, .6, .8) * q;
            float fall = 1. - smoothstep(.02, .34, dk), ab = 2. / uRes.y / (vO.z * .024);
            float r = length(fract(q) - .5), rad = .46 * sqrt(fall);
            tc = mix(tc, shadeC, uDots * kk * (1. - smoothstep(rad - ab, rad + ab, r)) * step(.02, fall) * (1. - smoothstep(.2, .4, ab)));
          }
          #endif
          // highlight strokes: only near the light, only on crowns
          vec3 H = normalize(uLight + vec3(0., .1, .9));
          float hs = dot(normalize(mix(nD, nB, .15)), H) + wob * .003, ha = max(fwidth(hs), .0015);
          float hg = dot(nB, H), hb = smoothstep(.6, .6 + fwidth(hg) * 1.5, hg);
          tc = mix(tc, uCream, uHi * smoothstep(.984 - ha, .984 + ha, hs) * hb * smoothstep(.55, .6, vG) * .92);
          // contact shadow beside the drawn groove lines (the lines themselves are geometry: *_ink nodes)
          float gv = vG + wob * .1, ga = max(fwidth(gv), .01);
          tc = mix(tc, mix(shadeC, lineC, .06), 1. - smoothstep(.34 - ga, .34 + ga, gv));
          outgoingLight = mix(tc, uCream, (1. - opacity) * .45);       // see-through parts turn milky, not grey
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'tissue2|' + o.quality;
    m.userData.u = u; m.userData.twin = make;
    return m;
  };
  return make();
}

// Inverted hull with uneven, pen-like weight.
export function makeInk(THREE, mesh, width) {
  const make = () => {
    const m = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide, toneMapped: false });
    const uW = { value: width };
    m.onBeforeCompile = (s) => {
      s.uniforms.uW = uW;
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uW; ${NOISE}`)
        .replace('#include <project_vertex>', `#include <project_vertex>
          float tW = uW * clamp(-mvPosition.z / 5., .35, 6.);
          mvPosition.xyz += normalize(normalMatrix * normal) * tW * (.55 + .9 * tN(position * 5.));
          mvPosition.z -= tW * .6;                                   // pushed back a little: less speckle in tight folds
          gl_Position = projectionMatrix * mvPosition;`);
    };
    m.customProgramCacheKey = () => 'tissueInk';
    m.userData.twin = make;
    return m;
  };
  const o = new THREE.Mesh(mesh.geometry, make());
  o.name = mesh.name + '__ink'; o.raycast = () => {}; mesh.add(o); mesh.userData.ink = o;
  return o;
}
