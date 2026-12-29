// Everything around the building: gate, fence, road, field, shops, trees, neighbourhood.
// Layout follows the satellite view: Ashiyan City Rd in front, Poisa Bazar to the west, NUB Central Field to the east.
import * as THREE from 'three';
import { rnd, rr, pick, T, tex, canvas } from './textures.js';
import { Batch } from './batch.js'; import { photo, IMG } from './assets.js'; import { lit } from './lightvol.js';
export const ROADS = [[-210, 17, 210, 34], [-72, 34, -60, 210], [54, -140, 66, 17], [-150, -140, 210, -128], [-150, -140, -138, 17], [184, -128, 196, 17]];
export const FIELD = [78, -88, 172, -14];

function stoneTiles() { // regular grey floor tiles cut from a scanned stone photo
  return tex(canvas(1024, 1024, (g, w) => { g.fillStyle = '#6a6a66'; g.fillRect(0, 0, w, w); const im = IMG.stoneD, src = []; { const N = 64, d = canvas(N, N, x => x.drawImage(im, 0, 0, N, N)).getContext('2d').getImageData(0, 0, N, N).data, all = []; for (let y = 0; y < N - 11; y++) for (let x = 0; x < N - 11; x++) { let lo = 999, hi = 0; for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) { const l = d[((y + j) * N + x + i) * 4 + 1]; lo = Math.min(lo, l); hi = Math.max(hi, l); } all.push([hi - lo, x * 16, y * 16]); } all.sort((a, b) => a[0] - b[0]); for (const [, x, y] of all) if (src.length < 6 && !src.some(s => Math.hypot(s[0] - x, s[1] - y) < 60)) src.push([x, y]); } for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const [a, b] = pick(src); g.drawImage(im, a + 8, b + 8, 160, 160, i * 256 + 2, j * 256 + 2, 252, 252); g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,' + rnd() * .2 + ')' : 'rgba(150,160,150,' + rnd() * .16 + ')'; g.fillRect(i * 256 + 2, j * 256 + 2, 252, 252); } }), 2.4);
}
function bookRow() { // six shelves full of book sets, painted once and repeated along the shelves
  return tex(canvas(1024, 768, (g, W, H) => { g.fillStyle = '#15181b'; g.fillRect(0, 0, W, H); const C = ['#23457e', '#2c5aa0', '#7a2a25', '#9c3b2b', '#2c6b46', '#c79a2c', '#e6e1d2', '#5a3a78', '#1f2a3a', '#b9502f', '#3f7f8c', '#d9d9d9'];
    for (let q = 0; q < 6; q++) { const y1 = (q + 1) * 128 - 8; let x = 2; while (x < W - 14) { const c = pick(C), n = 1 + Math.floor(rnd() * rnd() * 14), bw = rr(9, 21), bh = rr(78, 108); for (let i = 0; i < n && x + bw < W - 2; i++, x += bw) { const h = bh + rr(-2, 2); g.fillStyle = c; g.fillRect(x, y1 - h, bw - 1, h); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 1, y1 - h, 2, h); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + bw - 4, y1 - h, 3, h); g.fillStyle = c === '#e6e1d2' || c === '#d9d9d9' ? '#7a2a25' : '#ead9a4'; g.fillRect(x + 2, y1 - h * .82, bw - 5, 4); g.fillRect(x + 2, y1 - h * .62, bw - 5, h * .22); if (n > 1) { g.fillStyle = '#fff'; g.fillRect(x + 2, y1 - 20, bw - 5, 11); } } if (rnd() < .22) x += rr(8, 40); } } }));
}
function codeScreen() { return tex(canvas(512, 512, (g, w) => { g.fillStyle = '#1c2230'; g.fillRect(0, 0, w, w); g.fillStyle = '#39445c'; g.fillRect(0, 0, 60, w); for (let y = 10, d = 1; y < w; y += 17) { d = Math.max(0, Math.min(5, d + pick([-1, 0, 0, 1]))); let x = 76 + d * 22; for (let i = 0; i < 1 + rnd() * 5 && x < w - 40; i++) { const l = rr(18, 80); g.fillStyle = pick(['#8be9fd', '#ffb86c', '#50fa7b', '#ff79c6', '#f8f8f2', '#f8f8f2']); g.fillRect(x, y, l, 7); x += l + 9; } } }), .62); }
export function materials(out) {
  const S = (o, u, mirror) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, ...o }); Object.assign(m.userData, u); return lit(m, mirror); };
  const [fc, fe] = T.facade(), pbr = (k, z, o, n = 1) => ({ map: photo(k + 'D', z), normalMap: photo(k + 'N', z), roughnessMap: photo(k + 'R', z), aoMap: photo(k + 'R', z), roughness: 1, normalScale: new THREE.Vector2(n, n), ...o });
  const stone = stoneTiles();
  return {
    brick: S(pbr('brick', 1.7, { color: new THREE.Color(1.1, .98, .92) }, 1.1)), tile: S({ map: T.tile(), roughness: .3 }), paver: S(pbr('tile', 2.6, { roughness: .62 }), { noCast: true }, 1), floor: S({ map: stone, bumpMap: stone, bumpScale: .6, roughness: .36 }, { noCast: true }, 1),
    raw: S(pbr('conc', 4, { map: tex(canvas(1024, 1024, g => { g.filter = 'saturate(.22) brightness(1.75) contrast(.62)'; g.drawImage(IMG.concD, 0, 0); }), 4) })), conc: S({ map: T.conc(), normalMap: photo('concN', 4), roughness: .85 }), wood: S(pbr('wood', 1.3, { roughness: .8, color: new THREE.Color(1.9, 2.3, 2.1) }), { noCast: true }), paint: S({ roughness: .62 }, { noCast: true }), steel: S({ roughness: .42, metalness: .75 }),
    plaster: S({ roughness: .7 }), gloss: S({ roughness: .22 }, { noCast: true }), steel2: S({ roughness: .5, metalness: .25 }, { noCast: true }), books: S({ map: bookRow(), roughness: .75 }, { noCast: true }),
    grass: S(pbr('grass', 5, {}), { noCast: true }), road: S(pbr('road', 8, { color: new THREE.Color(1.9, 1.7, 1.45) }, .4), { noCast: true }),
    facade: S({ map: fc, emissiveMap: fe, emissive: 0xffffff, emissiveIntensity: 0 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe2b8, emissiveIntensity: 1.1 }), screen: new THREE.MeshBasicMaterial({ vertexColors: true, map: codeScreen() }),
    street: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffc47a, emissiveIntensity: .6 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x4aa0e6, metalness: .92, roughness: .04, transparent: true, opacity: .9, envMapIntensity: 1.7, depthWrite: false }),
    glassw: new THREE.MeshStandardMaterial({ color: 0x8fb0c0, metalness: .7, roughness: .06, transparent: true, opacity: .24, envMapIntensity: 1.6, depthWrite: false }),
    sheet: S({ transparent: true, opacity: .6, roughness: .5, depthWrite: false, side: THREE.DoubleSide }, { noCast: true }),
    sign: lit(new THREE.MeshStandardMaterial({ map: out.signTex, transparent: true, alphaTest: .3, roughness: .5, emissive: 0xffffff, emissiveMap: out.signTex, emissiveIntensity: .1 })),
    water: new THREE.MeshStandardMaterial({ color: 0x2c4238, metalness: .6, roughness: .05, envMapIntensity: 1.3 }),
  };
}
// Wooden doors that swing open when you come near
export class Doors {
  constructor(scene, list) {
    this.l = list; const g = new THREE.BoxGeometry(1, 2.26, .05); g.translate(.5, 1.13, 0); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i), u.getY(i) * 2.2);
    this.m = new THREE.InstancedMesh(g, lit(new THREE.MeshStandardMaterial({ map: photo('woodD', 1.31), roughness: .5, color: new THREE.Color(1.5, 1.7, 1.5) })), list.length); this.h = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .22, .13), lit(new THREE.MeshStandardMaterial({ color: 0xcfd3d6, metalness: .9, roughness: .25 })), list.length); for (const m of [this.m, this.h]) { m.frustumCulled = false; m.receiveShadow = true; scene.add(m); } list.forEach((d, i) => { d.a = -1; this.set(i, 0); });
  }
  set(i, a) { const d = this.l[i]; if (d.a === a) return; d.a = a; const M = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), d.ry + a * 1.5), c = Math.cos(d.ry), s = Math.sin(d.ry), hx = d.x - c * d.w / 2, hz = d.z + s * d.w / 2; this.m.setMatrixAt(i, M.compose(new THREE.Vector3(hx, d.y, hz), q, new THREE.Vector3(d.w, 1, 1))); this.h.setMatrixAt(i, M.compose(new THREE.Vector3(hx, d.y + 1.05, hz).add(new THREE.Vector3(d.w - .12, 0, 0).applyQuaternion(q)), q, new THREE.Vector3(1, 1, 1))); this.m.instanceMatrix.needsUpdate = this.h.instanceMatrix.needsUpdate = true; }
  update(dt, p) { this.l.forEach((d, i) => { const n = Math.abs(d.y - p.y) < 1.2 && Math.hypot(d.x - p.x, d.z - p.z) < 2.3 ? 1 : 0; if (d.a !== n) this.set(i, Math.max(0, Math.min(1, d.a + (n ? 1 : -1) * dt * 2.6))); }); }
}

