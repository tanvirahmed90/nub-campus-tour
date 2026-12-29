// Ray-traced global illumination, baked once at start-up.
// The building is turned into a 3D grid. From every open cell we shoot rays to see how much sky it can see,
// and rays to nearby lamps. The result is a 3D texture that every material reads, so rooms get real soft light and shadow.
import * as THREE from 'three';
const X0 = -48, Y0 = .2, Z0 = -84, S = .5, NX = 192, NY = 30, NZ = 184, id = (x, y, z) => x + NX * (y + NY * z);
export const VOL = { vol: { value: null }, lampK: { value: 1 }, lampC: { value: new THREE.Color(0xffdfb8) }, mirror: { value: null }, mirrorM: { value: new THREE.Matrix4() }, mirrorY: { value: -99 }, mirrorK: { value: 0 } };
export async function bake(P, lamps, step) {
  const N = NX * NY * NZ, face = new Uint8Array(N); // bits: 1/2/4 = wall on the +x/+y/+z side, 8 = solid, 16/32/64 = glass on that side
  const cx = x => Math.floor((x - X0) / S), cy = y => Math.floor(y - Y0), cz = z => Math.floor((z - Z0) / S), seen = new Set();
  const span = (a, b, o, s, n) => [Math.max(0, Math.ceil((a - o) / s - .5)), Math.min(n - 1, Math.floor((b - o) / s - .5))];
  for (const list of P.grid.values()) for (const b of list) {
    if (seen.has(b) || b.ramp || b.see || b.car || b.lift) continue; seen.add(b);
    let [i0, i1] = span(b.x0 - .06, b.x1 + .06, X0, S, NX), [j0, j1] = span(b.y0 - .06, b.y1 + .06, Y0, 1, NY), [k0, k1] = span(b.z0 - .06, b.z1 + .06, Z0, S, NZ);
    const tx = b.x1 - b.x0 < .45, ty = b.y1 - b.y0 < .45, tz = b.z1 - b.z0 < .45, g = b.glass ? 16 : 1;
    if (ty) { const j = Math.round((b.y0 + b.y1) / 2 - Y0 - .08) - 1; if (j >= 0 && j < NY) for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) face[id(i, j, k)] |= 2 * g; }
    else if (tx && !tz) { const i = Math.round(((b.x0 + b.x1) / 2 - X0) / S) - 1; if (i >= 0 && i < NX) for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) face[id(i, j, k)] |= g; }
    else if (tz && !tx) { const k = Math.round(((b.z0 + b.z1) / 2 - Z0) / S) - 1; if (k >= 0 && k < NZ) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) face[id(i, j, k)] |= 4 * g; }
    else if (!tx) for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) face[id(i, j, k)] |= 8;
  }
  const DY = NX, DZ = NX * NY;
  // walk through the grid; returns light that gets through (0 = blocked). max = distance limit
  function trace(i, j, k, dx, dy, dz, max) {
    let c = id(i, j, k), T = 1; const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ax = Math.abs(S / dx), ay = Math.abs(1 / dy), az = Math.abs(S / dz); let tx = ax / 2, ty = ay / 2, tz = az / 2;
    for (;;) {
      let f, bit;
      if (tx < ty && tx < tz) { if (tx > max) return T; f = sx > 0 ? face[c] : i > 0 ? face[c - 1] : 0; bit = 1; i += sx; c += sx; tx += ax; if (i < 0 || i >= NX) return T; }
      else if (ty < tz) { if (ty > max) return T; f = sy > 0 ? face[c] : j > 0 ? face[c - DY] : 0; bit = 2; j += sy; c += sy * DY; ty += ay; if (f & 2) return 0; if (j >= NY) { const x = X0 + i * S, z = Z0 + k * S; return Math.abs(x) < 21 && z > -46 && z < 4 ? T * .5 : T; } if (j < 0) return 0; }
      else { if (tz > max) return T; f = sz > 0 ? face[c] : k > 0 ? face[c - DZ] : 0; bit = 4; k += sz; c += sz * DZ; tz += az; if (k < 0 || k >= NZ) return T; }
      if (f & bit) return 0; if (f & bit * 16) T *= .72; if (face[c] & 8) return 0;
    }
  }
  const sky = new Float32Array(N), lamp = new Float32Array(N), R = 14, dirs = []; for (let i = 0; i < R; i++) { const y = 1 - (i + .5) / R * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996 + .3; dirs.push([Math.cos(a) * r + 1e-4, y + 1e-4, Math.sin(a) * r + 1e-4, y > 0 ? 1 : .4]); } const norm = dirs.reduce((a, d) => a + d[3], 0);
  let t = performance.now(); const breathe = async p => { if (performance.now() - t > 60) { step(p); await new Promise(r => setTimeout(r)); t = performance.now(); } };
  for (let k = 0; k < NZ; k++) { for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = id(i, j, k); if (face[c] & 8) continue; let s = 0; for (const d of dirs) s += d[3] * trace(i, j, k, d[0], d[1], d[2], 1e9); sky[c] = s / norm; } await breathe(k / NZ * .7); }
  let q = 0; for (const [x, y, z, w, big = 1] of lamps) { const rr = 38 * big * big, rc = Math.ceil(12 * big);
    const i = cx(x), j = cy(y), k = cz(z); if (i < 0 || j < 0 || k < 0 || i >= NX || j >= NY || k >= NZ) continue;
    for (let b = Math.max(0, k - rc); b <= Math.min(NZ - 1, k + rc); b++) for (let e = Math.max(0, j - 4); e <= j; e++) for (let a = Math.max(0, i - rc); a <= Math.min(NX - 1, i + rc); a++) { const dx = (a - i) * S, dy = e - j, dz = (b - k) * S, d2 = dx * dx + dy * dy + dz * dz; if (d2 > rr) continue; const c = id(a, e, b); if (face[c] & 8) continue; const d = Math.sqrt(d2) || 1e-3, v = d2 < .3 ? 1 : trace(a, e, b, -dx / d + 1e-5, -dy / d + 1e-5, -dz / d + 1e-5, d); if (v) lamp[c] += w * v * (.25 + .75 * Math.max(0, -dy / d)) * 1.25 / (d2 + 1.3) * (1 - d2 / rr); }
    if (++q % 20 === 0) await breathe(.7 + q / lamps.length * .2);
  }
  // light bouncing from surface to surface
  const bounce = async (L0, k, n) => { let A = L0.slice(), B = new Float32Array(N); for (let it = 0; it < n; it++) { for (let z = 1; z < NZ - 1; z++) for (let y = 0; y < NY; y++) for (let x = 1, c = id(1, y, z); x < NX - 1; x++, c++) { if (face[c] & 8) continue; const s = A[c], f = face[c]; B[c] = L0[c] + k / 6 * ((f & 1 ? s * .7 : A[c + 1]) + (face[c - 1] & 1 ? s * .7 : A[c - 1]) + (f & 4 ? s * .7 : A[c + DZ]) + (face[c - DZ] & 4 ? s * .7 : A[c - DZ]) + (f & 2 || y === NY - 1 ? s * .5 : A[c + DY]) + (y === 0 || face[c - DY] & 2 ? s * .4 : A[c - DY])); } [A, B] = [B, A]; await breathe(.92); } return A; };
  const a = await bounce(sky, .5, 5), b = await bounce(lamp, .8, 6), out = new Uint8Array(N * 2);
  for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = id(i, j, k), edge = i < 1 || k < 1 || i >= NX - 1 || k >= NZ - 1 || j === NY - 1; let u = a[c], v = b[c]; if (face[c] & 8) { let n = 0; u = v = 0; for (const o of [1, -1, DZ, -DZ, DY]) { const e = c + o; if (e >= 0 && e < N && !(face[e] & 8)) { u += a[e]; v += b[e]; n++; } } if (n) { u /= n; v /= n; } } out[c * 2] = edge ? 255 : Math.min(255, Math.sqrt(Math.min(1, u * .98)) * 255); out[c * 2 + 1] = edge ? 0 : Math.min(255, Math.sqrt(v / 2) * 255); }
  const tx = new THREE.Data3DTexture(out, NX, NY, NZ); tx.format = THREE.RGFormat; tx.minFilter = tx.magFilter = THREE.LinearFilter; tx.unpackAlignment = 1; tx.needsUpdate = true; VOL.vol.value = tx; step(1);
}
// Teach a standard material to read the light volume (and the floor mirror)
export function lit(m, mirror) {
  const prev = m.onBeforeCompile; m.onBeforeCompile = (s, r) => {
    prev?.call(m, s, r); Object.assign(s.uniforms, VOL);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\n vec4 wpp = vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wpp = instanceMatrix*wpp;\n#endif\n vWp = (modelMatrix*wpp).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; uniform highp sampler3D vol; uniform float lampK, mirrorY, mirrorK; uniform vec3 lampC; uniform sampler2D mirror; uniform mat4 mirrorM;
      vec2 volAt(vec3 p){ vec3 q=(p-vec3(${X0}.,${Y0},${Z0}.))/vec3(${NX * S}.,${NY}.,${NZ * S}.); if(any(lessThan(q,vec3(-.001)))||any(greaterThan(q,vec3(1.)))) return vec2(1.,0.); vec2 v=texture(vol,q).rg; v*=v; return vec2(v.x,v.y*2.); }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
      { vec3 wn = inverseTransformDirection(normal, viewMatrix), gn = normalize(cross(dFdx(vWp),dFdy(vWp))); if(dot(gn, cameraPosition-vWp)<0.) gn=-gn;
        vec2 L = volAt(vWp + gn*vec3(.36,.5,.36)); vec3 lampL = lampC*lampK*L.y*(.86+.24*wn.y);
        reflectedLight.indirectDiffuse *= L.x; reflectedLight.indirectSpecular *= mix(L.x*L.x, L.x, .4);
        reflectedLight.indirectDiffuse += lampL*material.diffuseColor;
        vec3 vd = normalize(cameraPosition-vWp), rd = reflect(-vd, normalize(mix(gn,wn,.5))); float fr = pow(1.-saturate(dot(vd,wn)),5.), gl = saturate(1.-material.roughness*1.05);
        float rl = volAt(vWp + gn*.4 + rd*1.6).y; reflectedLight.indirectSpecular += lampC*lampK*rl*rl*gl*gl*(material.specularColor+fr*.6)*1.4;
        ${mirror ? `if(mirrorK>0. && gn.y>.9 && abs(vWp.y-mirrorY)<.06){ vec4 mp=mirrorM*vec4(vWp,1.); vec2 mu=mp.xy/mp.w+wn.xz*.025; vec3 mr=textureLod(mirror,mu,1.2).rgb*.5+textureLod(mirror,mu,2.6).rgb*.5; float k=mirrorK*(.07+.75*fr)*gl; reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, vec3(0.), min(1.,k*2.)) ; reflectedLight.directSpecular += mr*k; }` : ''}
      }`);
  }; m.customProgramCacheKey = () => 'lit' + (mirror ? 1 : 0) + (m.userData.key || ''); return m;
}
