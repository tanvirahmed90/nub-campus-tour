// Merges thousands of boxes into a few big meshes, so the graphics card has little to do.
import * as THREE from 'three';
const F = [[1,0,0, 0,0,1, 0,1,0],[-1,0,0, 0,0,1, 0,1,0],[0,1,0, 1,0,0, 0,0,1],[0,-1,0, 1,0,0, 0,0,1],[0,0,1, 1,0,0, 0,1,0],[0,0,-1, 1,0,0, 0,1,0]];
const col = new THREE.Color(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
const DEPTH = new THREE.MeshBasicMaterial({ colorWrite: false });
export class Batch {
  constructor() { this.b = {}; }
  get(m) { return this.b[m] ||= { p: [], n: [], u: [], c: [], i: [] }; }
  box(m, xa, ya, za, xb, yb, zb, color = 0xffffff) {
    const x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), y0 = Math.min(ya, yb), y1 = Math.max(ya, yb), z0 = Math.min(za, zb), z1 = Math.max(za, zb);
    const o = this.get(m); col.set(color);
    for (const f of F) {
      const s = o.p.length / 3, nx = f[0], ny = f[1], nz = f[2];
      for (let q = 0; q < 4; q++) {
        const a = q === 1 || q === 2 ? 1 : 0, b = q > 1 ? 1 : 0;
        const x = nx ? (nx > 0 ? x1 : x0) : (a ? x1 : x0), y = ny ? (ny > 0 ? y1 : y0) : (b ? y1 : y0), z = nz ? (nz > 0 ? z1 : z0) : nx ? (a ? z1 : z0) : (b ? z1 : z0);
        o.p.push(x, y, z); o.n.push(nx, ny, nz); o.u.push(nx ? z : x, ny ? z : y); o.c.push(col.r, col.g, col.b);
      }
      const flip = nx > 0 || ny > 0 || nz < 0;
      flip ? o.i.push(s, s + 2, s + 1, s, s + 3, s + 2) : o.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
    }
  }
  geo(m, g, mat, color = 0xffffff) {
    const o = this.get(m), s = o.p.length / 3, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; col.set(color); nm.getNormalMatrix(mat);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mat); o.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); o.n.push(v.x, v.y, v.z); o.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); o.c.push(col.r, col.g, col.b); }
    if (g.index) for (const i of g.index.array) o.i.push(s + i); else for (let i = 0; i < P.count; i++) o.i.push(s + i);
  }
  // flat picture (signs). (x,y,z)=centre, ry=facing, uv rect inside an atlas
  quad(m, x, y, z, w, h, ry, uv = [0, 0, 1, 1]) {
    const o = this.get(m), s = o.p.length / 3, cx = Math.cos(ry), sx = Math.sin(ry);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { o.p.push(x + a * w / 2 * cx, y + b * h / 2, z - a * w / 2 * sx); o.n.push(sx, 0, cx); o.u.push(a < 0 ? uv[0] : uv[2], b < 0 ? uv[1] : uv[3]); o.c.push(1, 1, 1); }
    o.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
  }
  beam(m, ax, ay, az, bx, by, bz, t, color) {
    const d = new THREE.Vector3(bx - ax, by - ay, bz - az), l = d.length(); d.normalize();
    const M = new THREE.Matrix4().compose(new THREE.Vector3((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), new THREE.Vector3(t, l, t));
    this.geo(m, Batch.unit, M, color);
  }
  build(scene, mats) {
    for (const k in this.b) {
      const o = this.b[k], name = k.split('@')[0], M = mats[name], chunk = k.includes('@'), attr = {}; if (!M) throw new Error('no material ' + k);
      for (const [a, d, n] of [['position', o.p, 3], ['normal', o.n, 3], ['uv', o.u, 2], ['color', o.c, 3]]) attr[a] = new THREE.Float32BufferAttribute(d, n);
      // big groups are cut into zones, so parts behind the camera are not drawn
      const zones = {}; if (!chunk && o.i.length > 9000) for (let q = 0; q < o.i.length; q += 3) { const v = o.i[q] * 3, x = o.p[v], z = o.p[v + 2], id = (x < -20 ? 0 : x > 20 ? 2 : 1) + (z > 8 ? 0 : z > -30 ? 3 : z > -64 ? 6 : 9); (zones[id] ||= []).push(o.i[q], o.i[q + 1], o.i[q + 2]); } else zones[0] = o.i;
      for (const id in zones) {
        const g = new THREE.BufferGeometry(), ix = zones[id]; for (const a in attr) g.setAttribute(a, attr[a]); g.setIndex(ix);
        const bb = new THREE.Box3(); for (const q of ix) bb.expandByPoint(v.fromArray(o.p, q * 3)); g.boundingBox = bb; g.boundingSphere = bb.getBoundingSphere(new THREE.Sphere());
        const mesh = new THREE.Mesh(g, M); mesh.castShadow = !M.userData.noCast && !chunk; mesh.receiveShadow = !M.transparent; mesh.name = k; mesh.userData.chunk = chunk; if (M.transparent) mesh.renderOrder = 2; if (REFLECT.has(name)) mesh.layers.enable(1); scene.add(mesh);
        if (SOLID.has(name) && !chunk) { const z = new THREE.Mesh(g, DEPTH); z.renderOrder = -5; z.name = 'depth'; scene.add(z); } // hidden surfaces are skipped by the expensive light shader
      }
    }
    this.b = {};
  }
}
const SOLID = new Set(['brick', 'conc', 'raw']), REFLECT = new Set(['brick', 'conc', 'raw', 'lamp', 'glass', 'sign', 'screen', 'tile', 'street', 'facade', 'books', 'plaster']);
Batch.unit = new THREE.BoxGeometry(1, 1, 1);
