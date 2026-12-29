// Working lifts: call, doors, ride with the player standing inside
import * as THREE from 'three';
import { fy, FLOORS } from './campus.js';
export class Lift {
  constructor(scene, P, o) {
    this.o = o; this.f = 0; this.y = fy(0); this.to = null; this.open = 0; this.hold = 0; const { x, z, s } = o, steel = new THREE.MeshStandardMaterial({ color: 0xaeb6bd, metalness: .85, roughness: .3 }), inn = new THREE.MeshStandardMaterial({ color: 0xc9ced3, metalness: .5, roughness: .4 }), lamp = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2dd, emissiveIntensity: 1.5 });
    const g = this.g = new THREE.Group(), b = (w, h, d, X, Y, Z, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(X, Y, Z); g.add(q); return q; };
    b(3.2, .1, 3.4, 0, -.04, 0, new THREE.MeshStandardMaterial({ color: 0x4d4a48, roughness: .5 })); b(3.2, .08, 3.4, 0, 2.75, 0, inn); b(1.4, .03, 1.4, 0, 2.7, 0, lamp); b(.05, 2.75, 3.4, s * 1.55, 1.38, 0, inn); for (const q of [-1, 1]) b(3.2, 2.75, .05, 0, 1.38, q * 1.68, inn); b(.04, .06, 2.8, s * 1.45, .95, 0, steel); b(.05, 1, .3, -s * 1.45, 1.4, 1.35, steel); g.position.set(x, this.y, z); scene.add(g);
    this.floor = P.box(x - 1.65, 0, z - 1.75, x + 1.65, 1, z + 1.75, { see: true, lift: 1 }); this.doors = [];
    for (let f = 0; f <= FLOORS; f++) { const y = fy(f), a = [-1, 1].map(q => { const m = new THREE.Mesh(new THREE.BoxGeometry(.05, 2.4, .97), steel); m.position.set(o.front + s * .06, y + 1.2, z + q * .475); m.castShadow = true; scene.add(m); return m; }); this.doors.push({ a, box: P.box(o.front - .1, y, z - .95, o.front + .1, y + 2.4, z + .95, { lift: 1 }), open: 0 }); }
    this.sync();
  }
  inside(p) { return Math.abs(p.x - this.o.x) < 1.6 && Math.abs(p.z - this.o.z) < 1.75 && Math.abs(p.y - this.y) < .8; }
  go(f) { if (this.to !== null && this.moving) return false; if (f === this.f) { this.hold = 5; return true; } this.to = f; this.hold = 0; return true; }
  sync() { this.g.position.y = this.y; this.floor.y0 = this.y - .1; this.floor.y1 = this.y + .012; }
  update(dt, p, au) {
    const D = this.doors, busy = this.to !== null; this.hold = Math.max(0, this.hold - dt);
    const near = Math.abs(p.z - this.o.z) < 1.3 && Math.abs(p.x - this.o.front) < .75 && Math.abs(p.y - this.y) < 1;
    D.forEach((d, f) => { const want = f === this.f && !this.moving && (!busy || near) && (this.hold > 0 || this.inside(p) && !busy || near) ? 1 : 0; d.open = Math.max(0, Math.min(1, d.open + (want ? 1 : -1) * dt * 1.5)); d.a.forEach((m, i) => m.position.z = this.o.z + (i ? 1 : -1) * (.475 + d.open * .93)); d.box.on = d.open < .7; });
    if (busy && D[this.f].open === 0) { this.moving = true; const t = fy(this.to), e = t - this.y; this.vy = (this.vy || 0) + (Math.sign(e) * Math.min(4, Math.sqrt(Math.abs(e) * 3) + .25) - (this.vy || 0)) * Math.min(1, dt * 4); const ins = this.inside(p) && p.ground !== false, st = Math.abs(e) <= Math.abs(this.vy * dt) + .004 ? e : this.vy * dt; this.y += st; if (ins) p.y = this.y + .012; if (Math.abs(t - this.y) < .003) { this.y = t; this.f = this.to; this.to = null; this.moving = false; this.vy = 0; this.hold = 6; au.ding(); this.onArrive?.(this.f, ins); } }
    this.sync();
  }
}
