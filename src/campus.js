// The NUB main building: U-shape around a courtyard, 6 floors + roof, 50+ rooms you can enter.
// Outside look follows the university's own photos. Room positions INSIDE are placeholders: edit ROOMS below.
import * as THREE from 'three';
import { rnd, rr, pick, canvas, drawSeal } from './textures.js';
export const BASE = 1.2, FH = 4, FLOORS = 6, ROOF = BASE + FH * FLOORS;
export const fy = f => BASE + FH * f;

// key: L/R = left/right wing, A front, B middle, C back corner. M1-M3 = back building. [name, type]
// BACK = rooms on the far side of the brick corridor, left to right
export const BACK = [
  ['Store Room', 'Prayer Room', 'Photocopy Room', 'IT Department', 'Exam Control', 'Security Room'],
  ['Room 108', 'Room 109', 'Room 110', 'Room 111', 'Room 112', 'Room 113'],
  ['Room 208', 'Room 209', 'Room 210', 'Room 211', 'Room 212', 'Room 213'],
  ['Software Lab 314', 'Project Lab 313', 'Drawing Lab 312', 'Digital Logic Lab 311', 'CSE Room 310', 'CSE Room 309'],
  ['Room 408', 'Room 409', 'Room 410', 'Room 411', 'Room 412', 'Room 413'],
  ['Room 508', 'Room 509', 'Room 510', 'Room 511', 'Room 512', 'Room 513'],
];
// G3 = CSE floor, G5 = library floor. A floor with "M" has one big hall in the middle instead of M1-M3.
export const ROOMS = [
  { LA: ['NUB Auditorium', 'auditorium'], LB: ['Medical Centre', 'medical'], LC: ['Student Lounge', 'lounge'], RA: ['Admission Office', 'office'], RB: ['Registrar Office', 'office'], RC: ['Club Room', 'lounge'], M: ['Cafeteria', 'cafe'] },
  { LA: ['Dept. of Pharmacy', 'workshop'], LB: ['Room 102', 'class'], LC: ['Room 103', 'class'], RA: ['Dept. of Bangla', 'class'], RB: ['Dept. of English', 'class'], RC: ['Room 107', 'class'], M1: ['Room 104', 'class'], M2: ['Room 105', 'class'], M3: ['Room 106', 'class'] },
  { LA: ['Business Administration', 'class'], LB: ['Dept. of Law', 'class'], LC: ['Room 203', 'class'], RA: ['Moot Court', 'class'], RB: ['Faculty Room', 'office'], RC: ['Room 207', 'class'], M1: ['Room 204', 'class'], M2: ['Room 205', 'class'], M3: ['Room 206', 'class'] },
  { LA: ['CSE Lab 2', 'lab'], LB: ['CSE Classroom', 'class'], LC: ['Programming Lab 303', 'lab'], RA: ['CSE Lab 1', 'lab'], RB: ['Dept. of CSE', 'office'], RC: ['Networking Lab', 'lab'], M1: ['CSE Room 304', 'class'], M2: ['Electronics Circuit Lab 308', 'workshop'], M3: ['CSE Room 306', 'class'] },
  { LA: ['EEE Lab', 'workshop'], LB: ['Civil Engineering Lab', 'workshop'], LC: ['Room 403', 'class'], RA: ['Textile Lab', 'workshop'], RB: ['Mechanical Lab', 'workshop'], RC: ['Room 407', 'class'], M1: ['Room 404', 'class'], M2: ['Room 405', 'class'], M3: ['Room 406', 'class'] },
  { LA: ['Conference Hall', 'office'], LB: ['Faculty Lounge', 'lounge'], LC: ['Room 503', 'class'], RA: ['Research Lab', 'lab'], RB: ['IQAC Office', 'office'], RC: ['Room 507', 'class'], M: ['Central Library', 'library'] },
];
export const FLOOR = f => f >= FLOORS ? 'Roof' : f ? 'G' + f : 'Ground floor', FLOOR_INFO = ['Auditorium, Cafeteria', '', '', 'Dept. of CSE', '', 'Central Library', ''];

