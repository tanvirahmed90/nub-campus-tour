// Student crowd: where people walk, sit and talk
import { rnd, rr, pick } from './textures.js';
import { fy } from './campus.js';
import { Human, randomLook } from './actors.js';
const LINES = ['আসসালামু আলাইকুম! ক্লাস আছে, পরে কথা হবে।', 'ভাই, CSE Lab 1 কিন্তু G3-তে, ডান পাশে।', 'ক্যাফেটেরিয়ার চা না খেলে দিনটাই মাটি!', 'লিফটে লাইন থাকলে সিঁড়ি দিয়ে যাও, তাড়াতাড়ি হবে।', 'ছাদ থেকে সূর্যাস্ত দেখেছো? অসাধারণ!', 'কালকে মিডটার্ম, দোয়া কইরো...', 'Central Field-এ বিকালে ফুটবল খেলা হয়, চলে আসো।', 'CSE3292 প্রজেক্টের ডেডলাইন কবে জানো?', 'The Central Library on G5 is super quiet today.', 'ক্যাম্পাসে লুকানো ১০টা নীল শিখা (flame) আছে, পেয়েছো?'];
export class Crowd {
  constructor(scene, P, out) {
    this.P = P; this.list = []; this.scene = scene;
    const zones = [[[-14, -38, 14, -20], .03, 10], [[-18, -14, 18, -2], 1.2, 7], [[-40, -66.4, 40, -64.7], fy(3), 5], [[-40, -66.4, 40, -64.7], fy(1), 3], [[-50, 4.4, 50, 9], .05, 9], [[-52, 17.5, 52, 21], .03, 9], [[84, -80, 166, -22], .035, 7]]; for (let f = 1; f < 6; f++) for (const s of [-1, 1]) zones.push([s < 0 ? [-23, -45, -20.8, -17] : [20.8, -45, 23, -17], fy(f), 2]); for (let f = 1; f < 6; f++) zones.push([[-19, -49, 19, -46.8], fy(f), 2]); for (const s of [-1, 1]) zones.push([s < 0 ? [-23, -45, -20.8, -2] : [20.8, -45, 23, -2], 1.2, 2]);
    for (const [r, y, n] of zones) for (let i = 0; i < n; i++) this.add({ kind: 'walk', r, x: rr(r[0], r[2]), z: rr(r[1], r[3]), y, v: rr(1, 1.6) });
    for (const s of out.seats) if (rnd() < (s.type === 'cafe' || s.type === 'lab' || s.type === 'library' ? .45 : .17)) this.add({ kind: 'sit', ...s, y: s.y });
    for (const b of out.benches) if (rnd() < .6) this.add({ kind: 'sit', x: b.x - .45, z: b.z, y: b.y, h: b.h * 0 + (b.z < 0 ? 0 : 0) });
    for (const [x, z] of [[-6, -8], [7, -26], [-3, 7.5], [16, 18.6], [-26, 18.4], [-40, 6.6]]) { const y = z < -16 ? .03 : z < 0 ? 1.2 : .05; for (let i = 0; i < 3; i++) { const a = i * 2.1 + rnd(); this.add({ kind: 'stand', x: x + Math.cos(a) * .75, z: z + Math.sin(a) * .75, y, h: Math.atan2(-Math.cos(a), -Math.sin(a)) }); } }
  }
  add(n, look) { n.look = look || randomLook(); n.h ??= rnd() * 6; n.say = n.say || [pick(LINES)]; n.wait = 0; n.tx = n.x; n.tz = n.z; this.list.push(n); return n; }
  update(dt, pl, car, far) {
    for (const n of this.list) {
      const dx = n.x - pl.x, dz = n.z - pl.z, d = Math.hypot(dx, dz), vis = d < far && (Math.abs(n.y - pl.y) < 5 || d < far * .75 && n.kind !== 'sit');
      if (!vis) { if (n.m) n.m.g.visible = false; if (n.kind !== 'walk' || d > 120) continue; } else if (!n.m) { if (this.made > 1) continue; this.made++; n.m = new Human(n.look, this.scene); }
      let sp = 0; const talk = n.talk > 0; if (talk) { n.talk -= dt; n.h = Math.atan2(-dx, -dz); }
      if (n.kind === 'walk' && !talk) {
        if (n.wait > 0) n.wait -= dt; else { const ax = n.tx - n.x, az = n.tz - n.z, l = Math.hypot(ax, az); if (l < .4 || n.stuck > 1.2) { n.tx = rr(n.r[0], n.r[2]); n.tz = rr(n.r[1], n.r[3]); n.stuck = 0; if (rnd() < .4) n.wait = rr(1, 6); } else { sp = n.v; const h = Math.atan2(ax, az); let q = h - n.h; q = Math.atan2(Math.sin(q), Math.cos(q)); n.h += q * Math.min(1, dt * 5); const ox = n.x, oz = n.z, p = { x: n.x + Math.sin(n.h) * sp * dt, y: n.y, z: n.z + Math.cos(n.h) * sp * dt }; this.P.collide(p, .3); if (d < .75 && Math.abs(n.y - pl.y) < 1.5) { p.x = pl.x + dx / (d || 1) * .75; p.z = pl.z + dz / (d || 1) * .75; } n.x = p.x; n.z = p.z; if (Math.hypot(n.x - ox, n.z - oz) < sp * dt * .4) n.stuck = (n.stuck || 0) + dt; } }
      }
      if (n.kind !== 'sit' && n.y < .5) for (const c of car) if (Math.abs(c.v) <= .5) for (const o of [1.2, 0, -1.2]) { const x = n.x - c.x - Math.sin(c.h) * o, z = n.z - c.z - Math.cos(c.h) * o, q = Math.hypot(x, z) || 1; if (q < 1.35) { n.x += x / q * (1.35 - q); n.z += z / q * (1.35 - q); } }
      if (n.kind !== 'sit') for (const c of car) if (Math.abs(c.v) > .5) { const x = n.x - c.x, z = n.z - c.z, q = Math.hypot(x, z); if (q < 2.7 && n.y < .5) { n.x = c.x + x / q * 2.7; n.z = c.z + z / q * 2.7; sp = 4; } }
      if (vis && n.m) { n.m.g.visible = true; n.m.g.position.set(n.x, n.y + (n.kind === 'sit' ? -.06 : 0), n.z); n.m.g.rotation.y = n.h; n.m.lod(d + Math.abs(n.y - pl.y) * 2); n.m.animate(dt, sp, n.kind === 'sit' ? 'sit' : talk || n.kind === 'stand' && Math.sin(n.m.ph * .13) > .3 ? 'talk' : 'move', d < 9 ? 0 : d < 25 ? .045 : .1); }
    }
    this.made = 0;
  }
}