// The main gate swings open for people and cars
export class Gate {
  constructor(scene, g) { this.g = g; this.m = [-1, 1].map(s => { const m = new THREE.Mesh(g.leaf, lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .1 }))); m.position.set(g.at[0] + s * 3.45, 0, 12); m.scale.x = -s; m.material.side = THREE.DoubleSide; m.castShadow = m.receiveShadow = true; scene.add(m); return m; }); }
  update(dt, p) { const g = this.g, n = Math.hypot(p.x - g.at[0], p.z - g.at[1]) < (p.car ? 15 : 6.5) ? 1 : 0; g.a = Math.max(0, Math.min(1, g.a + (n ? 1 : -1) * dt * .9)); g.box.on = g.a < .55; const e = g.a * g.a * (3 - 2 * g.a) * 1.5; this.m[0].rotation.y = e; this.m[1].rotation.y = -e; }
}
// Ceiling fans: only the ones near you are drawn and turned
export class Fans {
  constructor(scene, l) { this.l = l; this.t = 0; const g = woodGeo(b => { b.geo('t', new THREE.CylinderGeometry(.09, .11, .13, 12), new THREE.Matrix4(), 0xe8e8e4); for (let i = 0; i < 3; i++) b.geo('t', new THREE.BoxGeometry(.58, .012, .13), new THREE.Matrix4().makeRotationY(i * 2.0944).multiply(new THREE.Matrix4().makeTranslation(.38, -.02, 0)), 0xf0eee8); }); this.m = new THREE.InstancedMesh(g, lit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 })), 60); this.m.frustumCulled = false; this.m.count = 0; scene.add(this.m); this.M = new THREE.Matrix4(); }
  update(dt, p) { this.t += dt * 9; let n = 0; for (const [x, y, z] of this.l) if (n < 60 && Math.abs(y - 3 - p.y) < 2.5 && Math.hypot(x - p.x, z - p.z) < 26) this.m.setMatrixAt(n++, this.M.makeRotationY(this.t + x).setPosition(x, y, z)); this.m.count = n; this.m.instanceMatrix.needsUpdate = true; }
}
export function lampPools(scene, out) {
  const m = new THREE.MeshBasicMaterial({ color: 0xffb566, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: tex(canvas(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#888'); q.addColorStop(.4, '#444'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); })) }), g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), im = new THREE.InstancedMesh(g, m, out.street.length), M = new THREE.Matrix4();
  out.street.forEach(([x, y, z, r], i) => im.setMatrixAt(i, M.makeScale(r, 1, r).setPosition(x, y, z))); im.frustumCulled = false; im.renderOrder = 3; scene.add(im); return im;
}
export function buildWorld(B, P, out) {
  const solid = (m, xa, ya, za, xb, yb, zb, c, e) => { B.box(m, xa, ya, za, xb, yb, zb, c); P.box(xa, ya, za, xb, yb, zb, e); }, cyl = (m, x, y, z, r, h, c, r2 = r) => B.geo(m, new THREE.CylinderGeometry(r2, r, h, 12), new THREE.Matrix4().makeTranslation(x, y + h / 2, z), c);
  const signs = out.signs, onRoad = (x, z, m = 0) => ROADS.some(r => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m);
  // ground is split into tiles for nicer lighting; road strips sit slightly higher
  B.box('grass', -420, -1, -420, 420, 0, 420, 0xffffff);
  ROADS.forEach((r, i) => B.box('road', r[0], -.5, r[1], r[2], .03 + i * .004, r[3], 0xffffff));
  B.box('raw', -54, -.5, 3.6, 54, .05, 11.8, new THREE.Color(1.25, 1.05, .82)); B.box('raw', -56, -.5, 11.8, 54, .04, 17.6, new THREE.Color(1.45, 1.1, .72));
  B.box('grass', -43, .05, 10.95, 52, .13, 11.8); B.box('brick', -43, .05, 10.8, 52, .2, 10.95);
  // fence + gate
  const fence = (ax, a, b, c) => { for (let q = a; q < b - .1; q += 3.5) { const e = Math.min(b, q + 3.5), box = (m, p, y0, r, y1, t, cc) => ax ? B.box(m, p, y0, c - t, r, y1, c + t, cc) : B.box(m, c - t, y0, p, c + t, y1, r, cc); box('brick', q, 0, q + .5, 2.3, .25); box('conc', q - .06, 2.3, q + .56, 2.42, .31); box('brick', q, 0, e, .5, .14); box('paint', q, 1.95, e, 2, .025, 0x22262a); box('paint', q, .7, e, .75, .025, 0x22262a); for (let w = q + .62; w < e - .05; w += .17) box('paint', w, .5, w + .025, 2.15, .0125, 0x22262a); } ax ? P.box(a, 0, c - .2, b, 2.4, c + .2, { see: true }) : P.box(c - .2, 0, a, c + .2, 2.4, b, { see: true }); };
  fence(1, -43.6, 55, 12); fence(0, -85.5, 12, -55); fence(0, -85.5, 12, 52); fence(1, -55, 52, -85.5);
  // main vehicle gate at the left end, next to the tower: two slatted leaves that open when you come near
  for (const x of [-51.1, -43.6]) { solid('brick', x - .3, 0, 11.7, x + .3, 2.9, 12.3); B.box('conc', x - .38, 2.9, 11.62, x + .38, 3.05, 12.38); }
  const leaf = woodGeo(b => { const h = 2.5, L = 3.42; for (const x of [.05, L / 2, L - .05]) b.box('t', x - .045, .1, -.035, x + .045, h + .1, .035, 0x3a2a22); for (const y of [.14, 1.3, h + .06]) b.box('t', 0, y - .04, -.03, L, y + .04, .03, 0x3a2a22); for (let i = 0; i < 15; i++) b.box('t', .08, .24 + i * .156, .02, L - .08, .34 + i * .156, .045, i % 5 === 2 ? 0x8a5c3c : 0x7a4e33); });
  out.gate = { leaf, a: 0, box: P.box(-50.8, 0, 11.9, -43.9, 2.6, 12.1, { see: true }), at: [-47.35, 12] };
  // guard booth: brick base, white frame, glass, flat roof
  solid('brick', -54.6, 0, 8.7, -52, 1, 11.3); B.box('glassw', -54.5, 1, 8.8, -52.1, 2.3, 11.2); for (const x of [-54.55, -53.3, -52.05]) for (const z of [8.75, 11.25]) B.box('paint', x - .05, 1, z - .05, x + .05, 2.3, z + .05, 0xf4f4f0); B.box('paint', -54.6, 1.75, 8.7, -52, 1.79, 11.3, 0xf4f4f0); B.box('conc', -55, 2.3, 8.3, -51.6, 2.5, 11.7, 0xf6f3ec); P.box(-54.6, 1, 8.7, -52, 2.4, 11.3);
  // the row of tall white fluted columns along the driveway - the campus landmark
  { const H = 6.6, R = .43, g = new THREE.CylinderGeometry(R * .86, R, H, 80, 1, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 - .085 * Math.pow(Math.abs(Math.sin(a * 10)), .7); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); const W = 0xefece4, m = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), cap = new THREE.LatheGeometry([[.37, 0], [.42, .06], [.38, .12], [.5, .3], [.5, .34]].map(q => new THREE.Vector2(...q)), 24), base = new THREE.LatheGeometry([[.6, 0], [.62, .08], [.55, .15], [.5, .2], [.54, .27], [.45, .34]].map(q => new THREE.Vector2(...q)), 24), vol = new THREE.TorusGeometry(.13, .055, 8, 18), dot = new THREE.CylinderGeometry(.06, .06, .82, 10).rotateX(Math.PI / 2);
    for (const x of [-40, -31.5, -23, -14.5, -6, 2.5, 11, 19.5, 28, 36.5, 45]) { const z = 10.1; solid('plaster', x - .68, 0, z - .68, x + .68, .5, z + .68, W); B.geo('plaster', base, m(x, .5, z), W); B.geo('plaster', g, m(x, .8 + H / 2, z), W); const t = .8 + H; B.geo('plaster', cap, m(x, t - .05, z), W); B.box('plaster', x - .5, t + .16, z - .36, x + .5, t + .3, z + .36, W); for (const s of [-1, 1]) { for (const q of [-.36, .36]) B.geo('plaster', vol, m(x + s * .48, t + .12, z + q), W); B.geo('plaster', dot, m(x + s * .48, t + .12, z), W); } B.box('plaster', x - .6, t + .3, z - .6, x + .6, t + .46, z + .6, W); P.box(x - .42, .5, z - .42, x + .42, t + .4, z + .42); }
  }
  // flag poles, banner on the fence, alpana painted on the driveway
  [0x006a4e, 0x4b2a78, 0xf3f3f3, 0xc62828, 0x1f6fb5].forEach((c, i) => { const x = 13.5 + i * 1.1; cyl('steel', x, 0, 11.4, .035, 7.6, 0xd8d8d8); B.box('paint', x + .04, 6.5, 11.39, x + .9, 7.1, 11.41, c); if (!i) B.geo('paint', new THREE.CylinderGeometry(.18, .18, .03, 18).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(x + .42, 6.8, 11.4), 0xe02020); });
  signs.big('gate', -35.5, 1.35, 12.36, 8.6, 1.18, 0); signs.big('gate', 33, 1.35, 12.36, 8.6, 1.18, 0);
  for (const [x, z, r] of [[-31.5, 6.2, 4.6], [0, 7, 5], [24, 6.6, 4.2]]) { const g = new THREE.PlaneGeometry(r, r).rotateX(-Math.PI / 2), u = g.attributes.uv, q = signs.slots.alpana; for (let i = 0; i < 4; i++) u.setXY(i, q[0] + (q[2] - q[0]) * u.getX(i), q[1] + (q[3] - q[1]) * u.getY(i)); B.geo('sign', g, new THREE.Matrix4().makeTranslation(x, .062, z)); }
  // three storey brick building beside the campus
  solid('brick', -74, 0, -26, -61, 10.4, -4); B.box('paint', -74.3, 10.4, -26.3, -60.7, 10.75, -3.7, 0x2e62b0); for (let f = 0; f < 3; f++) { B.box('conc', -74.1, 3.4 + f * 3.4, -26.1, -60.9, 3.55 + f * 3.4, -3.9); for (let z = -24.4; z < -6; z += 3.3) { B.box('glassw', -60.97, 1.1 + f * 3.4, z, -60.93, 2.7 + f * 3.4, z + 1.7); B.box('paint', -60.99, 1.1 + f * 3.4, z, -60.96, 2.7 + f * 3.4, z + 1.7, 0x25303a); } for (let x = -73; x < -62; x += 3.3) B.box('paint', x, 1.1 + f * 3.4, -3.98, x + 1.7, 2.7 + f * 3.4, -3.95, 0x25303a); } out.blocks.push([-74, -26, 13, 22]);
  // benches
  for (const [x, z] of [[-12, 7.6], [12, 7.6], [-26, 4.6], [30, 4.6], [-12, -8], [12, -8], [-15, -24], [15, -24], [-15, -34], [15, -36]]) { const y = z < -16 ? .03 : z < 0 ? 1.2 : .05; solid('wood', x - 1.1, y + .4, z - .25, x + 1.1, y + .47, z + .25, 0xa86f3d); for (const a of [-.9, .9]) B.box('conc', x + a - .08, y, z - .2, x + a + .08, y + .4, z + .2); P.box(x - 1.1, y, z - .25, x + 1.1, y + .47, z + .25, { see: true }); out.benches.push({ x, y, z, h: z < 0 ? (x < 0 ? Math.PI / 2 : -Math.PI / 2) : 0 }); }
  for (const x of [-14, 14]) for (const z of [-3.5]) { solid('brick', x - 1.2, 1.2, z - 1.2, x + 1.2, 1.7, z + 1.2); out.shrubs.push([x, 1.7, z, 2, 1.8]); }
  // tea stalls, carts, wood pile and red kiosk seen in Street View
  for (const x of [-38, -22, 26, 43]) { solid('wood', x - 1.3, .04, 14.6, x + 1.3, 1, 15.8, 0x9a3b2c); for (const a of [-1.25, 1.25]) B.box('wood', x + a - .04, 1, 14.7, x + a + .04, 2.2, 14.78, 0x5b3a22); B.box('paint', x - 1.6, 2.2, 14.3, x + 1.6, 2.28, 17, pick([0xc62828, 0x1f6fb5, 0x2e8b57])); signs.big('tong', x, 1.95, 15.85, 2.4, .5, 0); for (let i = 0; i < 6; i++) cyl('paint', x - 1 + i * .4, 1, 15.2, .08, .25, pick([0xf2c14e, 0xffffff, 0xd1495b])); for (const a of [-1, 1]) solid('wood', x + a - .6, .04, 17.2, x + a + .6, .45, 17.5, 0x8a5b34); }
  solid('paint', 11, .04, 14.4, 12.8, 2.1, 15.4, 0xa3231d); B.box('steel', 10.9, 2.1, 14.2, 12.9, 2.18, 15.8, 0x8d9296); for (let i = 0; i < 9; i++) B.box('steel', 11.12, 1.02 + i * .1, 15.4, 12.68, 1.1 + i * .1, 15.42, 0x9aa0a4); B.box('wood', 11, .92, 15.4, 12.8, .97, 15.68); for (let i = 0; i < 8; i++) B.box('paint', 11.05 + i * .23, .1, 15.4, 11.07 + i * .23, .9, 15.412, 0x6f1712); for (let i = 0; i < 9; i++) B.box('wood', 16 + rnd() * .3, .04 + i * .12, 14.4, 20 - rnd() * .4, .15 + i * .12, 15.6, 0x6b5138); P.box(16, 0, 14.4, 20, 1.1, 15.6);
  // Poisa Bazar shed (west)
  solid('conc', -136, 0, -52, -78, 9, 4, 0xe3dccb); B.box('steel', -137, 9, -53, -77, 9.6, 5, 0x6f8fae); solid('conc', -104, 0, -84, -82, 9, -52, 0xe3dccb); B.box('steel', -105, 9, -85, -81, 9.6, -52, 0x6f8fae); for (let x = -132; x < -82; x += 6) B.box('glassw', x, .3, 4, x + 4.4, 3.6, 4.05); for (let x = -132; x < -82; x += 6) B.box('paint', x, .3, 3.9, x + 4.4, 3.6, 4.02, 0x28323a); signs.big('bazar', -107, 6.4, 4.08, 14, 3.5, 0);
  // football field
  const [a, b, c, d] = FIELD, white = 0xffffff, ln = (x0, z0, x1, z1) => B.box('paint', x0, 0, z0, x1, .05, z1, white);
  B.box('grass', a, 0, b, c, .035, d, 0xc4e39a); for (const z of [b + 4, d - 4.15]) ln(a + 4, z, c - 4, z + .15); for (const x of [a + 4, c - 4.15, (a + c) / 2]) ln(x, b + 4, x + .15, d - 4); for (let i = 0; i < 48; i++) { const q = i / 48 * Math.PI * 2, x = (a + c) / 2 + Math.cos(q) * 8, z = (b + d) / 2 + Math.sin(q) * 8; ln(x - .3, z - .3, x + .3, z + .3); }
  for (const [x, s] of [[a + 4, -1], [c - 4, 1]]) { const m = (b + d) / 2; ln(Math.min(x, x - s * 13), m - 15, Math.max(x, x - s * 13), m - 14.85); ln(Math.min(x, x - s * 13), m + 14.85, Math.max(x, x - s * 13), m + 15); ln(x - s * 13, m - 15, x - s * 13 + .15, m + 15); for (const z of [m - 3.6, m + 3.6]) { cyl('paint', x, 0, z, .07, 2.5, white); P.box(x - .1, 0, z - .1, x + .1, 2.5, z + .1); } B.box('paint', x - .07, 2.44, m - 3.6, x + .07, 2.58, m + 3.6, white); for (let i = 0; i <= 18; i++) B.beam('paint', x, 2.5, m - 3.6 + i * .4, x + s * 1.8, 0, m - 3.6 + i * .4, .015, 0xeeeeee); for (let i = 0; i < 7; i++) B.beam('paint', x + s * .26 * i, 2.5 - .36 * i, m - 3.6, x + s * .26 * i, 2.5 - .36 * i, m + 3.6, .015, 0xeeeeee); }
  signs.big('field', 100, 3.2, -11.95, 12, 1.2, 0); for (const x of [94.5, 105.5]) cyl('steel', x, 0, -12.1, .1, 3.8, 0x888888);
  // ponds
  for (const [x, z, r] of [[-30, -108, 17], [120, -108, 15]]) B.geo('water', new THREE.CylinderGeometry(r, r, .06, 40), new THREE.Matrix4().makeScale(1.6, 1, .8).setPosition(x, .03, z)), P.box(x - r * 1.4, 0, z - r * .55, x + r * 1.4, 1, z + r * .55, { see: true });
  // street poles
  const poles = []; for (let x = -200; x <= 200; x += 28) if (!(x < -56 && x > -76)) poles.push(x); poles.forEach((x, i) => { cyl('conc', x, 0, 35.2, .16, 8.5, 0xbdb7ab, .1); P.box(x - .2, 0, 35, x + .2, 8, 35.4); B.box('paint', x - .9, 7.6, 35.15, x + .9, 7.72, 35.27, 0x4a4a4a); B.beam('steel', x, 7.2, 35.2, x, 7.7, 32.6, .07, 0x666666); B.box('street', x - .18, 7.58, 32.2, x + .18, 7.68, 32.9); out.street.push([x, .075, 31, 20]); if (i) for (const o of [-.8, 0, .8]) for (let q = 0; q < 6; q++) { const p = poles[i - 1], f = t => 7.72 - Math.sin(t * Math.PI) * .9, u = q / 6, w = (q + 1) / 6; B.beam('paint', p + (x - p) * u + o, f(u), 35.2, p + (x - p) * w + o, f(w), 35.2, .025, 0x1a1a1a); } });
  for (const [x, z] of [[-53.4, 7.2], [-19, 10.4], [23.6, 10.4], [48, 7.6]]) { cyl('paint', x, 0, z, .06, 3.6, 0x22262a); B.box('street', x - .2, 3.6, z - .2, x + .2, 4, z + .2); out.street.push([x, .125, z, 11]); B.box('paint', x - .26, 4, z - .26, x + .26, 4.08, z + .26, 0x22262a); }
  // apartments
  const bl = (x, z, w, dd) => { const n = Math.floor(rr(3, 9)), h = n * 3.2, col = pick([0xffffff, 0xf2d9c2, 0xd9e4ea, 0xf0e3b8, 0xe0c0ae, 0xcfd8c6]); solid('facade', x - w / 2, 0, z - dd / 2, x + w / 2, h, z + dd / 2, col); B.box('conc', x - w / 2 - .3, h, z - dd / 2 - .3, x + w / 2 + .3, h + .35, z + dd / 2 + .3); B.box('conc', x - 2, h, z - 2, x + 2, h + 2.8, z + 2, col); cyl('paint', x + w / 4, h, z, 1, 1.8, 0x1d1f22); out.blocks.push([x - w / 2, z - dd / 2, w, dd]); };
  for (let x = -200; x <= 200; x += 21) for (let z = 50; z <= 190; z += 25) { const px = x + rr(-3, 3), pz = z + rr(-3, 3); if (!onRoad(px, pz, 10) && rnd() < .8) bl(px, pz, rr(11, 15.5), rr(11, 16)); }
  for (let x = -200; x <= 205; x += 24) for (const z of [-158, -186]) if (rnd() < .8) bl(x + rr(-3, 3), z + rr(-3, 3), rr(12, 17), rr(12, 16));
  for (const z of [-110, -80, -50, -20]) bl(-180, z, 14, 15); for (const z of [-104, -70, -36, 0]) bl(208, z, 13, 15);
  // rickshaws
  for (const [x, z] of [[-10, 19], [-13, 19], [37, 19]]) { const M = (dx, dy, dz) => new THREE.Matrix4().makeTranslation(x + dx, dy, z + dz); for (const [dx, dz] of [[-.5, .5], [-.5, -.5], [1.4, 0]]) B.geo('paint', new THREE.TorusGeometry(.36, .035, 6, 20), M(dx, .4, dz), 0x111111); B.box('paint', x - 1, .55, z - .45, x, .8, z + .45, 0xc2185b); B.box('paint', x - 1.05, .8, z - .45, x - .9, 1.4, z + .45, 0x1565c0); for (let i = 0; i < 6; i++) { const q = i / 5 * 1.6; B.box('paint', x - .95 - Math.cos(q) * .1 + Math.sin(q) * .9 - .2, 1.2 + Math.cos(q) * .75, z - .5, x - .95 + Math.sin(q) * .9 + .15, 1.26 + Math.cos(q) * .75, z + .5, pick([0xffc107, 0xe53935, 0x43a047])); } B.beam('steel', x, .6, z, x + 1.4, .7, z, .05, 0x333333); B.beam('steel', x + 1.4, .4, z, x + 1.2, 1.15, z, .05, 0x333333); B.box('paint', x + .6, .95, z - .12, x + .9, 1.03, z + .12, 0x111111); P.box(x - 1.1, 0, z - .55, x + 1.7, 1.4, z + .55, { see: true }); }
}

// ---- Trees & grass (instanced) ----
function leafMat(map) {
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: .42, side: THREE.DoubleSide, vertexColors: true });
  m.onBeforeCompile = s => { s.uniforms.uT = leafMat.time; s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 wp0 = instanceMatrix * vec4(position,1.); transformed += vec3(sin(uT*1.3+wp0.x*.6+wp0.y),0.,cos(uT*1.1+wp0.z*.6)) * .035 * min(position.y,4.);'); };
  return m;
}
leafMat.time = { value: 0 }; export const windTime = leafMat.time;
function cards(list, up = .9) { // list: [x,y,z,size, centre xyz]
  const B = new Batch(), g = new THREE.PlaneGeometry(1, 1), M = new THREE.Matrix4(), q = new THREE.Quaternion(), n = new THREE.Vector3();
  const P = [], N = [], U = [], C = [], I = [];
  for (const [x, y, z, s, cx, cy, cz, r] of list) {
    q.setFromEuler(new THREE.Euler(rr(-1, 1), rnd() * 6.3, rr(-1, 1))); M.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)); const b = P.length / 3, v = new THREE.Vector3(), sh = Math.min(1.15, .72 + .45 * Math.hypot(x - cx, y - cy, z - cz) / r) * (.8 + .2 * Math.max(0, Math.min(1, (y - cy) / r + .5)));
    for (let i = 0; i < 4; i++) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(M); P.push(v.x, v.y, v.z); n.set(v.x - cx, v.y - cy + r * up, v.z - cz).normalize(); N.push(n.x, n.y, n.z); U.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i)); C.push(sh, sh, sh); } I.push(b, b + 2, b + 1, b + 2, b + 3, b + 1);
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); o.setIndex(I); return o;
}
function woodGeo(fn) { const b = new Batch(); fn(b); const o = b.b.t, g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', o.p, 3], ['normal', o.n, 3], ['uv', o.u, 2], ['color', o.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(o.i); return g; }
const cells = (l, s) => { const o = {}; for (const p of l) (o[Math.floor(p[0] / s) + ',' + Math.floor(p[2] / s)] ||= []).push(p); return Object.values(o); };
export function plant(scene, P, out) {
  const bark = new THREE.MeshStandardMaterial({ vertexColors: true, map: photo('barkD', .8), normalMap: photo('barkN', .8), roughness: 1, color: 0xffffff }), lm = leafMat(T.leaf()), types = [];
  for (let t = 0; t < 3; t++) { // broad street trees
    const blobs = [], w = woodGeo(b => { let p = [0, 0, 0]; for (let i = 0; i < 4; i++) { const n = [p[0] + rr(-.22, .22), p[1] + .85, p[2] + rr(-.22, .22)]; b.beam('t', ...p, ...n, .34 - i * .05, 0xe8dccb); p = n; } for (let i = 0; i < 6; i++) { const a = i / 6 * 6.3 + rnd(), r = rr(1.3, 2.5), e = [p[0] + Math.cos(a) * r, p[1] + rr(1, 2.3), p[2] + Math.sin(a) * r]; b.beam('t', ...p, ...e, .13, 0xe8dccb); blobs.push([...e, rr(1.3, 1.8)]); } blobs.push([p[0], p[1] + 2.6, p[2], 1.8]); });
    const l = []; for (const [x, y, z, r] of blobs) for (let i = 0; i < 24; i++) { const a = rnd() * 6.3, e = Math.acos(rr(-1, 1)), q = r * Math.cbrt(rr(.25, 1)); l.push([x + Math.cos(a) * Math.sin(e) * q, y + Math.cos(e) * q * .7, z + Math.sin(a) * Math.sin(e) * q, rr(.95, 1.5), 0, 5, 0, 3.4]); } types.push([w, cards(l), lm]);
  }
  // palm (as in the poster and the official render)
  { const w = woodGeo(b => { for (let i = 0; i < 12; i++) b.geo('t', new THREE.CylinderGeometry(.17 - i * .004, .21 - i * .004, .62, 9), new THREE.Matrix4().makeTranslation(Math.sin(i * .13) * .25, .3 + i * .58, 0), i % 2 ? 0x8a7355 : 0x78634a); });
    const Pp = [], N = [], U = [], C = [], I = [], top = [Math.sin(11 * .13) * .25, 7.1, 0]; for (let f = 0; f < 20; f++) { const a = f * 2.4, lift = 1.15 - f * .075, L = 3.1; for (let s = 0; s < 7; s++) for (const e of [0, 1]) { const t = s / 6, r = t * L, y = top[1] + r * lift * (1 - t * .55) - t * t * 1.7, sd = e ? 1 : -1, wd = .62 * Math.sin(Math.min(1, t * 1.15 + .12) * Math.PI * .93); Pp.push(top[0] + Math.cos(a) * r - Math.sin(a) * wd * sd, y - Math.abs(wd) * .25, Math.sin(a) * r + Math.cos(a) * wd * sd); N.push(Math.cos(a) * .4, .85, Math.sin(a) * .4); U.push(t, e); C.push(.75 + .25 * t, 1, .7); if (s < 6 && !e) { const b = Pp.length / 3 - 1; I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } } }
    const g = new THREE.BufferGeometry(); for (const [k, x, n] of [['position', Pp, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(x, n)); g.setIndex(I);
    const ft = tex(canvas(256, 128, (c, w, h) => { c.strokeStyle = '#7d9a45'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 64); c.lineTo(256, 64); c.stroke(); for (let i = 0; i < 46; i++) for (const s of [-1, 1]) { c.strokeStyle = `hsl(${rr(76, 100)},45%,${rr(24, 40)}%)`; c.lineWidth = 4.4; c.beginPath(); c.moveTo(i * 5.6, 64); c.lineTo(i * 5.6 + 24, 64 + s * 62); c.stroke(); } })); types.push([w, g, leafMat(ft)]); }
  // shrub
  { const l = []; for (let i = 0; i < 26; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * .55; l.push([Math.cos(a) * r, rr(.2, .85), Math.sin(a) * r, rr(.5, .8), 0, .2, 0, .8]); } types.push([null, cards(l, .6), lm]); }
  const spots = [[], [], [], [], []], put = (t, x, z, s, y = 0, block = true) => { spots[t].push([x, y, z, s, rnd() * 6.3]); if (block) P.box(x - .22, 0, z - .22, x + .22, 3, z + .22, { see: true }); };
  for (const x of [-17.5, -10.5, 8, 17, 41, 49]) put(Math.floor(rnd() * 3), x, 13.4, rr(1.1, 1.4));
  for (const x of [-19, 7, 32]) put(Math.floor(rnd() * 3), x, 11.4, rr(.75, 1));
  const free = (x, z) => !ROADS.some(r => x > r[0] - 2 && x < r[2] + 2 && z > r[1] - 2 && z < r[3] + 2) && !(x > -58 && x < 54 && z > -88 && z < 17) && !(x > FIELD[0] - 2 && x < FIELD[2] + 2 && z > FIELD[1] - 2 && z < FIELD[3] + 2) && !(x > -139 && x < -76 && z > -87 && z < 7) && !out.blocks.some(b => x > b[0] - 3 && x < b[0] + b[2] + 3 && z > b[1] - 3 && z < b[1] + b[3] + 3) && !(Math.abs(z + 108) < 18 && (Math.abs(x + 30) < 32 || Math.abs(x - 120) < 30));
  for (let i = 0; i < 340; i++) { const x = rr(-205, 205), z = rr(-200, 200); if (free(x, z)) put(rnd() < .12 ? 3 : Math.floor(rnd() * 3), x, z, rr(.8, 1.5)); }
  for (let x = -205; x < 205; x += 9) for (const z of [36.8, 15]) if (free(x, z + (z > 20 ? 1 : -4)) && Math.abs(x) > 58) put(Math.floor(rnd() * 3), x + rr(-2, 2), z, rr(.9, 1.4));
  for (const [x, y, z, w, s] of out.shrubs) for (let q = -w / 2 + .4; q < w / 2; q += .75) spots[4].push([x + q, y, z + rr(-.2, .2), s, rnd() * 6.3]);
  for (const s of [-1, 1]) for (let x = 19.4; x < 42; x += .85) if (s > 0 || x < 28.2 || x > 34.8) spots[4].push([s * x, .75, .9, rr(.8, 1.1), rnd() * 6.3]);
  for (let x = -42.4; x < 51.5; x += .85) spots[4].push([x, .1, 11.4, rr(.7, .95), rnd() * 6.3]);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  types.forEach(([w, l, m], t) => { for (const [g, mat] of [[w, bark], [l, m]]) if (g) for (const sp of cells(spots[t], 75)) { const im = new THREE.InstancedMesh(g, mat, sp.length); sp.forEach(([x, y, z, s, r], i) => im.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(Y, r), new THREE.Vector3(s, s, s)))); im.castShadow = true; im.receiveShadow = true; im.computeBoundingSphere(); im.boundingSphere.radius += 1; if (mat !== bark) im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: .42, side: THREE.DoubleSide }); scene.add(im); } });
  // grass blades near the campus
  const gp = [], gn = [], gc = [], gi = []; for (let i = 0; i < 9; i++) { const a = rnd() * 6.3, r = rnd() * .22, x = Math.cos(a) * r, z = Math.sin(a) * r, h = rr(.12, .3), d = rnd() * 6.3, b = gp.length / 3; gp.push(x - Math.cos(d) * .014, 0, z - Math.sin(d) * .014, x + Math.cos(d) * .014, 0, z + Math.sin(d) * .014, x + rr(-.08, .08), h, z + rr(-.08, .08)); for (let k = 0; k < 3; k++) { gn.push(0, 1, 0); const c = k === 2 ? [.42, .52, .2] : [.16, .25, .08]; gc.push(...c); } gi.push(b, b + 1, b + 2); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); gg.setAttribute('normal', new THREE.Float32BufferAttribute(gn, 3)); gg.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3)); gg.setIndex(gi);
  const pts = []; for (let i = 0; i < 26000; i++) { const x = rr(-140, 180), z = rr(-126, 60); if (free(x, z)) pts.push([x, 0, z]); } for (const s of [-1, 1]) for (let i = 0; i < 2200; i++) if (i < 700) pts.push([rr(-42.5, 51.5), .12, rr(11, 11.75)]);
  const gm = out.grass = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); scene.add(gm);
  for (const c of cells(pts, 24)) { const im = new THREE.InstancedMesh(gg, mat, c.length); c.forEach(([x, y, z], i) => { const s = rr(.8, 1.7); im.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(Y, rnd() * 6.3), new THREE.Vector3(s, s, s))); }); im.receiveShadow = true; im.computeBoundingSphere(); gm.add(im); }
  out.grassNear = p => { for (const m of gm.children) { const c = m.boundingSphere.center; m.visible = Math.hypot(c.x - p.x, c.z - p.z) < 62; } };
}
