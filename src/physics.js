// Simple collision world: axis-aligned boxes + ramps (stairs), stored in a grid for speed.
const CELL = 4, key = (i, k) => (i + 512) * 1024 + (k + 512);
export class Physics {
  constructor() { this.grid = new Map(); }
  add(b) {
    b.on = b.on ?? true;
    for (let i = Math.floor(b.x0 / CELL); i <= Math.floor(b.x1 / CELL); i++)
      for (let k = Math.floor(b.z0 / CELL); k <= Math.floor(b.z1 / CELL); k++) {
        const q = key(i, k); let a = this.grid.get(q); if (!a) this.grid.set(q, a = []); a.push(b);
      }
    return b;
  }
  box(xa, ya, za, xb, yb, zb, extra) {
    return this.add({ x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: Math.min(ya, yb), y1: Math.max(ya, yb), z0: Math.min(za, zb), z1: Math.max(za, zb), ...extra });
  }
  // Ramp: height goes from ha (at a) to hb (at b) along 'x' or 'z'
  ramp(axis, a, b, c0, c1, ha, hb) {
    if (a > b) { [a, b] = [b, a]; [ha, hb] = [hb, ha]; }
    const lo = Math.min(c0, c1), hi = Math.max(c0, c1);
    return this.add(axis === 'x' ? { ramp: 'x', x0: a, x1: b, z0: lo, z1: hi, ha, hb } : { ramp: 'z', z0: a, z1: b, x0: lo, x1: hi, ha, hb });
  }
  at(x, z) { return this.grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || []; }
  // Highest thing we can stand on at (x,z), not above y + step
  support(x, z, y, step = 0.5) {
    let best = 0; const m = 0.12;
    for (const b of this.at(x, z)) {
      if (!b.on || b.car || x < b.x0 - m || x > b.x1 + m || z < b.z0 - m || z > b.z1 + m) continue;
      let top = b.y1;
      if (b.ramp) { const t = b.ramp === 'x' ? (x - b.x0) / (b.x1 - b.x0) : (z - b.z0) / (b.z1 - b.z0); top = b.ha + (b.hb - b.ha) * Math.max(0, Math.min(1, t)); }
      if (top <= y + step && top > best) best = top;
    }
    return best;
  }
  // Push a standing circle out of walls. Returns true if something was hit.
  collide(p, r, h = 1.7, step = 0.5, car = false) {
    let hit = false;
    for (let it = 0; it < 2; it++) {
      const seen = new Set();
      for (let i = Math.floor((p.x - r) / CELL); i <= Math.floor((p.x + r) / CELL); i++)
        for (let k = Math.floor((p.z - r) / CELL); k <= Math.floor((p.z + r) / CELL); k++)
          for (const b of this.grid.get(key(i, k)) || []) {
            if (b.ramp || !b.on || (b.car && !car) || seen.has(b)) continue; seen.add(b);
            if (b.y1 <= p.y + step || b.y0 >= p.y + h) continue;
            const cx = Math.max(b.x0, Math.min(p.x, b.x1)), cz = Math.max(b.z0, Math.min(p.z, b.z1));
            const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
            if (d2 >= r * r) continue;
            hit = true;
            if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x += dx / d * (r - d); p.z += dz / d * (r - d); }
            else {
              const l = p.x - b.x0, R = b.x1 - p.x, n = p.z - b.z0, f = b.z1 - p.z, m = Math.min(l, R, n, f);
              if (m === l) p.x = b.x0 - r; else if (m === R) p.x = b.x1 + r; else if (m === n) p.z = b.z0 - r; else p.z = b.z1 + r;
            }
          }
    }
    return hit;
  }
  // March a ray, return free distance (used to keep the camera out of walls)
  blocked(o, d, t) {
    const pad = 0.12, x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
    if (y < 0.15) return true;
    for (const b of this.at(x, z))
      if (!b.ramp && b.on && !b.car && !b.see && x > b.x0 - pad && x < b.x1 + pad && y > b.y0 - pad && y < b.y1 + pad && z > b.z0 - pad && z < b.z1 + pad) return true;
    return false;
  }
  ray(o, d, max) {
    for (let t = 0.1; t < max; t += 0.12) if (this.blocked(o, d, t)) { // found a wall: halve the step to get the exact distance, so the camera does not shake
      let a = Math.max(0, t - 0.12), b = t; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (this.blocked(o, d, m)) b = m; else a = m; }
      return Math.max(0.05, a - 0.03);
    }
    return max;
  }
}
