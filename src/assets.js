// Real scanned textures (Poly Haven, CC0), realistic people (Microsoft Rocketbox, MIT) and the NUB logo
import * as THREE from 'three';
import brickD from './assets/red_brick_03_d.jpg'; import brickN from './assets/red_brick_03_n.jpg'; import brickR from './assets/red_brick_03_r.jpg';
import concD from './assets/concrete_wall_006_d.jpg'; import concN from './assets/concrete_wall_006_n.jpg'; import concR from './assets/concrete_wall_006_r.jpg';
import roadD from './assets/asphalt_02_d.jpg'; import roadN from './assets/asphalt_02_n.jpg'; import roadR from './assets/asphalt_02_r.jpg';
import grassD from './assets/leafy_grass_d.jpg'; import grassN from './assets/leafy_grass_n.jpg'; import grassR from './assets/leafy_grass_r.jpg';
import woodD from './assets/wood_table_001_d.jpg'; import woodN from './assets/wood_table_001_n.jpg'; import woodR from './assets/wood_table_001_r.jpg';
import tileD from './assets/interior_tiles_d.jpg'; import tileN from './assets/interior_tiles_n.jpg'; import tileR from './assets/interior_tiles_r.jpg';
import barkD from './assets/bark_brown_02_d.jpg'; import barkN from './assets/bark_brown_02_n.jpg';
import stoneD from './assets/large_grey_tiles_d.jpg'; import sunset from './assets/sunset.jpg'; import logo from './assets/logo.png';
import m022b from './assets/m022_body.jpg'; import m022h from './assets/m022_head.jpg'; import m022n from './assets/m022_bodyn.jpg'; import m022hn from './assets/m022_headn.jpg';
import m024b from './assets/m024_body.jpg'; import m024h from './assets/m024_head.jpg'; import m024n from './assets/m024_bodyn.jpg'; import m024o from './assets/m024_opacity.webp';
import m204b from './assets/m204_body.jpg'; import m204h from './assets/m204_head.jpg'; import m204n from './assets/m204_bodyn.jpg';
import m014b from './assets/m014_body.jpg'; import m014h from './assets/m014_head.jpg'; import m014n from './assets/m014_bodyn.jpg'; import m014o from './assets/m014_opacity.webp';
import f202b from './assets/f202_body.jpg'; import f202h from './assets/f202_head.jpg'; import f202n from './assets/f202_bodyn.jpg'; import f202o from './assets/f202_opacity.webp';
import f018b from './assets/f018_body.jpg'; import f018h from './assets/f018_head.jpg'; import f018n from './assets/f018_bodyn.jpg'; import f018o from './assets/f018_opacity.webp';
import f005b from './assets/f005_body.jpg'; import f005h from './assets/f005_head.jpg'; import f005n from './assets/f005_bodyn.jpg'; import f005o from './assets/f005_opacity.webp';
import m171b from './assets/m171_body.jpg'; import m171h from './assets/m171_head.jpg'; import m171n from './assets/m171_bodyn.jpg'; import m171e from './assets/m171_equipment.jpg';
export { default as PEOPLE } from './assets/people.json'; export { default as ANIMS } from './assets/anims.json';
export const SRC = { brickD, brickN, brickR, concD, concN, concR, roadD, roadN, roadR, grassD, grassN, grassR, woodD, woodN, woodR, tileD, tileN, tileR, barkD, barkN, stoneD, sunset, logo, m022b, m022h, m022n, m022hn, m024b, m024h, m024n, m024o, m204b, m204h, m204n, m014b, m014h, m014n, m014o, f202b, f202h, f202n, f202o, f018b, f018h, f018n, f018o, f005b, f005h, f005n, f005o, m171b, m171h, m171n, m171e };
export const IMG = {};
export async function loadImages(progress) { let n = 0; const K = Object.keys(SRC); await Promise.all(K.map(k => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = i; progress(++n / K.length); ok(); }; i.onerror = () => no(new Error('image ' + k)); i.src = SRC[k]; }))); }
const cache = {};
export function photo(k, size = 1, srgb = /[Dbheo]$/.test(k)) { const id = k + size; if (cache[id]) return cache[id]; const t = new THREE.Texture(IMG[k]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / size, 1 / size); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return cache[id] = t; }