export function buildCampus(B, P, out) {
  const solid = (m, xa, ya, za, xb, yb, zb, c, e) => { B.box(m, xa, ya, za, xb, yb, zb, c); P.box(xa, ya, za, xb, yb, zb, e); };
  // Wall with holes. axis 'x' runs along x at z=c; axis 'z' runs along z at x=c. holes: [from,to,bottom,top,glass]
  function wall(axis, c, a0, a1, y, h, m, holes = [], t = 0.2, color = 0xffffff, m2, side = 1) {
    if (a0 > a1) [a0, a1] = [a1, a0];
    const put = (mat, p, q, ya, yb, cc, off = 0, tt = t) => axis === 'x' ? B.box(mat, p, ya, c + off - tt / 2, q, yb, c + off + tt / 2, cc) : B.box(mat, c + off - tt / 2, ya, p, c + off + tt / 2, yb, q, cc);
    const phy = (p, q, ya, yb, glass) => axis === 'x' ? P.box(p, ya, c - t / 2, q, yb, c + t / 2, { glass }) : P.box(c - t / 2, ya, p, c + t / 2, yb, q, { glass });
    const seg = (p, q, ya, yb) => { if (q - p < .01 || yb - ya < .01) return; if (m2) { put(m, p, q, ya, yb, color, side * t / 4, t / 2); put(m2, p, q, ya, yb, 0xf3efe6, -side * t / 4, t / 2); } else put(m, p, q, ya, yb, color); phy(p, q, ya, yb); };
    let cur = a0;
    for (const [p0, p1, b, tp, glass] of holes.map(o => o[0] > o[1] ? [o[1], o[0], ...o.slice(2)] : o).sort((a, b) => a[0] - b[0])) {
      seg(cur, p0, y, y + h); seg(p0, p1, y, y + b); seg(p0, p1, y + tp, y + h); cur = p1;
      if (glass) { put('glassw', p0, p1, y + b, y + tp, 0xffffff, 0, .03); phy(p0, p1, y + b, y + tp, 1); const n = Math.max(1, Math.round((p1 - p0) / 1.3)); for (let i = 0; i <= n; i++) { const q = p0 + (p1 - p0) * i / n; put('paint', Math.max(p0, q - .03), Math.min(p1, q + .03), y + b, y + tp, 0xe8e8e8, 0, .08); } put('paint', p0, p1, y + b, y + b + .06, 0xe8e8e8, 0, .26); }
      else { put('paint', p0 - .06, p0 + .02, y, y + tp, 0x6b4630, 0, t + .06); put('paint', p1 - .02, p1 + .06, y, y + tp, 0x6b4630, 0, t + .06); put('paint', p0 - .06, p1 + .06, y + tp - .02, y + tp + .08, 0x6b4630, 0, t + .06); }
    }
    seg(cur, a1, y, y + h);
  }
  const slab = (x0, x1, z0, z1, y, roof) => { B.box('raw', x0, y - .3, z0, x1, y - .02, z1, 0xffffff); B.box(roof ? 'conc' : 'floor', x0, y - .02, z0, x1, y, z1, roof ? 0xc9c2b6 : 0xffffff); P.box(x0, y - .3, z0, x1, y, z1); };
  const lamp = (x, y, z, w, d) => { B.box('lamp', x - w / 2, y - .05, z - d / 2, x + w / 2, y, z + d / 2); out.lamps.push([x, y - .1, z, 1]); };
  const down = (x, y, z) => { B.geo('lamp', new THREE.CylinderGeometry(.13, .13, .03, 16), new THREE.Matrix4().makeTranslation(x, y, z)); B.geo('paint', new THREE.CylinderGeometry(.17, .17, .025, 16), new THREE.Matrix4().makeTranslation(x, y + .01, z), 0xf4f4f4); out.lamps.push([x, y - .1, z, 1.5]); };
  const door = (x, y, z, ry, w = 1.6) => out.doors.push({ x, y, z, ry, w });
  let chunk = '';

  // --- Plinth, courtyard, front steps
  for (const [a, b, c, d] of [[-47, -64, 47, -43], [-47, -43, -16, -16], [16, -43, 47, -16], [-47, -16, 47, 0], [-42, -78, 42, -64]]) { B.box('conc', a, 0, b, c, BASE - .02, d); P.box(a, 0, b, c, BASE, d); }
  B.box('floor', -42, BASE - .02, -78, 42, BASE, -64);
  B.box('floor', -20, BASE - .02, -16, 20, BASE, 0); B.box('floor', -20, BASE - .02, -46, 20, BASE, -43); for (const s of [-1, 1]) B.box('floor', s * 20, BASE - .02, -43, s * 16, BASE, -16);
  B.box('paver', -16, 0, -43, 16, .03, -16); // sunken courtyard with diagonal tiles, as in the photo
  const edge = (x0, z0, x1, z1) => { solid('brick', x0, 0, z0, x1, BASE + .95, z1, 0xffffff); B.box('conc', x0 - .05, BASE + .95, z0 - .05, x1 + .05, BASE + 1.03, z1 + .05); };
  edge(-16.12, -43, -15.88, -16); edge(15.88, -43, 16.12, -16); edge(-16, -16.12, -4, -15.88); edge(4, -16.12, 16, -15.88); edge(-12, -43.12, 16, -42.88);
  const steps = (x0, x1, za, zb) => { for (let i = 0; i < 6; i++) { const a = za + (zb - za) * i / 6, b = za + (zb - za) * (i + 1) / 6; B.box('brick', x0, 0, a, x1, BASE - .2 * i - .05, b); B.box('conc', x0, BASE - .2 * i - .05, a, x1, BASE - .2 * i, b); } P.ramp('z', za, zb, x0, x1, BASE, .03); };
  steps(-4, 4, -16, -19); steps(-16, -12, -43, -39.4); for (const x of [-4.15, 4.15]) solid('brick', x - .15, 0, -19, x + .15, 1.6, -16); for (let i = 0; i < 4; i++) solid('brick', -12, 0, -42.9 + i * .9, -11.7, 2.2 - i * .4, -42 + i * .9); for (const s of [-1, 1]) B.box('floor', s * 20, BASE - .02, -46, s * 42, BASE, 0); B.box('floor', -42, BASE - .02, -64, 42, BASE, -46);
  for (let i = 0; i < 6; i++) B.box('paver', -18, 0, 0, 18, BASE - .2 * i - (i ? 0 : .02), .6 * (i + 1), 0xf1ddd0);
  P.ramp('z', 0, 3.6, -18, 18, BASE, 0); P.box(-18, 0, .3, 18, BASE, 3.7, { car: true });
  for (const s of [-1, 1]) { solid('brick', s * 18, 0, 0, s * 18.6, 1.7, 3.8); for (const [a, b] of s < 0 ? [[-18.6, -28.6], [-34.4, -42]] : [[18.6, 42]]) { solid('brick', a, 0, .1, b, .75, 1.7); B.box('conc', a, .75, .1, b, .82, 1.8); } }
  for (let i = 0; i < 6; i++) B.box('conc', -34.4, 0, 0, -28.6, BASE - .2 * i, .45 * (i + 1)); P.ramp('z', 0, 2.7, -34.4, -28.6, BASE, 0);

  // --- Back stage in the courtyard

  const signs = out.signs;
  // Furniture helper: u = along the door wall, v = into the room
  function furnish(type, name, f, U, V, map, box, face) {
    const y = fy(f), ch = '@' + f + chunk, put = (m, u0, v0, y0, u1, v1, y1, c, s) => { const [a, b] = [map(u0, v0), map(u1, v1)]; B.box(m + ch, a[0], y + y0, a[1], b[0], y + y1, b[1], c); if (s) P.box(a[0], y + y0, a[1], b[0], y + y1, b[1], { see: true }); };
    const pos = (u, v) => { const a = map(u, v); return { x: a[0], y, z: a[1] }; };
    for (let u = 3; u < U; u += 4) for (let v = 3; v < V; v += 5) { const a = map(u, v); lamp(a[0], y + 3.68, a[1], face.x ? .25 : 1.3, face.x ? 1.3 : .25); }
    const seat = (u, v, dir) => out.seats.push({ ...pos(u, v), h: face[dir], f, type });
    const chair = (u, v, c, back = 1) => { put('paint', u - .22, v - .22, .42, u + .22, v + .22, .47, c); put('paint', u + back * .22 - .03, v - .22, .5, u + back * .22 + .03, v + .22, .92, c); for (const a of [-.19, .19]) for (const b of [-.19, .19]) put('paint', u + a - .02, v + b - .02, 0, u + a + .02, v + b + .02, .42, 0x444444); };
    const sign = (k, u, v, h, w, tall, dir) => { const a = map(u, v); signs.big(k, a[0], y + h, a[1], w, tall, face[dir]); };
    const fan = (u, v) => { const a = map(u, v); out.fans.push([a[0], y + 3.05, a[1]]); put('paint', u - .012, v - .012, 3.05, u + .012, v + .012, 3.7, 0xd8d8d4); };
    const BR = new THREE.Color(2.3, 1.85, 1.6), WD = new THREE.Color(1.7, 1.75, 1.05), brick = () => { put('brick', .1, 0, 0, .13, V, 3.68, BR); put('brick', U - .13, 0, 0, U - .1, V, 3.68, BR); }; // bare brick side walls
    const board = () => { // white board in a dark wooden frame, round NUB clock above, teacher's desk
      const m = V / 2, w = Math.min(2.5, V / 2 - 2.6); brick(); put('wood', .13, m - w - .1, .92, .17, m + w + .1, 2.46, 0x5b3a26); put('gloss', .17, m - w, 1, .18, m + w, 2.38, 0xf7f8f6); sign(f % 2 ? 'wb0' : 'wb1', .19, m, 1.7, w * 1.7, w * .49, 'u+'); sign('clock', .16, m, 2.86, .62, .62, 'u+');
      put('paint', 1.35, m - .85, .72, 2.05, m + .85, .76, 0xd9cdb4, 1); put('paint', 1.95, m - .8, .1, 2, m + .8, .72, 0xcbbfa5); put('paint', 1.4, m - .8, 0, 2, m - .75, .72, 0xcbbfa5); put('paint', 1.4, m + .75, 0, 2, m + .8, .72, 0xcbbfa5); put('paint', .75, m - .24, .42, 1.2, m + .24, .5, 0x24489a); put('paint', .7, m - .24, .5, .78, m + .24, 1, 0x24489a); put('paint', .93, m - .04, 0, 1.01, m + .04, .42, 0x222222);
      for (let i = 0; i < 4; i++) put('paint', U - .145, V * .3 + i * .5, 1.35 + (i % 2) * .12, U - .13, V * .3 + i * .5 + .3, 1.8 + (i % 2) * .12, pick([0xffffff, 0xfff4b8, 0xd9ecff, 0xffdcd4]));
    };
    if (type === 'class') {
      board(); for (let u = 4; u < U - 1; u += 5) for (let v = 3; v < V - 1; v += 4.6) fan(u + 1, v);
      const n = Math.min(10, Math.floor((V - 2.6) / 1.12)), v0 = (V - n * 1.12) / 2 + .55;
      for (let u = 3.9; u < Math.min(U - 1, 11.5); u += 1.3) for (let i = 0; i < n; i++) {
        if (i === (n >> 1) && n > 6) continue; const v = v0 + i * 1.12 + rr(-.04, .04), o = WD;
        put('wood', u - .21, v - .21, .43, u + .21, v + .21, .46, o); put('wood', u + .19, v - .21, .68, u + .22, v + .21, .92, o); put('wood', u - .5, v + .16, .68, u - .08, v + .44, .71, 0x3a2f2a);
        for (const b of [-.21, .19]) put('paint', u + .18, v + b, 0, u + .21, v + b + .025, .92, 0x1c1c1e); put('paint', u - .21, v - .21, 0, u - .185, v - .185, .43, 0x1c1c1e); put('paint', u - .21, v + .21, 0, u - .185, v + .235, .7, 0x1c1c1e); put('paint', u - .19, v - .19, .16, u + .19, v + .19, .175, 0x1c1c1e);
        if (rnd() < .3) seat(u, v, 'u-');
      }
      for (let u = 3.9; u < Math.min(U - 1, 11.5); u += 1.3) { const m = v0 + (n >> 1) * 1.12; for (const [p, q] of n > 6 ? [[v0 - .3, m - .6], [m + .7, V - v0 + .2]] : [[v0 - .3, V - v0 + .2]]) { const a = map(u - .3, p), b = map(u + .3, q); P.box(a[0], y, a[1], b[0], y + .8, b[1], { see: true }); } }
    }
    function pos2(u, v, h) { const a = map(u, v); return { x: a[0], y: y + h, z: a[1] }; }
    if (type === 'lab') {
      board(); put('paint', 2.6, .3, 0, U - .3, V - .3, .006, 0x2b2d33); for (let u = 5; u < U; u += 5) for (let v = 4; v < V; v += 5.4) fan(u, v); for (let u = 4; u < U - 1.6; u += 2.3) for (let v = 1.8; v < V - 3; v += 5.4) {
        put('wood', u, v, .72, u + .75, v + 4.2, .77, 0xe9dcc0); put('paint', u + .02, v, 0, u + .06, v + 4.2, .72, 0x8f959c); put('paint', u, v, 0, u + .75, v + .05, .72, 0x8f959c); put('paint', u, v + 4.15, 0, u + .75, v + 4.2, .72, 0x8f959c);
        P.box(...Object.values(pos2(u, v, 0)), ...Object.values(pos2(u + .75, v + 4.2, .77)), { see: true });
        for (let q = 0; q < 4; q++) { const w = v + .55 + q * 1.04; put('paint', u + .18, w - .28, .87, u + .22, w + .28, 1.22, 0x16181c); put('screen', u + .22, w - .26, .89, u + .225, w + .26, 1.2, pick([0x58b7ff, 0x3fe0a5, 0x8a7bff, 0xffffff])); put('paint', u + .17, w - .03, .77, u + .21, w + .03, .9, 0x222222); put('paint', u + .42, w - .2, .77, u + .56, w + .2, .79, 0x2a2d33); chair(u + 1.2, w, 0xa51f30); if (rnd() < .4) seat(u + 1.15, w, 'u-'); }
        out.pcs.push({ ...pos(u + 1.7, v + 2.1), f, name });
      }
    }
    if (type === 'library') {
      // steel book shelves in rows on the left, silent study area on the right (from the university's own library photo)
      for (let u = 2.6, i = 0; u < U * .46; u += 2.05, i++) {
        const col = i % 5 === 3 ? 0xb9832c : 0x8d9ca6, a = 4.6, b = V - .8; put('steel2', u, a, 0, u + .56, a + .05, 2.5, col); put('steel2', u, b - .05, 0, u + .56, b, 2.5, col); put('steel2', u, a, 2.44, u + .56, b, 2.5, col); put('steel2', u, a, 0, u + .56, b, .1, col); put('steel2', u + .26, a, .1, u + .3, b, 2.44, 0x59646c);
        for (let q = 1; q < 6; q++) put('steel2', u + .01, a, .1 + q * .39, u + .55, b, .125 + q * .39, col); for (let v = a + 1.55; v < b - .6; v += 1.55) put('steel2', u + .01, v, .1, u + .55, v + .03, 2.44, col);
        for (const [q, dir] of [[.06, 'u-'], [.5, 'u+']]) { const m = map(u + q, (a + b) / 2), s0 = rnd(); B.quad('books' + ch, m[0], y + .1 + 1.17, m[1], b - a - .1, 2.34, face[dir], [s0, 0, s0 + (b - a) / 3.1, 1]); }
        put('paint', u + .1, a - .004, 1.55, u + .26, a, 2.2, 0xf6f5ee); put('paint', u + .32, a - .004, 1.95, u + .5, a, 2.2, 0xf6f5ee); const p = map(u, a), r = map(u + .56, b); P.box(p[0], y, p[1], r[0], y + 2.5, r[1]);
      }
      const h = U * .5; for (let u = h + 3; u < U - 2.4; u += 3.6) for (const v of [4.4, 8.4]) { put('gloss', u, v, .73, u + 2.3, v + 1.2, .77, 0x17181b); for (const a of [.05, 2.2]) for (const b of [.05, 1.1]) put('paint', u + a, v + b, 0, u + a + .05, v + b + .05, .73, 0x111111); const p = map(u, v), r = map(u + 2.3, v + 1.2); P.box(p[0], y, p[1], r[0], y + .77, r[1], { see: true });
        for (const a of [.55, 1.7]) for (const d of [-1, 1]) { const w = d < 0 ? v - .4 : v + 1.6; put('paint', u + a - .22, w - .2, .42, u + a + .22, w + .2, .48, 0x1f2024); put('paint', u + a - .22, w + d * .2 - .02, .5, u + a + .22, w + d * .2 + .02, .95, 0x1f2024); put('paint', u + a - .03, w - .03, 0, u + a + .03, w + .03, .42, 0x555555); if (rnd() < .4) seat(u + a, w, d < 0 ? 'v+' : 'v-'); }
        if (rnd() < .7) { const a = rr(.4, 1.6); put('paint', u + a, v + .3, .77, u + a + .3, v + .7, .775, 0xffffff); put('paint', u + a + .34, v + .3, .77, u + a + .6, v + .62, .83, pick([0x9c2b2b, 0x24549a, 0x2f7a4a])); } }
      put('steel2', h + .8, V - .55, 0, U - .6, V - .15, 2.5, 0x8d9ca6); { const m = map((h + U) / 2 + .1, V - .57), s0 = rnd(); B.quad('books' + ch, m[0], y + 1.27, m[1], U - h - 1.5, 2.34, face['v-'], [s0, 0, s0 + (U - h - 1.5) / 3.1, 1]); const p = map(h + .8, V - .55), r = map(U - .6, V - .15); P.box(p[0], y, p[1], r[0], y + 2.5, r[1]); }
      for (const u of [U * .47, U - 1.2]) for (const v of [3, 11]) { put('plaster', u - .35, v - .35, 0, u + .35, v + .35, 3.7, 0xe9e7e1); const p = map(u - .35, v - .35), r = map(u + .35, v + .35); P.box(p[0], y, p[1], r[0], y + 3.7, r[1]); }
      sign('silent', U * .74, 3.2, 2.75, 2.6, .82, 'v-'); sign('libsign', U / 2, .16, 2.9, 4.4, .73, 'v+'); for (let u = 5; u < U; u += 5.4) for (const v of [3.4, 9.4]) fan(u, v);
      put('wood', U / 2 - 1.6, 5.2, 0, U / 2 + 1.6, 6, 1.05, 0x9a6a44, 1); put('gloss', U / 2 - 1.7, 5.1, 1.05, U / 2 + 1.7, 6.1, 1.1, 0x1b1c1f); for (let i = 0; i < 5; i++) put('paint', U / 2 - .3, 5.35, 1.1 + i * .05, U / 2 + .1 - i * .02, 5.65, 1.145 + i * .05, pick([0x9c2b2b, 0x24549a, 0x2f7a4a, 0xd2a544])); out.books.push({ ...pos(U / 2, 4.4), f, name });
    }
    if (type === 'cafe') {
      put('wood', .4, 5, 0, 1.5, V - 2, 1.05, 0x9a5a30, 1); put('paint', .35, 4.9, 1.05, 1.6, V - 1.9, 1.12, 0xf2ead8); for (let v = 5.5; v < V - 2.4; v += .8) put('paint', .7, v, 1.12, 1.2, v + .5, 1.3, pick([0xd99a3d, 0xb5642a, 0xe9c46a, 0xc94f3a]));
      put('paint', .11, 5, 1.9, .16, V - 2, 3, 0x7a1f2b); sign('menu', .17, (V + 3) / 2, 2.45, 6, .5, 'u+'); out.cafe = { ...pos(2.4, 9), f };
      put('paint', .15, .15, 3.66, U - .15, V - .15, 3.7, 0x141518); put('gloss', .15, .15, 0, U - .15, V - .15, .006, 0xc9c7c0); for (let u = 6; u < U; u += 6) for (const v of [4, 10]) fan(u, v);
      for (const u of [U * .3, U * .7]) for (const v of [5, 10]) { put('plaster', u - .3, v - .3, 0, u + .3, v + .3, 3.7, 0xf1eee6); const p = map(u - .3, v - .3), r = map(u + .3, v + .3); P.box(p[0], y, p[1], r[0], y + 3.7, r[1]); }
      for (let u = 4.4; u < U - 2; u += 3.5) for (let v = 2.8; v < V - 1.4; v += 3.7) { if (Math.abs(u - U / 2) < 1.6 && v < 4 || Math.abs(u + .3 - U * .3) < 1.4 || Math.abs(u + .3 - U * .7) < 1.4) continue;
        put('gloss', u - .95, v - .38, .72, u + .95, v + .38, .77, 0xf0ece0, 1); for (const a of [-.7, .7]) { put('paint', u + a - .04, v - .3, 0, u + a + .04, v + .3, .06, 0x18181a); put('paint', u + a - .035, v - .05, 0, u + a + .035, v + .05, .72, 0x18181a); put('paint', u + a - .03, v - .8, .36, u + a + .03, v + .8, .42, 0x18181a); }
        for (const d of [-1, 1]) { put('gloss', u - .85, v + d * .72 - .15, .42, u + .85, v + d * .72 + .15, .46, 0xf0ece0); for (const a of [-.42, .42]) if (rnd() < .42) seat(u + a, v + d * .72, d < 0 ? 'v+' : 'v-'); } }
    }
    if (type === 'office') { put('wood', 3.6, 3.5, 0, 4.4, V - 3, 1.05, 0x8f5f38, 1); for (let v = 4.4; v < V - 4; v += 2.8) { put('paint', 3.85, v, 1.05, 3.9, v + .55, 1.45, 0x1b1d21); put('screen', 3.9, v + .02, 1.07, 3.905, v + .53, 1.43, 0x9fd0ff); chair(5.2, v + .3, 0x33383f); seat(5.15, v + .3, 'u-'); } for (let u = 7.5; u < U - 1.5; u += 3.2) for (let v = 2.4; v < V - 3; v += 4.6) { put('wood', u, v, .7, u + .9, v + 1.9, .76, 0xa9784a, 1); chair(u + 1.35, v + .95, 0x4b3526); } for (let v = 1.5; v < V - 1; v += 1.1) put('paint', U - .65, v, 0, U - .2, v + 1, 1.9, 0x9aa2a8, 1); }
    if (type === 'lounge') { for (let u = 4.5; u < U - 2; u += 5) for (let v = 3; v < V - 3; v += 5.4) { const c = pick([0x2d6a8e, 0xa8442f, 0x47705a]); for (const d of [-1, 1]) { put('paint', u + d * 1.5 - .4, v, 0, u + d * 1.5 + .4, v + 2.4, .45, c, 1); put('paint', u + d * 1.9 - .12, v, .45, u + d * 1.9 + .12, v + 2.4, .9, c); if (rnd() < .7) seat(u + d * 1.4, v + 1.2, d > 0 ? 'u-' : 'u+'); } put('wood', u - .45, v + .4, .35, u + .45, v + 2, .42, 0x8a5b34, 1); } }
    if (type === 'medical') { for (let u = 5; u < U - 1.5; u += 2.8) { put('paint', u, V - 3, .5, u + 1, V - .7, .68, 0xf4f8fa, 1); put('paint', u, V - 1, .68, u + 1, V - .75, .8, 0x7fb7d6); put('paint', u + 1.5, V - 3.2, .1, u + 1.54, V - .4, 2.3, 0xa9d8cf, 1); } put('paint', 3.6, 4, 0, 4.4, 8, 1, 0xe8f1f4, 1); put('paint', .1, 5.4, 1.5, .15, 6.6, 1.9, 0xcc2233); put('paint', .1, 5.8, 1.1, .16, 6.2, 2.3, 0xcc2233); }
    if (type === 'workshop') { board(); for (let u = 5; u < U; u += 5) for (let v = 4; v < V; v += 5) fan(u, v); for (let u = 4; u < U - 1.8; u += 3.2) for (let v = 2; v < V - 2.6; v += 4.6) for (let q = .5; q < 3; q += 1) { put('wood', u + 1.55, v + q, .6, u + 1.87, v + q + .32, .65, 0xd0763a); for (const [a, b] of [[.02, .02], [.26, .02], [.02, .26], [.26, .26]]) put('paint', u + 1.55 + a, v + q + b, 0, u + 1.59 + a, v + q + b + .04, .6, 0x1a1a1c); } for (let u = 4; u < U - 1.8; u += 3.2) for (let v = 2; v < V - 2.6; v += 4.6) { put('wood', u, v, .82, u + 1.2, v + 3.2, .9, 0x7e6b55, 1); put('paint', u + .1, v + .1, 0, u + 1.1, v + 3.1, .82, 0x59646d); for (let q = .3; q < 2.8; q += .9) { put('paint', u + .3, v + q, .9, u + .8, v + q + .5, rr(1.05, 1.4), pick([0x2f7d6b, 0xd98324, 0x455a77, 0xb23a48])); put('screen', u + .8, v + q + .08, .98, u + .806, v + q + .3, 1.08, 0x7dffb0); } } }
    if (type === 'auditorium') { // wood panelled hall with a stage, as in the photos
      const W = new THREE.Color(1.5, 1.6, .95); put('wood', .1, 0, 0, .15, V, 3.68, W); for (let v = 0; v < V; v += 1.2) put('wood', .15, v, 0, .19, v + .06, 3.68, 0x6d4526); put('wood', .1, V - .16, 0, U - .1, V - .1, 3.68, W); put('wood', .1, .1, 3.62, U - .1, V - .1, 3.68, new THREE.Color(1.1, 1.2, .75)); for (let v = 1.4; v < V; v += 2.6) put('wood', .1, v, 3.35, U - .1, v + .4, 3.64, new THREE.Color(1, 1.05, .65));
      put('wood', .2, V - 4.2, 0, U - .2, V - .16, .6, 0x8a5430, 1); put('paint', U / 2 - .9, .3, 0, U / 2 + .9, V - 4.2, .012, 0xa3182c); out.audi = { ...pos(U / 2, V - .2), ry: face['v-'], w: U - 5 }; put('wood', 2.2, V - 3.6, .6, 2.9, V - 3, 1.7, 0x5e3518, 1); put('wood', U / 2 - 2, V - 2.4, .6, U / 2 + 2, V - 1.7, 1.3, 0x7a4a28, 1);
      for (let v = 2.4; v < V - 5.2; v += 1.1) for (let u = 1.4; u < U - 2.6; u += .66) { if (Math.abs(u + .25 - U / 2) < 1.2) continue; put('paint', u, v, .36, u + .52, v + .48, .46, 0x4a2a7a); put('paint', u, v - .08, .1, u + .52, v, .98, 0xe9e4f2); if (rnd() < .22) seat(u + .26, v + .22, 'v+'); }
      for (const [a, b] of [[1.4, U / 2 - 1.1], [U / 2 + 1.1, U - 2.3]]) P.box(...Object.values(pos2(a, 2.3, 0)), ...Object.values(pos2(b, V - 5.5, .5)), { see: true });
    }
    // wall posters
    put('paint', U - .16, V * .3, 1.2, U - .1, V * .3 + 1.6, 2.3, pick([0xe0a030, 0x2f6f9f, 0x9f3d4f]));
  }

  // --- Wings, mirrored for s = -1 (left) and +1 (right)
  for (const s of [-1, 1]) {
    const S = s < 0 ? 'L' : 'R', cx = 23.5 * s, ox = 42 * s, ix = 20 * s;
    for (let f = 0; f <= FLOORS; f++) {
      const y = fy(f), zf = f >= 2 ? 3 : 0, roof = f === FLOORS, H = FH - .3;
      if (f > 0) {
        for (const [a, b, c, d] of [[42, 23.5, -16, zf], [23.5, 20, -46, zf], [42, 23.5, -32, -16], [25.5, 23.5, -39, -32], [42, 33, -46, -32], [33, 27, -46, -39], [27, 23.5, -41, -39], [27, 23.5, -46, -44.5], [42, 23.5, -64, -46]]) slab(Math.min(a * s, b * s), Math.max(a * s, b * s), c, d, y, roof);
      }
      // core: stairs + lift
      wall('z', cx, -46, -32, y, H, 'brick', [[-38.6, -32.4, 0, 3], [-43.7, -41.8, 0, 2.4]], .24, 0xffffff, 'paint', -s);
      wall('x', -39, 33 * s, cx, y, H, 'paint', [], .2, 0xe9e2d4); wall('z', 33 * s, -39, -32, y, H, 'paint', [], .2, 0xe9e2d4);
      wall('x', -44.6, 27.2 * s, cx, y, H, 'paint', [], .2, 0xb8bcc2); wall('x', -40.9, 27.2 * s, cx, y, H, 'paint', [], .2, 0xb8bcc2); wall('z', 27.1 * s, -44.6, -40.9, y, H, 'paint', [], .2, 0xb8bcc2);
      if (roof) { wall('x', -32, 33 * s, cx, y, H, 'brick'); wall('x', -46, 27.2 * s, cx, y, H, 'brick'); slab(Math.min(33.6 * s, 23 * s), Math.max(33.6 * s, 23 * s), -46.6, -31.4, y + FH, true); solid('paint', 25.5 * s - .05, y, -35.5, 25.5 * s + .05, y + 1.1, -32, 0x777777); }
      else {
        // stairs: two flights
        const xa = 25.5 * s, xb = 31 * s; P.ramp('x', xa, xb, -35.4, -32.1, y, y + 2); P.ramp('x', xb, xa, -38.9, -35.6, y + 2, y + 4); solid('conc', xb, y + 1.8, -38.9, 33 * s, y + 2, -32.1);
        for (let i = 0; i < 12; i++) { const h = 2 / 12, d = 5.5 / 12, a = xa + s * d * i, b = a + s * d; B.box('conc', a, y + h * i - .12, -35.4, b, y + h * (i + 1), -32.1); const a2 = xb - s * d * i, b2 = a2 - s * d; B.box('conc', a2, y + 2 + h * i - .12, -38.9, b2, y + 2 + h * (i + 1), -35.6); }
        P.box(xa, y, -35.58, xb, y + 4, -35.42, { see: true }); B.beam('paint', xa, y + .9, -35.5, xb, y + 2.9, -35.5, .06, 0x6b4630); B.beam('paint', xb, y + 2.9, -35.5, xa, y + 4.9, -35.5, .06, 0x6b4630);
        for (let i = 0; i <= 11; i++) { const q = xa + (xb - xa) * i / 11; B.box('paint', q - .015, y + 2 * i / 11, -35.515, q + .015, y + .9 + 2 * i / 11, -35.485, 0x444444); B.box('paint', q - .015, y + 4 - 2 * i / 11, -35.515, q + .015, y + 4.9 - 2 * i / 11, -35.485, 0x444444); }
        lamp(32 * s, y + 3.65, -35.5, .5, 1.6); lamp(24.4 * s, y + 3.65, -36, .3, 1.5);
      }
      if (roof) {
        for (const [ax, c, a, b] of [['z', ox, -64, 3], ['x', 3, ox, ix], ['z', ix, -46, 3], ['z', ox, -78, -64]]) wall(ax, c, a, b, y, 1.1, 'brick', [], .25);
        // roof cornice over the glass box
        B.box('conc', 17.5 * s, y - .6, 3, 43 * s, y, 5.2); B.box('conc', 17.4 * s, y - .6, -18, 20 * s, y, 3); B.box('conc', 17.4 * s, y, 5, 43 * s, y + .5, 5.3); B.box('conc', 17.3 * s, y, -18, 17.6 * s, y + .5, 5.3);
        for (let z = -26; z > -30; z -= 4) solid('paint', 36 * s, y, z, 40 * s, y + 2, z + 2.6, 0x2b2f35);
        for (let i = 0; i < 6; i++) { const z = -12 + i * 2.2; solid('brick', 30 * s, y, z, 37 * s, y + .45, z + 1); out.shrubs.push([33.5 * s, y + .4, z + .5, 6.6, .9]); }
        continue;
      }
      // rooms
      const list = [['A', zf, -16], ['B', -16, -32], ['C', -46, -64]];
      for (const [k, z1, z0] of list) {
        const [name, type] = (chunk = S + k, ROOMS[f][S + k]), U = z1 - z0, V = 18.5, A = k === 'A', map = (u, v) => [cx + s * v, A ? z0 + u : z1 - u]; // front rooms are flipped so the board is not on the glass
        const dz = A ? z0 + 2.05 : z1 - 2.05;
        wall('z', cx, k === 'C' ? -64 : z0, z1, y, H, 'brick', [[dz - .8, dz + .8, 0, 2.3], ...(k === 'C' ? [] : [A ? [z0 + 4.5, z1 - 1.2, 1.1, 2.6, 1] : [z0 + 1.2, z1 - 4.5, 1.1, 2.6, 1]])], .24, 0xffffff, 'paint', -s); door(cx, y, dz, Math.PI / 2);
        const face = { x: true, 'u-': A ? Math.PI : 0, 'u+': A ? 0 : Math.PI, 'v-': s > 0 ? -Math.PI / 2 : Math.PI / 2, 'v+': s > 0 ? Math.PI / 2 : -Math.PI / 2 };
        furnish(type, name, f, U, V, map, null, face);
        out.rooms.push({ name, type, f, x: cx, z: dz, ix: cx + s * 2.5, rect: [Math.min(cx, ox), z0, Math.max(cx, ox), z1], y });
        signs.door(name, cx - s * .14, y + 2.75, dz, s > 0 ? -Math.PI / 2 : Math.PI / 2);
        // outer brick wall with windows
        const w = []; for (let z = z0 + 1.6; z + 2.4 < z1 - (A ? 9 : 0); z += 3.8) w.push([z, z + 2.4, 1, 2.9, 1]);
        wall('z', ox, z0, z1, y, FH - .02, 'brick', w, .3, 0xffffff, 'paint', s);
      }
      wall('z', ox, -46, -32, y, FH - .02, 'brick', [], .3);
      for (const z of [-16, -32, -46]) wall('x', z, cx, ox, y, H, 'paint', [], .2, 0xf3efe6);
      // glass front
      const gy = f === 0 ? .8 : 0, parts = s < 0 && f === 0 ? [[-42, -33.2], [-29.8, -20]] : [[20 * s, ox]]; if (f === 0) for (const [a, b] of parts) wall('x', 0, a, b, y, .8, 'brick');
      if (parts[1]) { solid('conc', -33.2, y + 2.4, -.12, -29.8, y + FH, .12, 0xd8d3c8); for (const x of [-33.2, -29.8]) solid('conc', x - .15, y, -.15, x + .15, y + 2.4, .15, 0xd8d3c8); signs.big('audi', -31.5, y + 2.62, .14, 3, .34, 0); }
      for (const [a, b] of parts) { B.box('glass', a, y + gy, zf - .03, b, y + FH - .3, zf + .03); P.box(a, y, zf - .1, b, y + FH, zf + .1, { glass: 1 }); }
      for (let i = 0; i <= 16; i++) { const x = (20 + 1.375 * i) * s; if (parts[1] && x > -33.4 && x < -29.6) continue; B.box('paint', x - .022, y + gy, zf - .05, x + .022, y + FH - .3, zf + .05, 0x1a3a63); }
      for (const [a, b] of parts) B.box('paint', a, y + 1.76, zf - .04, b, y + 1.8, zf + .05, 0x1a3a63);
      // courtyard side: glass box upstairs, brick balconies elsewhere
      if (f >= 2) { B.box('glass', ix - .03, y, -16, ix + .03, y + FH - .3, zf); P.box(ix - .1, y, -16, ix + .1, y + FH, zf, { glass: 1 }); for (let i = 0; i <= 9; i++) B.box('paint', ix - .07, y, -16 + (zf + 16) * i / 9 - .04, ix + .07, y + FH - .3, -16 + (zf + 16) * i / 9 + .04, 0x1a3a63); B.box('paint', ix - .1, y - .3, -16, ix + .1, y, zf, 0xeaf0f2); wall('x', -16, ix, cx, y, H, 'paint', [[s > 0 ? 20.5 : -23, s > 0 ? 23 : -20.5, 0, 2.6]], .15, 0xf3efe6); }
      if (f >= 1) { const e = f >= 2 ? -16 : 0; solid('brick', ix - .15 * s, y, -46, ix + .12 * s, y + 1.05, e); B.box('conc', ix - .22 * s, y + 1.05, -46, ix + .18 * s, y + 1.13, e); if (f === 1) solid('brick', ix, y, -.12, cx, y + 1.05, .12); B.box('conc', ix - .3 * s, y - .35, -46, ix, y + .1, e); }
      for (let z = -44; z <= -1; z += 7) if (!(f >= 2 && z > -16)) solid('conc', ix - .1 * s, y, z - .3, ix + .5 * s, y + FH - .3, z + .3);
      for (let z = -61; z < 0; z += 5) down(21.7 * s, y + 3.68, z);
      for (let z = -58; z <= -1; z += 7) if (z < -46 || !(f >= 2 && z > -16)) B.box('raw', ix, y + 3.3, z - .2, cx, y + 3.71, z + .2);
      wall('z', ix, -64, -49.5, y, H, 'brick', [], .24); B.box('conc', cx - s * .1, y, -46.2, cx - s * .2, y + H, -45.8);
      if (f % 2 === 1 || f === 0) { signs.board(f, cx - s * .14, y + 1.65, -40.2, s > 0 ? -Math.PI / 2 : Math.PI / 2); }
    }
    // columns under the glass box + white edge bands
    for (const x of [21, 28, 35, 41]) { const g = new THREE.CylinderGeometry(.42, .48, fy(2) - .5, 18); B.geo('paint', g, new THREE.Matrix4().makeTranslation(x * s, (fy(2) - .5) / 2, 2.4), 0xe9e5da); P.box(x * s - .4, 0, 2, x * s + .4, fy(2) - .5, 2.8); B.box('paint', x * s - .65, fy(2) - .8, 1.75, x * s + .65, fy(2) - .4, 3.05, 0xf4f1e8); }
    B.box('conc', 19.6 * s, fy(2) - .45, -16, 42.2 * s, fy(2) + .1, 3.5); for (const f of [3, 4, 5]) B.box('paint', 19.93 * s, fy(f) - .3, 2.96, 42 * s, fy(f), 3.1, 0xeaf0f2);
    solid('conc', 19.6 * s, fy(1) - .3, 0, 42 * s, fy(1), 3.1); solid('brick', 19.6 * s, fy(1) - .45, 2.95, 42 * s, fy(1) + .95, 3.2); B.box('conc', 19.6 * s, fy(1) + .95, 2.9, 42 * s, fy(1) + 1.03, 3.25); B.geo('steel', new THREE.CylinderGeometry(.05, .05, 22.2, 10), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(30.8 * s, fy(1) + 1.22, 3.08)); for (let i = 0; i < 9; i++) B.box('steel', (20.5 + i * 2.6) * s - .03, fy(1) + 1, 3.05, (20.5 + i * 2.6) * s + .03, fy(1) + 1.2, 3.11); solid('brick', 19.6 * s, fy(1) - .45, 0, 19.85 * s, fy(1) + .95, 3.2);
    for (let i = 0; i < 4; i++) lamp((23 + i * 5) * s, fy(1) - .31, 1.6, 1.2, .2);
    // white tiled towers
    solid('tile', 42 * s, 0, -9, 47 * s, 30, 3.8); B.box('conc', 41.8 * s, 30, -9.2, 47.2 * s, 30.4, 4);
    // lift shaft physics handled in lift.js
    out.lifts.push({ x: 25.35 * s, z: -42.75, s, front: cx });
  }

  // --- Back building
  for (let f = 0; f <= FLOORS; f++) {
    const y = fy(f), roof = f === FLOORS, H = FH - .3; if (f) { slab(-23.5, 23.5, -64, -46, y, roof); slab(-42, 42, -78, -64, y, roof); }
    if (roof) { wall('x', -46, -20, 20, y, 1.1, 'brick', [], .25); wall('x', -78, -42, 42, y, 1.1, 'brick', [], .25); for (let x = -18; x <= 18; x += 6) out.shrubs.push([x, y, -47, 5, 1.1]); solid('paint', -4, y, -60, 4, y + 2.6, -56, 0x23262b); continue; }
    const rooms = ROOMS[f].M ? [['M', -20, 40]] : [['M1', -20, 40 / 3], ['M2', -20 + 40 / 3, 40 / 3], ['M3', 20 / 3, 40 / 3]];
    for (const [k, x0, U] of rooms) {
      const [name, type] = (chunk = k, ROOMS[f][k]), map = (u, v) => [x0 + u, -49.5 - v], d = k === 'M' ? U / 2 - 1.4 : 1.2, dw = k === 'M' ? 2.8 : 1.6;
      wall('x', -49.5, x0, x0 + U, y, H, 'brick', [[x0 + d, x0 + d + dw, 0, 2.3], ...(k === 'M' ? [[x0 + 3, x0 + 16, 1.1, 2.6, 1], [x0 + 24, x0 + 37, 1.1, 2.6, 1]] : [[x0 + 4.5, x0 + U - 1.2, 1.1, 2.6, 1]])], .24, 0xffffff, 'paint', 1); if (k !== 'M') door(x0 + d + dw / 2, y, -49.5, 0);
      furnish(type, name, f, U, 14.5, map, null, { x: false, 'u-': -Math.PI / 2, 'u+': Math.PI / 2, 'v-': 0, 'v+': Math.PI });
      out.rooms.push({ name, type, f, x: x0 + d + dw / 2, z: -49.5, rect: [x0, -64, x0 + U, -49.5], y });
      signs.door(name, x0 + d + dw / 2, y + 2.75, -49.36, 0);
      if (k !== 'M1' && k !== 'M') wall('z', x0, -64, -49.5, y, H, 'paint', [], .2, 0xf3efe6);
    }
    // brick corridor with rooms on both sides (photo: Drawing Lab 312 / Electronics Circuit Lab 308)
    const md = !ROOMS[f].M ? [-20 + 40 / 3 + 11.4, 20 / 3 + 11.4, -20 + 11.4] : [];
    wall('x', -64, -20, 20, y, H, 'brick', md.map(x => [x - .8, x + .8, 0, 2.3]), .24, 0xffffff, 'paint', -1);
    md.forEach((x, i) => { door(x, y, -64, 0); signs.door(ROOMS[f][['M2', 'M3', 'M1'][i]][0], x, y + 2.75, -64.14, Math.PI); });
    for (const q of [-1, 1]) { wall('x', -64, 23.5 * q, 42 * q, y, H, 'brick', [], .24, 0xffffff, 'paint', -1); wall('z', 42 * q, -67, -64, y, H, 'brick', [[-66.4, -64.6, .9, 2.8, 1]], .3); }
    const W = 14, big = [];
    for (let i = 0; i < 6; i++) {
      const x0 = -42 + W * i, dx = x0 + 2.05, name = BACK[f][i], type = /Lab/.test(name) ? (/Software/.test(name) ? 'lab' : 'workshop') : f === 0 ? 'office' : 'class', map = (u, v) => [x0 + u, -67 - v]; big.push([dx - .8, dx + .8, 0, 2.3]); chunk = 'N' + i;
      furnish(type, name, f, W, 11, map, null, { x: false, 'u-': -Math.PI / 2, 'u+': Math.PI / 2, 'v-': 0, 'v+': Math.PI });
      out.rooms.push({ name, type, f, x: dx, z: -67, rect: [x0, -78, x0 + W, -67], y }); signs.door(name, dx, y + 2.75, -66.86, 0); door(dx, y, -67, 0); if (i) wall('z', x0, -78, -67, y, H, 'paint', [], .2, 0xf3efe6);
    }
    wall('x', -67, -42, 42, y, H, 'brick', big, .24, 0xffffff, 'paint', 1);
    const w = []; for (let x = -40; x < 39; x += 4.4) if (Math.abs(((x + 1.2 + 49) % 14) - 7) > 1.6) w.push([x, x + 2.4, 1, 2.9, 1]); wall('x', -78, -42, 42, y, FH - .02, 'brick', w, .3, 0xffffff, 'paint', -1);
    for (const q of [-42, 42]) wall('z', q, -78, -67, y, FH - .02, 'brick', [], .3);
    const near = x => [...md, ...big.map(b => b[0] + .8)].some(d => Math.abs(d - x) < 1.2);
    for (let x = -38; x <= 38; x += 7) { B.box('raw', x - .2, y + 3.25, -67, x + .2, y + 3.71, -64); if (near(x)) continue; B.box('conc', x - .22, y, -66.9, x + .22, y + 3.7, -66.8, 0xb9bdbf); if (Math.abs(Math.abs(x) - 21.75) > 2) B.box('conc', x - .22, y, -64.2, x + .22, y + 3.7, -64.1, 0xb9bdbf); }
    for (let x = -34.5; x <= 36; x += 7) down(x, y + 3.68, -65.5);
    // perforated cable tray hanging along one side
    B.box('steel', -41, y + 3.05, -66.75, 41, y + 3.07, -66.4, 0xb9bdc0); for (const z of [-66.75, -66.4]) B.box('steel', -41, y + 3.05, z - .01, 41, y + 3.15, z + .01, 0xb9bdc0); for (let x = -40; x < 41; x += 2) for (const z of [-66.72, -66.43]) B.box('paint', x, y + 3.1, z - .008, x + .016, y + 3.7, z + .008, 0x333333);
    if (f) { solid('brick', -20, y, -46.12, 20, y + 1.05, -45.85); B.box('conc', -20, y + 1.05, -46.18, 20, y + 1.13, -45.78); B.box('conc', -20, y - .35, -46, 20, y + .1, -45.7); }
    for (let x = -18; x <= 18; x += 6) solid('conc', x - .3, y, -46.5, x + .3, y + FH - .3, -45.9);
    for (const x of [-9, 9]) if (f) B.box('brick', x - 1.4, y + 1.05, -46.1, x + 1.4, y + FH - .3, -45.9);
    for (let x = -18; x <= 18; x += 6) down(x, y + 3.68, -47.8);
    if (f) for (let x = -16; x <= 16; x += 8) B.box('raw', x - .2, y + 3.3, -49.5, x + .2, y + 3.71, -46);
  }

  // --- Space-frame canopy over the courtyard (visible in Street View)
  const hy = x => 29 + 4.5 * Math.cos(x / 23 * Math.PI / 2), X = 14, Z = 16, gx = i => -21 + 3 * i, gz = k => -44 + 3 * k, c = 0x7d8790;
  for (let i = 0; i <= X; i++) for (let k = 0; k <= Z; k++) {
    const x = gx(i), z = gz(k), y = hy(x); if (i < X) B.beam('steel', x, y, z, x + 3, hy(x + 3), z, .09, c); if (k < Z) B.beam('steel', x, y, z, x, y, z + 3, .09, c);
    if (i < X && k < Z) { const mx = x + 1.5, my = hy(mx) - 1.5, mz = z + 1.5; for (const [a, b] of [[0, 0], [3, 0], [0, 3], [3, 3]]) B.beam('steel', x + a, hy(x + a), z + b, mx, my, mz, .06, c); if (i < X - 1) B.beam('steel', mx, my, mz, mx + 3, hy(mx + 3) - 1.5, mz, .07, c); if (k < Z - 1) B.beam('steel', mx, my, mz, mx, my, mz + 3, .07, c); }
  }
  for (let i = 0; i < X; i++) { const a = gx(i), m = new THREE.Matrix4(), dx = 3, dy = hy(a + 3) - hy(a), l = Math.hypot(dx, dy); m.makeRotationZ(Math.atan2(dy, dx)).setPosition(a + 1.5, (hy(a) + hy(a + 3)) / 2 + .12, -20); B.geo('sheet', new THREE.BoxGeometry(l, .04, 48.6), m, i % 3 === 1 ? 0xe9f6ff : 0x9aa7b0); }
  for (const s of [-1, 1]) for (let z = -44; z <= 1; z += 9) B.beam('steel', 21 * s, ROOF, z, 21 * s, 29.7, z, .3, 0xd8d8d8);

  // --- School of Law banner on a tiled pier + metal louvre column (from the night photo)
  for (const s of [-1, 1]) { B.box('tile', 19.86 * s, fy(2), -19.4, 20.25 * s, ROOF, -16.1); for (let z = -30.6; z < -27; z += .22) B.box('steel', 19.55 * s, BASE, z, 20.05 * s, ROOF, z + .07, 0x7a4636); }
  signs.big('sci', -19.83, fy(4) - .5, -17.75, 2.6, 8.4, Math.PI / 2); signs.big('law', 19.83, fy(4) - .5, -17.75, 2.6, 9, -Math.PI / 2);
  for (const [x, z, q] of [[-19.6, -14, Math.PI / 2], [19.6, -12, -Math.PI / 2], [-8, -46.7, 0], [10, -46.7, 0], [15.6, -30, -Math.PI / 2], [-15.6, -25, Math.PI / 2]]) signs.big('roll', x, (Math.abs(x) < 16 && z > -43 ? .03 : BASE) + 1.05, z, .85, 2, q);
  // --- Courtyard lamp posts
  for (const s of [-1, 1]) for (const z of [-4, -11, -20.5, -27.5, -34.5]) { const x = s * (z > -16 ? 17.5 : 14.6), y = z > -16 ? BASE : .03; B.box('steel', x - .05, y, z - .05, x + .05, y + 3.4, z + .05, 0x2a2c30); B.box('lamp', x - .16, y + 3.4, z - .16, x + .16, y + 3.75, z + .16); B.box('steel', x - .2, y + 3.75, z - .2, x + .2, y + 3.8, z + .2, 0x2a2c30); P.box(x - .08, y, z - .08, x + .08, y + 3, z + .08, { see: true }); out.lamps.push([x, y + 3.3, z, 3, 1.9]); }
  // --- Signs
  signs.big('band', -30.8, fy(1) + .28, 3.215, 20.4, 1, 0); signs.big('band', 30.8, fy(1) + .28, 3.215, 20.4, 1, 0); signs.big('tower', -44.5, 15.6, 3.83, 4.6, 23, 0);
  { // big 3D letters NUB on the roof
    const poly = p => { const q = new THREE.Shape(); p.forEach((a, i) => i ? q.lineTo(...a) : q.moveTo(...a)); return q; }, N = poly([[0, 0], [0, 4], [1, 4], [2.1, 1.75], [2.1, 4], [3.1, 4], [3.1, 0], [2.1, 0], [1, 2.25], [1, 0]]);
    const Ush = new THREE.Shape(); Ush.moveTo(0, 4); Ush.lineTo(1, 4); Ush.lineTo(1, 1.5); Ush.absarc(1.55, 1.5, .55, Math.PI, 0, false); Ush.lineTo(2.1, 4); Ush.lineTo(3.1, 4); Ush.lineTo(3.1, 1.5); Ush.absarc(1.55, 1.5, 1.55, 0, Math.PI, true); Ush.lineTo(0, 4);
    const Bs = new THREE.Shape(); Bs.moveTo(0, 0); Bs.lineTo(0, 4); Bs.lineTo(1.8, 4); Bs.absarc(1.8, 3, 1, Math.PI / 2, -Math.PI / 2 + .45, true); Bs.absarc(1.95, 1.12, 1.12, Math.PI / 2 - .35, -Math.PI / 2, true); Bs.lineTo(0, 0); for (const [b, h] of [[.8, .75], [2.45, .65]]) Bs.holes.push(poly([[.95, b], [1.85, b], [2.05, b + h / 2], [1.85, b + h], [.95, b + h]]));
    [N, Ush, Bs].forEach((q, i) => { const g = new THREE.ExtrudeGeometry(q, { depth: .7, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 14 }); B.geo('plaster', g, new THREE.Matrix4().makeTranslation(-37.4 + i * 4, ROOF + .55, 3.9), 0x35156b); }); B.box('steel', -37.6, ROOF + .4, 4, -26, ROOF + .55, 4.6, 0x333333);
  }
  // hanging floor boards on the CSE floor (G3) and the library floor (G5)
  for (const [f, k] of [[3, 'cse'], [5, 'libsign']]) for (const s of [-1, 1]) { signs.big(k, 21.75 * s, fy(f) + 2.95, -37.9, 3.1, .52, 0); signs.big(k, 21.75 * s, fy(f) + 2.95, -38, 3.1, .52, Math.PI); }
  for (let f = 0; f < FLOORS; f++) for (const s of [-1, 1]) signs.big('fl' + f, 23.36 * s, fy(f) + 2, -44.6, .8, .8, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  for (const s of [-1, 1]) for (const z of [.5, 1.5, 2.6]) for (const d of [16.6, 17.4]) { const y = BASE - .2 * Math.floor(z / .6); B.geo('plaster', new THREE.CylinderGeometry(.2, .14, .32, 12), new THREE.Matrix4().makeTranslation(d * s, y + .16, z), 0xa5512f); out.shrubs.push([d * s, y + .28, z, .5, .55]); }
  if (out.audi) signs.big('screen', out.audi.x + Math.sin(out.audi.ry) * .12, BASE + 2.4, out.audi.z + Math.cos(out.audi.ry) * .12, out.audi.w, 2, out.audi.ry);
  signs.big('stage', 0, BASE + 3.55, -45.6, 11, 1.2, 0);
}

// All sign pictures live in one atlas texture
export class Signs {
  constructor(B, logo) { this.B = B; this.logo = logo; this.n = 0; this.c = canvas(2048, 4096, () => { }); this.g = this.c.getContext('2d'); this.slots = {}; this.g.fillStyle = '#fff'; this.cache = {}; this.paintBig(); }
  uv(x, y, w, h) { return [x / 2048, 1 - (y + h) / 4096, (x + w) / 2048, 1 - y / 4096]; }
  paintBig() {
    const g = this.g, R = (k, x, y, w, h, fn) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); fn(w, h); g.restore(); this.slots[k] = this.uv(x, y, w, h); };
    const t = (s, x, y, f, c, a = 'center') => { g.font = f; g.fillStyle = c; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(s, x, y); };
    R('seal', 0, 0, 512, 512, () => { const L = this.logo, S = this.sealBox(L); g.imageSmoothingQuality = 'high'; g.drawImage(L, ...S, 4, 4, 504, 504); });
    R('name', 512, 0, 1024, 320, () => { const L = this.logo; g.imageSmoothingQuality = 'high'; g.drawImage(L, 10, 4, 1004, 1004 * L.height / L.width); });
    const both = (s, x, y, f, c1, c2, o = 3) => { t(s, x + o, y + o, f, c1); t(s, x, y, f, c2); };
    R('band', 0, 3920, 2048, 100, () => { g.letterSpacing = '6px'; both('NORTHERN UNIVERSITY BANGLADESH', 1024, 54, '900 98px Georgia', '#1a1038', '#4a35a8', 4); g.letterSpacing = '0px'; });
    R('tower', 1000, 2110, 300, 1500, (w, h) => { g.translate(0, h); g.rotate(-Math.PI / 2); g.letterSpacing = '58px'; t('Northern', 40, 105, '900 200px Arial', '#3b1d72', 'left'); g.letterSpacing = '4px'; t('University', 470, 240, '900 108px Arial', '#3b1d72', 'left'); g.letterSpacing = '0px'; });
    R('audi', 1310, 2110, 700, 80, () => t('NUB AUDITORIUM', 350, 44, '800 62px Segoe UI', '#26262a'));
    R('silent', 1310, 2200, 700, 220, (w, h) => { g.fillStyle = '#17233f'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9c81f'; g.fillRect(0, 0, 170, h); g.drawImage(this.logo, ...this.sealBox(this.logo), 20, 45, 130, 130); t('SILENT STUDY', 430, 75, '800 66px Segoe UI', '#fff'); t('AREA', 430, 152, '800 66px Segoe UI', '#fff'); });
    const plate = (k, y, a) => R(k, 1310, y, 720, 120, (w, h) => { g.fillStyle = '#26307c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); g.drawImage(this.logo, ...this.sealBox(this.logo), 18, 16, 88, 88); t(a[0], 410, a[1] ? 42 : 62, '800 ' + a[2] + 'px Segoe UI', '#fff'); if (a[1]) t(a[1], 410, 84, '700 28px Segoe UI', '#ffcf5c'); });
    plate('cse', 2430, ['DEPARTMENT OF CSE', 'G3  •  Computer Science & Engineering', 48]); plate('libsign', 2560, ['CENTRAL LIBRARY', 'G5  •  Please keep silence', 54]);
    R('clock', 1310, 2690, 256, 256, () => { g.fillStyle = '#2458a8'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.fill(); for (let i = 0; i < 12; i++) t(String(i || 12), 128 + Math.sin(i * Math.PI / 6) * 78, 130 - Math.cos(i * Math.PI / 6) * 78, '700 22px Arial', '#223'); g.strokeStyle = '#111'; g.lineCap = 'round'; for (const [a, l, w] of [[5.3, 44, 8], [1.05, 66, 5]]) { g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); } });
    const ink = (k, y, fn) => R(k, 1310, y, 730, 210, () => { g.fillStyle = '#f7f8f6'; g.fillRect(0, 0, 730, 210); fn(); });
    ink('wb0', 2960, () => { const f = 'italic 30px Segoe Print, cursive'; t('Lecture 7: Binary Search', 30, 34, f, '#1d3fae', 'left'); ['while (lo <= hi) {', '  mid = (lo + hi) / 2;', '  if (a[mid] == x) return mid;', '}   // O(log n)'].forEach((s, i) => t(s, 44, 78 + i * 34, '24px Segoe Print, cursive', '#222', 'left')); g.strokeStyle = '#b3202a'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.strokeRect(470 + i * 38, 80, 38, 38); t(String([2, 5, 8, 13, 21, 34][i]), 489 + i * 38, 100, '20px Segoe Print, cursive', '#222'); } g.beginPath(); g.moveTo(565, 165); g.lineTo(565, 126); g.stroke(); t('mid', 565, 182, '22px Segoe Print, cursive', '#b3202a'); });
    ink('wb1', 3180, () => { t('V = I R      P = V I', 30, 36, 'italic 34px Segoe Print, cursive', '#1d3fae', 'left'); g.strokeStyle = '#222'; g.lineWidth = 3; for (const x of [40, 290, 520]) { g.strokeRect(x, 90, 170, 85); g.fillStyle = '#f7f8f6'; g.fillRect(x + 50, 80, 64, 20); g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(x + 50 + i * 8, 90 + (i % 8 ? (i % 2 ? -9 : 9) : 0)); g.stroke(); t('R' + (x > 500 ? 3 : x > 200 ? 2 : 1), x + 82, 66, '22px Segoe Print, cursive', '#b3202a'); t('+ 12V -', x + 85, 192, '20px Segoe Print, cursive', '#222'); } });
    R('alpana', 1310, 3400, 500, 500, () => { g.translate(250, 250); const C = ['#fff', '#e2453a', '#f4b52c', '#2f9d62', '#2a6fc4']; for (let r = 5; r > 0; r--) for (let i = 0; i < 8 + r * 4; i++) { const a = i / (8 + r * 4) * 6.2832; g.save(); g.rotate(a); g.fillStyle = C[(r + i % 2) % 5]; g.beginPath(); g.ellipse(r * 44, 0, 25, 11, 0, 0, 7); g.fill(); g.restore(); } for (let i = 0; i < 5; i++) { g.lineWidth = 7; g.strokeStyle = C[i]; g.beginPath(); g.arc(0, 0, 22 + i * 45, 0, 7); g.stroke(); } });
    R('menu', 0, 4022, 900, 74, (w, h) => { g.fillStyle = '#7a1f2b'; g.fillRect(0, 0, w, h); t('চা ১০ • সিঙ্গারা ২০ • সমুচা ১৫ • খিচুড়ি ৬০ • CAFETERIA', 450, 40, '700 34px Nirmala UI', '#ffe28a'); });
    R('sci', 560, 3112, 260, 790, (w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#0c8f86'); q.addColorStop(1, '#0a5a78'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.drawImage(this.logo, ...this.sealBox(this.logo), 65, 40, 130, 130); t('SCHOOL OF', 130, 225, '800 36px Segoe UI', '#fff'); t('SCIENCE &', 130, 275, '900 42px Segoe UI', '#fff'); t('ENGINEERING', 130, 322, '900 34px Segoe UI', '#fff'); ['CSE', 'EEE', 'Civil', 'Textile', 'Pharmacy'].forEach((s, i) => t(s, 130, 420 + i * 52, '700 32px Segoe UI', '#d8fff8')); });
    for (let f = 0; f < 6; f++) R('fl' + f, 1840, 3400 + f * 84, 80, 80, () => { g.fillStyle = '#4b2a78'; g.fillRect(0, 0, 80, 80); t(f ? 'G' + f : 'G', 40, 43, '900 44px Segoe UI', '#fff'); });
    R('screen', 512, 400, 1024, 154, (w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#1b2f8f'); q.addColorStop(1, '#0d9a6a'); g.fillStyle = q; g.fillRect(0, 0, w, h); t('Welcome to Northern University Bangladesh', 512, 58, '800 44px Segoe UI', '#fff'); t('নর্দান ইউনিভার্সিটি বাংলাদেশ', 512, 112, '700 38px Nirmala UI', '#ffe9a8'); });
    R('stage', 0, 560, 1024, 140, (w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#d8432e'); q.addColorStop(1, '#f0a32a'); g.fillStyle = q; g.fillRect(0, 0, w, h); t('নবীন বরণ ২০২৭  •  FRESHERS’ RECEPTION', 512, 72, '800 46px Nirmala UI', '#fff'); });
    R('gate', 1024, 560, 1024, 140, (w, h) => { g.fillStyle = '#f6f6f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b1d72'; g.fillRect(0, 128, w, 12); g.drawImage(this.logo, ...this.sealBox(this.logo), 14, 10, 108, 108); t('NORTHERN UNIVERSITY BANGLADESH', 575, 42, '900 42px Georgia', '#2b1a6e'); t('নর্দান ইউনিভার্সিটি বাংলাদেশ • PERMANENT CAMPUS', 575, 96, '700 31px Nirmala UI', '#a3182c'); });
    R('tong', 1536, 0, 512, 128, (w, h) => { g.fillStyle = '#c62828'; g.fillRect(0, 0, w, h); t('মামা টি স্টল', 256, 68, '800 66px Nirmala UI', '#ffeb8a'); });
    R('bazar', 1536, 128, 512, 128, (w, h) => { g.fillStyle = '#0f6fc0'; g.fillRect(0, 0, w, h); t('POISA BAZAR', 256, 48, '900 62px Arial', '#fff'); t('পয়সা বাজার', 256, 100, '700 38px Nirmala UI', '#ffe28a'); });
    R('notice', 1536, 256, 512, 300, (w, h) => { g.fillStyle = '#8a5a34'; g.fillRect(0, 0, w, h); g.fillStyle = '#c99f66'; g.fillRect(12, 12, w - 24, h - 24); [['#fff', 30, 30, 130, 170], ['#fff7c9', 180, 40, 140, 110], ['#dff0ff', 340, 28, 140, 190], ['#ffe1dc', 185, 165, 130, 110], ['#fff', 40, 215, 110, 62]].forEach(([c, x, y, a, b]) => { g.fillStyle = c; g.fillRect(x, y, a, b); g.fillStyle = '#20307f'; g.fillRect(x + 10, y + 10, a - 20, 14); g.fillStyle = '#9aa'; for (let q = 34; q < b - 10; q += 13) g.fillRect(x + 10, y + q, (a - 20) * rr(.5, 1), 4); }); });
    R('law', 0, 2110, 520, 1800, (w, h) => { g.fillStyle = '#d9d2c4'; g.fillRect(0, 0, w, h); const L = this.logo; g.drawImage(L, ...this.sealBox(L), 110, 90, 300, 300); t('SCHOOL OF', 260, 520, '800 74px Segoe UI', '#20307f'); t('LAW', 260, 670, '900 200px Georgia', '#20307f'); t('LL.B (Hons)', 260, 880, '700 60px Segoe UI', '#333'); t('LL.M', 260, 960, '700 60px Segoe UI', '#333'); g.fillStyle = '#4b2a78'; g.beginPath(); g.moveTo(60, 1300); g.lineTo(460, 1120); g.lineTo(460, 1560); g.lineTo(60, 1740); g.fill(); });
    R('roll', 560, 2110, 425, 1000, (w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#1b2f8f'); q.addColorStop(1, '#0c1a55'); g.fillStyle = q; g.fillRect(0, 0, w, h); const L = this.logo; g.drawImage(L, ...this.sealBox(L), 122, 60, 180, 180); t('ADMISSION', 212, 330, '900 66px Segoe UI', '#fff'); t('OPEN', 212, 410, '900 92px Segoe UI', '#ffcf5c'); t('SPRING 2027', 212, 490, '700 42px Segoe UI', '#fff'); ['CSE', 'EEE', 'Civil', 'Textile', 'BBA', 'Law', 'English', 'Bangla'].forEach((x, i) => { g.fillStyle = '#ffffff22'; g.fillRect(i % 2 ? 222 : 30, 570 + (i >> 1) * 82, 172, 66); t(x, i % 2 ? 308 : 116, 605 + (i >> 1) * 82, '700 34px Segoe UI', '#fff'); }); t('nub.ac.bd', 212, 945, '700 36px Segoe UI', '#ffcf5c'); });
    R('field', 0, 700, 1024, 100, (w, h) => { g.fillStyle = '#1b7a43'; g.fillRect(0, 0, w, h); t('NUB CENTRAL FIELD  •  নাব সেন্ট্রাল ফিল্ড', 512, 52, '800 50px Nirmala UI', '#fff'); });
  }
  sealBox(L) { // find the round seal at the left of the logo picture
    if (this.sb) return this.sb; const c = canvas(L.width, L.height, x => x.drawImage(L, 0, 0)), d = c.getContext('2d').getImageData(0, 0, L.width, L.height).data, on = (x, y) => d[(y * L.width + x) * 4 + 3] > 40, col = x => { for (let y = 0; y < L.height; y++) if (on(x, y)) return 1; return 0; };
    let a = 0; while (!col(a)) a++; let b = a; while (col(b)) b++; let y0 = L.height, y1 = 0; for (let y = 0; y < L.height; y++) for (let x = a; x < b; x += 3) if (on(x, y)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return this.sb = [a, y0, b - a, y1 - y0 + 1];
  }
  big(k, x, y, z, w, h, ry) { this.B.quad('sign', x, y, z, w, h, ry, this.slots[k]); }
  door(name, x, y, z, ry) { // white board with the room name and a purple number box, like the real ones
    if (!this.cache[name]) {
      const i = this.n++, X = (i % 8) * 256, Y = 810 + Math.floor(i / 8) * 112, g = this.g, m = name.match(/^(.*?)\s*(\d{3})$/), txt = (m ? m[1] : name).toUpperCase(), num = m ? m[2] : ''; g.save(); g.beginPath(); g.rect(X, Y, 256, 110); g.clip();
      g.fillStyle = '#eceef0'; g.fillRect(X, Y, 256, 110); g.strokeStyle = '#8d8f92'; g.lineWidth = 6; g.strokeRect(X, Y, 256, 110); g.textAlign = 'center'; g.textBaseline = 'middle'; let z = 34; do g.font = '800 ' + z-- + 'px Segoe UI'; while (g.measureText(txt).width > 236); g.fillStyle = '#2a2438';
      if (num) { g.fillText(txt, X + 128, Y + 28); g.fillStyle = '#4b2a78'; g.fillRect(X + 80, Y + 48, 96, 52); g.fillStyle = '#fff'; g.font = '800 42px Segoe UI'; g.fillText(num, X + 128, Y + 76); } else { g.fillText(txt, X + 128, Y + 48); g.fillStyle = '#4b2a78'; g.fillRect(X + 60, Y + 76, 136, 8); } g.restore(); this.cache[name] = this.uv(X, Y, 256, 110);
    }
    this.B.quad('sign', x, y, z, 1.5, .645, ry, this.cache[name]);
  }
  board(f, x, y, z, ry) { this.B.quad('sign', x, y, z, 1.6, .95, ry, this.slots.notice); }
}
