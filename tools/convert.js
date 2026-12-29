import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { TGALoader } from 'three/examples/jsm/loaders/TGALoader.js';
window.THREE = THREE; const P = '/assets/dl/', nil = new THREE.LoadingManager(); nil.addHandler(/\.tga$/i, { setPath() { return this; }, load: () => new THREE.Texture() });
window.fbx = u => new FBXLoader(nil).loadAsync(P + u);
window.info = async u => { const o = await fbx(u), r = []; o.traverse(m => { if (m.isMesh) r.push([m.name, m.isSkinnedMesh, m.geometry.attributes.position.count, m.geometry.groups.length, [].concat(m.material).map(x => x.name).join(), m.skeleton?.bones.length]); }); const b = []; o.traverse(x => x.isBone && b.push(x.name + '<' + x.parent.name)); return { r, b, scale: o.scale.toArray(), an: o.animations.map(a => [a.name, a.duration, a.tracks.length, a.tracks[0]?.times.length]), box: (() => { const q = new THREE.Box3().setFromObject(o); return [q.min.toArray(), q.max.toArray()]; })() }; };
window.TGA = u => new TGALoader().loadAsync(P + u); window.ready = 1;
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
const b64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const post = (n, b) => fetch('/save/' + n, { method: 'POST', body: b });
const FACE = /Masseter|Lip|Caninus|Eye|Mouth|Cheek|Jaw|Tongue|Nose|brow/i, short = n => n.replace('Bip01_', '');
window.people = async list => {
  const out = {}, rep = [];
  await Promise.all(list.map(async n => {
    const o = await fbx(`people/${n}__${n}.fbx`); let m; o.traverse(x => x.isSkinnedMesh && (m = x)); o.updateMatrixWorld(true);
    const old = m.skeleton.bones, inv = m.skeleton.boneInverses, all = []; o.traverse(x => x.isBone && !FACE.test(x.name) && all.push(x)); const keep = all, at = b => { while (!keep.includes(b)) b = b.parent; return keep.indexOf(b); };
    const map = old.map(at), rest = keep.map(b => [keep.indexOf(b.parent), ...b.position.toArray(), ...b.quaternion.toArray()].map(v => +v.toFixed(5)));
    const g0 = m.geometry.clone().applyMatrix4(m.matrixWorld), sk = g0.attributes.skinIndex, sw = g0.attributes.skinWeight, N = sk.count, si = new Uint16Array(N * 4), w = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { const q = {}; for (let k = 0; k < 4; k++) { const x = sw.array[i * 4 + k]; if (x > 0) { const b = map[sk.array[i * 4 + k]]; q[b] = (q[b] || 0) + x; } } const e = Object.entries(q).sort((a, b) => b[1] - a[1]), t = e.reduce((a, b) => a + b[1], 0) || 1; e.forEach(([b, x], k) => { si[i * 4 + k] = b; w[i * 4 + k] = x / t; }); }
    const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, g0.attributes[k]); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
    const mats = [].concat(m.material).map(x => x.name.split('_').pop()), parts = {}; for (const r of g0.groups.length ? g0.groups : [{ start: 0, count: N, materialIndex: 0 }]) (parts[mats[r.materialIndex]] ||= []).push([r.start, r.count]);
    const idx = [], groups = []; for (const [k, rs] of Object.entries(parts)) { const s = idx.length; for (const [a, c] of rs) for (let i = 0; i < c; i++) idx.push(a + i); groups.push([k, s, idx.length - s]); } g.setIndex(idx);
    const q = mergeVertices(g, 1e-3), V = q.attributes.position.count, P = q.attributes.position.array, pos = new Int16Array(V * 3), nor = new Int8Array(V * 3); for (let i = 0; i < V * 3; i++) { pos[i] = Math.round(P[i] * 100); nor[i] = Math.round(q.attributes.normal.array[i] * 127); }
    out[n] = { bones: keep.map(b => short(b.name)), rest, groups, inv: keep.map(b => b.matrixWorld.clone().invert().elements.map(v => +v.toFixed(5))), pos: b64(pos), nor: b64(nor), uv: b64(new Float32Array(q.attributes.uv.array)), si: b64(Uint8Array.from(q.attributes.skinIndex.array)), sw: b64(Uint8Array.from(q.attributes.skinWeight.array, v => Math.round(v * 255))), idx: b64(Uint16Array.from(q.index.array)) };
    rep.push([n, V, idx.length / 3, groups.map(x => x[0]).join(), keep.length, JSON.stringify(rest[0])]);
  })); await post('people.json', JSON.stringify(out)); return rep;
};
window.anims = async clips => {
  const out = {}, rep = [];
  await Promise.all(clips.map(async ([k, f, t0, len]) => {
    const o = await fbx(`anim/${f}.fbx`), a = o.animations[0], fps = 20; const T = {}; for (const t of a.tracks) T[t.name] = t.createInterpolant(); const dur = len || a.duration, n = Math.round(dur * fps), names = [...new Set(a.tracks.filter(t => t.name.endsWith('.quaternion')).map(t => t.name.slice(0, -11)))].filter(x => /^Bip01/.test(x) && !FACE.test(x) && !/Nub/i.test(x));
    const q = new Int16Array(names.length * n * 4), root = [], A = new THREE.Quaternion(), B = new THREE.Quaternion(), blend = len ? 10 : 0; const R = T['Bip01.position'];
    for (let i = 0; i < n; i++) { const t = t0 + i / fps, z = blend && i >= n - blend ? (i - n + blend + 1) / (blend + 1) : 0, tb = Math.max(0, t0 - (n - i) / fps); names.forEach((b, j) => { const I = T[b + '.quaternion']; A.fromArray(I.evaluate(t)); if (z) A.slerp(B.fromArray(I.evaluate(tb)), z); for (let c = 0; c < 4; c++) q[(i * names.length + j) * 4 + c] = Math.round(A.toArray()[c] * 32767); }); let p = Array.from(R.evaluate(t)); if (z) { const p2 = R.evaluate(tb); p = p.map((v, c) => v + (p2[c] - v) * z); } root.push(...p.map(v => +v.toFixed(2))); }
    out[k] = { fps, n, names: names.map(short), root, q: b64(q) }; rep.push([k, n, names.length, root.slice(0, 3), root.slice(-3), o.children.map(c => c.name + ':' + c.rotation.toArray().slice(0, 3).map(v => (+v).toFixed(2))).slice(0, 3)]);
  })); await post('anims.json', JSON.stringify(out)); return rep;
};
window.img = async (u, out, size, q = .82, type = 'image/jpeg') => { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; let s; if (/tga$/.test(u)) { const t = (await TGA(u)).image; s = document.createElement('canvas'); s.width = t.width; s.height = t.height; s.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(t.data.buffer, t.data.byteOffset, t.width * t.height * 4), t.width, t.height), 0, 0); c.height = size * t.height / t.width; } else { s = await createImageBitmap(await (await fetch(P + u)).blob()); c.height = size * s.height / s.width; } let w = s.width, y = s; while (w > size * 2) { const h = document.createElement('canvas'); h.width = w / 2; h.height = y.height / 2; h.getContext('2d').drawImage(y, 0, 0, h.width, h.height); y = h; w /= 2; } x.drawImage(y, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, type, q)); await post(out, b); return [out, b.size / 1024 | 0]; };
window.hdr = async () => { const t = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(P + 'tex/sunset.hdr'), { width: w, height: h, data: d } = t.image, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), I = g.createImageData(w, h); let mx = 0, at = 0, sum = 0; for (let i = 0; i < w * h; i++) { const l = d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]; sum += l; if (l > mx) { mx = l; at = i; } for (let k = 0; k < 3; k++) I.data[i * 4 + k] = Math.min(255, Math.sqrt(d[i * 4 + k] / 8) * 255 + Math.random() - .5); I.data[i * 4 + 3] = 255; } g.putImageData(I, 0, 0); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); await post('sunset.jpg', b); return { w, h, kb: b.size >> 10, sunU: at % w / w, sunV: (at / w | 0) / h, mx, avg: sum / w / h / 3 }; };
