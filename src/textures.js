// Every texture is painted in code, so the game needs no image files.
import * as THREE from 'three';
let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const rr = (a, b) => a + rnd() * (b - a);
export const pick = a => a[Math.floor(rnd() * a.length)];
export function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
export function tex(c, size = 1, sizeV = size) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / size, 1 / sizeV); t.anisotropy = 8; return t;
}
function speckle(g, w, h, n, cols, a, s0 = 1, s1 = 3) { for (let i = 0; i < n; i++) { g.globalAlpha = a * rnd(); g.fillStyle = pick(cols); const s = rr(s0, s1); g.fillRect(rnd() * w, rnd() * h, s, s); } g.globalAlpha = 1; }
function blotch(g, w, h, n, cols, a, r0, r1) {
  for (let i = 0; i < n; i++) { const r = rr(r0, r1), x = rr(r, w - r), y = rr(r, h - r), q = g.createRadialGradient(x, y, 0, x, y, r); const c = pick(cols); q.addColorStop(0, c); q.addColorStop(1, (c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c) + '00'); g.globalAlpha = a * rnd(); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.globalAlpha = 1;
}
export const T = {
  brick: () => tex(canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#b8a596'; g.fillRect(0, 0, w, h); const bh = h / 16, bw = w / 8;
    for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) { g.fillStyle = `hsl(${rr(8, 17)},${rr(30, 42)}%,${rr(38, 50)}%)`; g.fillRect(c * bw + (r % 2) * bw / 2 + 2, r * bh + 2, bw - 4, bh - 4); }
    speckle(g, w, h, 9000, ['#000', '#fff'], .14);
  }), 1.9, 1.3),
  tile: () => tex(canvas(256, 256, (g, w) => { g.fillStyle = '#8f8d86'; g.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = rr(222, 244) | 0; g.fillStyle = `rgb(${v},${v - 2},${v - 9})`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } }), 2.4),
  paver: () => tex(canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#c9b7a3'; g.fillRect(0, 0, w, h); const s = 64;
    for (let i = -1; i < 9; i++) for (let j = -1; j < 9; j++) { const k = (i + j + 16) % 4; g.fillStyle = k === 0 ? `hsl(13,32%,${rr(48, 54)}%)` : k === 2 ? `hsl(30,24%,${rr(68, 74)}%)` : `hsl(24,22%,${rr(58, 64)}%)`; g.fillRect(i * s + 1, j * s + 1, s - 2, s - 2); }
    speckle(g, w, h, 7000, ['#000', '#fff'], .1);
  }), 4.8),
  floor: () => tex(canvas(256, 256, (g, w) => { g.fillStyle = '#b3aca0'; g.fillRect(0, 0, w, w); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = `hsl(38,18%,${rr(80, 85)}%)`; g.fillRect(i * 128 + 1, j * 128 + 1, 126, 126); } speckle(g, w, w, 1800, ['#8d8373', '#fff'], .22); }), 1.2),
  conc: () => tex(canvas(512, 512, (g, w, h) => { g.fillStyle = '#e9e6de'; g.fillRect(0, 0, w, h); blotch(g, w, h, 60, ['#c9c4b8', '#fff', '#d8d2c6'], .35, 30, 140); speckle(g, w, h, 9000, ['#777', '#fff'], .12); }), 5),
  grass: () => tex(canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#62803a'; g.fillRect(0, 0, w, h); blotch(g, w, h, 90, ['#3f6428', '#86994a', '#4f7a30', '#93925a'], .55, 20, 110);
    for (let i = 0; i < 16000; i++) { g.strokeStyle = `hsla(${rr(72, 105)},${rr(35, 55)}%,${rr(22, 48)}%,.5)`; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-3, 3), y - rr(3, 9)); g.stroke(); }
  }), 9),
  road: () => tex(canvas(512, 512, (g, w, h) => { g.fillStyle = '#8b8072'; g.fillRect(0, 0, w, h); blotch(g, w, h, 70, ['#6f675d', '#a89a83', '#b5a68d', '#5f5a53'], .5, 30, 130); speckle(g, w, h, 16000, ['#3a352f', '#cfc3ad', '#e8dfce'], .35, 1, 3.5); }), 11),
  wood: () => tex(canvas(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { g.strokeStyle = `rgba(90,55,25,${rr(.04, .2)})`; g.lineWidth = rr(1, 4); const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + rr(-6, 6), 170, y + rr(-6, 6), 256, y); g.stroke(); } }), 1.5),
  leaf: () => { const t = tex(canvas(256, 256, (g, w) => {
    for (let i = 0; i < 150; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 100; g.save(); g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.rotate(rnd() * 6.3); const l = rr(38, 78); g.fillStyle = `hsl(${rr(74, 104)},${rr(36, 52)}%,${l * .62}%)`; g.beginPath(); g.ellipse(0, 0, rr(9, 17), rr(4, 7), 0, 0, 7); g.fill(); g.restore(); }
  })); return t; },
  facade: () => { const e = canvas(512, 512, (g, w) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, w); });
    const c = canvas(512, 512, (g, w, h) => { g.fillStyle = '#e6ded0'; g.fillRect(0, 0, w, h); blotch(g, w, h, 40, ['#a89f8f', '#fff'], .35, 30, 120); const eg = e.getContext('2d');
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128, y = j * 128; g.fillStyle = '#b9ae9c'; g.fillRect(x, y + 118, 128, 10); if (i % 2) { g.fillStyle = '#5c5348'; g.fillRect(x + 12, y + 26, 104, 92); g.fillStyle = '#d9cdb9'; g.fillRect(x + 8, y + 84, 112, 30); g.strokeStyle = '#8b8172'; for (let q = 0; q < 12; q++) g.strokeRect(x + 12 + q * 9, y + 86, 1, 28); } else { g.fillStyle = '#f7f2e8'; g.fillRect(x + 26, y + 26, 76, 66); g.fillStyle = '#33434f'; g.fillRect(x + 31, y + 31, 31, 56); g.fillRect(x + 66, y + 31, 31, 56); if (rnd() < .6) { eg.fillStyle = pick(['#ffcf87', '#ffe3b0', '#bcd9ff']); eg.fillRect(x + 31, y + 31, 66, 56); } } } });
    return [tex(c, 12.8), tex(e, 12.8)]; },
};
// University seal, redrawn as vector art for the building sign
export function drawSeal(g, cx, cy, R) {
  g.save(); g.translate(cx, cy);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.lineWidth = R * .035; g.strokeStyle = '#2d2f86'; g.beginPath(); g.arc(0, 0, R * .97, 0, 7); g.stroke();
  g.lineWidth = R * .02; g.strokeStyle = '#4db6c9'; g.beginPath(); g.arc(0, 0, R * .64, 0, 7); g.stroke();
  const arc = (s, mid, step, col, flip) => { g.fillStyle = col; g.font = `900 ${R * .2}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...s].forEach((ch, i) => { const a = mid + (i - (s.length - 1) / 2) * step * (flip ? -1 : 1); g.save(); g.rotate(a); g.translate(0, flip ? R * .8 : -R * .8); g.fillText(ch, 0, 0); g.restore(); }); };
  arc('NORTHERN UNIVERSITY', 0, .175, '#2d2f86', false); arc('BANGLADESH', 0, .175, '#0d9a4f', true);
  g.fillStyle = '#b0202c'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * R * .78, R * .27, R * .07, 0, 7); g.fill(); }
  g.fillStyle = '#2d3a96'; const fl = (x, y, w, h) => { g.beginPath(); g.moveTo(x, y + h); g.bezierCurveTo(x - w * 1.5, y + h * .55, x + w * .1, y + h * .4, x + w * .5, y); g.bezierCurveTo(x + w * 1.1, y + h * .4, x + w * .9, y + h * .75, x, y + h); g.fill(); };
  fl(-R * .02, -R * .5, R * .2, R * .92); fl(-R * .14, -R * .14, R * .13, R * .5); fl(R * .13, -R * .22, R * .13, R * .55);
  g.restore();
}
