// Realistic animated people. Same small interface as before: new Human(look, scene), .g, .animate(dt, speed, mode)
import * as THREE from 'three';
import { PEOPLE, ANIMS, photo } from './assets.js'; import { rnd, pick } from './textures.js'; import { lit } from './lightvol.js';
const bytes = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
const TEX = { Male_Adult_17: 'm022', Male_Adult_10: 'm024', Male_Adult_15: 'm204', Male_Adult_08: 'm014', Female_Adult_06: 'f202', Female_Adult_15: 'f018', Female_Adult_05: 'f005', Security_Male_01: 'm171' };
const model = {}, mats = {}, clips = {};
function getModel(n) {
  if (model[n]) return model[n]; const o = PEOPLE[n], p = new Int16Array(bytes(o.pos)), f = new Float32Array(p.length); for (let i = 0; i < p.length; i++) f[i] = p[i] / 100;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(o.nor)), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(bytes(o.uv)), 2)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(bytes(o.si)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(bytes(o.sw)), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(o.idx)), 1)); o.groups.forEach(([, s, c], i) => g.addGroup(s, c, i)); g.computeBoundingSphere();
  // cheaper versions for people further away: nearby points are joined, all other data is shared
  const far = cell => { const ix = g.index.array, N = g.attributes.normal.array, U = g.attributes.uv.array, h = new THREE.BufferGeometry(), out = []; for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); o.groups.forEach(([, s, c], gi) => { const key = {}, rep = i => { const k = [0, 1, 2].map(a => Math.round(f[i * 3 + a] / cell)).join() + (N[i * 3 + 2] > 0) + Math.floor(U[i * 2] * 7) + ',' + Math.floor(U[i * 2 + 1] * 7); return key[k] ??= i; }, st = out.length; for (let i = s; i < s + c; i += 3) { const a = rep(ix[i]), b = rep(ix[i + 1]), d = rep(ix[i + 2]); if (a !== b && b !== d && a !== d) out.push(a, b, d); } h.addGroup(st, out.length - st, gi); }); h.setIndex(out); return h; };
  return model[n] = { g, lod: [g, far(2.6), far(6)], o, inv: o.inv.map(e => new THREE.Matrix4().fromArray(e)) };
}
function getMats(n, tint) {
  const id = n + tint; if (mats[id]) return mats[id]; const t = TEX[n]; return mats[id] = PEOPLE[n].groups.map(([k]) => {
    const T = s => { const x = photo(t + s); return x; }, S = o => lit(new THREE.MeshStandardMaterial(o));
    if (k === 'body') return S({ map: T('b'), normalMap: T('n'), roughness: .82, color: tint }); if (k === 'head') return S({ map: T('h'), roughness: .58, ...(t === 'm022' ? { normalMap: T('hn') } : {}) });
    if (k === 'equipment') return S({ map: T('e'), roughness: .5 }); return S({ map: T('o'), roughness: .6, alphaTest: .42, side: THREE.DoubleSide });
  });
}
function getClip(k) { return clips[k] ||= { ...ANIMS[k], q: new Int16Array(bytes(ANIMS[k].q)), map: {} }; }
const A = new THREE.Quaternion(), B = new THREE.Quaternion(), SPEED = { walk: 1.35, run: 2.9 };
export class Human {
  constructor(o, scene) {
    this.o = o; const m = this.m = getModel(o.model), bones = m.o.rest.map(() => new THREE.Bone()); m.o.rest.forEach(([p, x, y, z, a, b, c, d], i) => { bones[i].position.set(x, y, z); bones[i].quaternion.set(a, b, c, d); if (p >= 0) bones[p].add(bones[i]); });
    this.b = bones; this.mesh = new THREE.SkinnedMesh(m.g, getMats(o.model, o.tint ?? 0xffffff)); this.mesh.add(bones[0]); this.mesh.bind(new THREE.Skeleton(bones, m.inv), new THREE.Matrix4()); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 90, 0), 125);
    this.g = new THREE.Group(); this.mesh.scale.setScalar(.01 * (o.h || 1)); this.g.add(this.mesh); scene.add(this.g); this.ph = rnd() * 6; this.f = /^Female/.test(o.model) ? 'f' : 'm'; this.cur = null; this.t = rnd() * 5; this.mix = 1; this.last = m.o.rest.map(r => new THREE.Quaternion(r[4], r[5], r[6], r[7])); this.from = this.last.map(q => q.clone()); this.y = m.o.rest[0][2]; this.acc = 0;
  }
  lod(d) { const g = this.m.lod[d < 9 ? 0 : d < 24 ? 1 : 2]; if (this.mesh.geometry !== g) this.mesh.geometry = g; this.mesh.castShadow = d < 26; d < 16 ? this.mesh.layers.enable(1) : this.mesh.layers.disable(1); }
  animate(dt, speed, mode = 'move', every = 0) {
    this.ph += dt * 1.6; let k, rate = 1; const f = this.f;
    if (mode === 'sit' || mode === 'drive') k = f + 'sit'; else if (mode === 'talk') k = f + 'talk'; else if (mode === 'air') { k = 'run'; rate = .25; } else if (speed > 3.4) { k = 'run'; rate = Math.min(1.75, speed / SPEED.run); } else if (speed > .25) { k = f + 'walk'; rate = Math.min(2.1, speed / SPEED.walk); } else k = f + 'idle';
    if (k !== this.cur) { this.cur = k; this.mix = 0; this.from.forEach((q, i) => q.copy(this.last[i])); this.fy = this.y; const c = getClip(k); if (c.n > 60) this.t = rnd() * c.n / c.fps; }
    this.t += dt * rate; this.mix = Math.min(1, this.mix + dt * 4.5); this.acc += dt; if (this.acc < every) return; this.acc = 0;
    const c = getClip(k), nb = c.names.length, map = c.map[this.o.model] ||= c.names.map(n => this.m.o.bones.indexOf(n)), x = this.t * c.fps % c.n, i0 = Math.floor(x), i1 = (i0 + 1) % c.n, u = x - i0, w = this.mix * this.mix * (3 - 2 * this.mix), q = c.q;
    for (let j = 0; j < nb; j++) { const b = map[j]; if (b < 0) continue; const a = (i0 * nb + j) * 4, e = (i1 * nb + j) * 4, Q = this.last[b]; A.set(q[a], q[a + 1], q[a + 2], q[a + 3]).normalize(); B.set(q[e], q[e + 1], q[e + 2], q[e + 3]).normalize(); A.slerp(B, u); if (w < 1) Q.copy(this.from[b]).slerp(A, w); else Q.copy(A); this.b[b].quaternion.copy(Q); }
    const y = c.root[i0 * 3 + 1] + (c.root[i1 * 3 + 1] - c.root[i0 * 3 + 1]) * u; this.y = w < 1 ? this.fy + (y - this.fy) * w : y; this.b[0].position.y = this.y;
  }
}
const WHITE = 0xffffff, T = [WHITE, WHITE, 0xd8d0c4, 0xc9d4e6, 0xe6cfc6, 0xb9c4b4];
export const HEROES = { boy: { model: 'Male_Adult_17', h: .97 }, girl: { model: 'Female_Adult_05', h: .98 }, hijab: { model: 'Female_Adult_06', h: .98 } };
export const GUARD = { model: 'Security_Male_01', h: .97 }, TEACHER = { model: 'Male_Adult_08', h: .97 };
export function randomLook() { const n = pick(['Male_Adult_17', 'Male_Adult_10', 'Male_Adult_10', 'Male_Adult_15', 'Male_Adult_08', 'Female_Adult_06', 'Female_Adult_06', 'Female_Adult_15', 'Female_Adult_05']); return { model: n, tint: pick(T), h: .93 + rnd() * .07 }; }
