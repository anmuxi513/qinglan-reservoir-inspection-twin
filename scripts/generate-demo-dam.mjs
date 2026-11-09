import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';

// 以仓库根目录执行：node scripts/generate-demo-dam.mjs
const ROOT = process.cwd();
const loadModule = (rel) => import(pathToFileURL(path.join(ROOT, 'web/node_modules', rel)).href);
const THREE = await loadModule('three/build/three.module.js');
const { GLTFExporter } = await loadModule('three/examples/jsm/exporters/GLTFExporter.js');
const { mergeGeometries } = await loadModule('three/examples/jsm/utils/BufferGeometryUtils.js');

globalThis.FileReader = class {
  constructor() { this.result = null; this.onloadend = null; }
  readAsArrayBuffer(blob) { blob.arrayBuffer().then((buf) => { this.result = buf; if (this.onloadend) this.onloadend(); }); }
};

const OUT = path.join(ROOT, 'web/public/tiles');
const scene = new THREE.Scene();
const col = (hex) => new THREE.Color(hex);
const std = (color, roughness = 1, metalness = 0, opts = {}) => new THREE.MeshStandardMaterial({ color: col(color), roughness, metalness, side: THREE.DoubleSide, emissive: col(color).multiplyScalar(.18), emissiveIntensity: 1, ...opts });
const mats = {
  grass: std('#4f6a3d', 1, 0),
  grassDry: std('#6f7448', 1, 0),
  earth: std('#66583f', 1, 0),
  rock: std('#77766b', 1, 0),
  concrete: std('#b9b7aa', .92, 0),
  concreteDark: std('#8d8c84', .95, 0),
  asphalt: std('#30353a', .88, 0),
  steel: std('#59636b', .55, .55),
  building: std('#d7d4c6', .9, 0),
  roof: std('#52717a', .65, .25),
  window: std('#356176', .35, .3, { transparent: true, opacity: .9 }),
};
Object.entries(mats).forEach(([name, mat]) => { mat.name = name; });
const add = (geo, mat, name) => {
  const m = new THREE.Mesh(geo, mat);
  m.name = name || 'mesh';
  scene.add(m);
  return m;
};
const box = (w, h, d, x, y, z, mat, name) => {
  const g = new THREE.BoxGeometry(w, h, d);
  const m = add(g, mat, name);
  m.position.set(x, y, z);
  return m;
};
const cyl = (rt, rb, h, seg, x, y, z, mat, name) => {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg);
  const m = add(g, mat, name);
  m.position.set(x, y, z);
  return m;
};
const quad = (a, b, c, d, mat, name) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
  g.computeVertexNormals();
  return add(g, mat, name);
};
const gridSurface = (x0, x1, z0, z1, nx, nz, yFn, colorFn, name) => {
  const pos = [], cs = [], idx = [];
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const x = x0 + (i / nx) * (x1 - x0);
      const z = z0 + (j / nz) * (z1 - z0);
      const y = yFn(x, z);
      pos.push(x, y, z);
      const c = new THREE.Color(colorFn(x, z, y));
      c.offsetHSL(0, 0, (Math.sin(x * .27 + z * .19) + Math.cos(z * .11 - x * .13)) * .055);
      cs.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide, emissive: new THREE.Color('#22261b'), emissiveIntensity: 1 });
  mat.name = name.includes('upstream') ? 'concrete' : name.includes('downstream') ? 'grass' : 'earth';
  return add(g, mat, name);
};

const colorGeo = (g, color, variance = 0.035) => {
  const ng = g.index ? g.toNonIndexed() : g;
  const p = ng.attributes.position;
  const base = col(color);
  const arr = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const t = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const c = base.clone().offsetHSL(0, 0, (t - .5) * variance);
    arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b;
  }
  ng.setAttribute('color', new THREE.Float32BufferAttribute(arr, 3));
  return ng;
};
const mergeColored = (items, name) => {
  const geos = items.map(({ g, c }) => colorGeo(g, c));
  const merged = mergeGeometries(geos, false);
  if (!merged) throw new Error('merge failed: ' + name);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0 });
  return add(merged, mat, name);
};

// ================= terrain =================
const W = 1500, D = 1400, SX = 90, SZ = 84;
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const bump = (x, z) =>
  Math.sin(x * .031 + z * .017) * 1.8 +
  Math.sin(x * .011 - z * .023) * 2.7 +
  Math.cos(x * .057 + z * .043) * 1.1;
const terrainH = (x, z) => {
  const ax = Math.abs(x);
  let h = -8;
  h += 58 * smooth(270, 680, ax);
  h += 38 * smooth(190, 640, z) * (0.35 + 0.65 * smooth(180, 600, ax));
  h += 52 * smooth(-150, -650, z) * (0.45 + 0.55 * smooth(180, 600, ax));
  h += bump(x, z);
  // 坝体及下游施工区保持低地形，避免穿出坝面
  if (ax < 330 && z > -165 && z < 145) h = Math.min(h, -4.5);
  return h;
};
const pos = [], colr = [], idx = [];
for (let iz = 0; iz <= SZ; iz++) {
  for (let ix = 0; ix <= SX; ix++) {
    const x = -W / 2 + (ix / SX) * W;
    const z = -D / 2 + (iz / SZ) * D;
    const y = terrainH(x, z);
    pos.push(x, y, z);
    const steep = Math.abs(terrainH(x + 8, z) - terrainH(x - 8, z)) + Math.abs(terrainH(x, z + 8) - terrainH(x, z - 8));
    let c;
    if (y < 2 && z < 40) c = col('#77775e');
    else if (y > 78 || steep > 18) c = col('#89816d');
    else if (y > 35) c = col('#71825a');
    else c = col('#5d7a48');
    c.offsetHSL(0, 0, (bump(x * 2, z * 2) / 18));
    colr.push(c.r, c.g, c.b);
  }
}
for (let iz = 0; iz < SZ; iz++) {
  for (let ix = 0; ix < SX; ix++) {
    const a = iz * (SX + 1) + ix, b = a + 1, c = a + SX + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
}
const groundGeo = new THREE.BufferGeometry();
groundGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
groundGeo.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
groundGeo.setIndex(idx);
groundGeo.computeVertexNormals();
add(groundGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, name: 'terrain' }), 'terrain');

// ================= dam body =================
const DAMX = 260, crestY = 46.8;
// 上游混凝土/护坡面
gridSurface(-DAMX, DAMX, -144, -4, 42, 10, (x, z) => (z + 144) / 140 * crestY, (x, z, y) => y < 7 ? '#5d5d55' : y < 16 ? '#88877c' : '#b5b2a6', 'upstream-face');
// 上游护坡压顶
gridSurface(-DAMX, DAMX, -4, -2.8, 24, 1, () => crestY + .35, () => '#b9b6a9', 'upstream-parapet');
// 下游上部草坡
gridSurface(-DAMX, DAMX, 4, 71, 42, 9, (x, z) => crestY - (z - 4) / 67 * (crestY - 20), (x, z, y) => y > 35 ? '#617a4b' : y > 25 ? '#557545' : '#5d7647', 'downstream-upper');
// 马道
box(DAMX * 2, .55, 3.2, 0, 20.2, 72.5, mats.concreteDark, 'berm');
// 下游下部草坡
gridSurface(-DAMX, DAMX, 74, 124, 42, 8, (x, z) => 20 - (z - 74) / 50 * 21, (x, z, y) => y > 12 ? '#5b7546' : '#657a4a', 'downstream-lower');
// 坝端
quad([-DAMX, -1, -144], [-DAMX, crestY, -4], [-DAMX, 20, 71], [-DAMX, -1, 124], mats.earth, 'dam-end-west');
quad([DAMX, -1, -144], [DAMX, crestY, -4], [DAMX, 20, 71], [DAMX, -1, 124], mats.earth, 'dam-end-east');
// 坝顶路面
box(DAMX * 2 + 8, .7, 8.2, 0, crestY + .35, 0, mats.asphalt, 'crest-road');
// 道路边线
box(DAMX * 2, .06, .18, 0, crestY + .73, -3.75, mats.concrete, 'road-edge-n');
box(DAMX * 2, .06, .18, 0, crestY + .73, 3.75, mats.concrete, 'road-edge-s');
for (let x = -DAMX + 7; x < DAMX; x += 16) box(7, .05, .16, x, crestY + .74, 0, mats.concrete, 'road-dash');

// 坝顶护栏（上游侧）
const railParts = [];
for (let x = -DAMX; x <= DAMX; x += 12) {
  railParts.push({ g: new THREE.BoxGeometry(.22, 1.55, .22), c: '#4d5b5d' });
}
railParts.push({ g: new THREE.BoxGeometry(DAMX * 2, .12, .12), c: '#4d5b5d' });
railParts.push({ g: new THREE.BoxGeometry(DAMX * 2, .1, .1), c: '#4d5b5d' });
const railMerge = [];
railParts.forEach((p) => {
  const g = p.g.toNonIndexed();
  railMerge.push({ g, c: p.c });
});
// 因位置不同，直接逐段建，避免合并位置错误
railParts.slice(0, -2).forEach((p, i) => {
  const m = add(p.g, mats.steel, 'rail-post'); m.position.set(-DAMX + i * 12, crestY + 1.5, -3.9);
});
box(DAMX * 2, .12, .12, 0, crestY + 2.15, -3.9, mats.steel, 'rail-top');
box(DAMX * 2, .1, .1, 0, crestY + 1.6, -3.9, mats.steel, 'rail-mid');

// 上游坝面抛石
const rockItems = [];
for (let i = 0; i < 90; i++) {
  const x = -DAMX + 8 + ((i * 73) % (DAMX * 2 - 16));
  const z = -137 + ((i * 37) % 124);
  const y = (z + 144) / 140 * crestY;
  const g = new THREE.DodecahedronGeometry(1.4 + (i % 5) * .35, 0);
  g.scale(1, .65, 1);
  g.translate(x, y + .2, z);
  rockItems.push({ g, c: i % 3 === 0 ? '#777469' : '#5f625c' });
}
mergeColored(rockItems, 'riprap');

// 下游草坡上的排水沟/踏步（简洁）
for (let x = -180; x <= 180; x += 180) {
  box(2.2, .25, 44, x, 10, 96, mats.concreteDark, 'drain');
}

// ================= spillway =================
const SX0 = 315, SX1 = 375, SZ0 = -31, SZ1 = 122;
box(SX1 - SX0, 1.2, 12, 345, 36.5, -25, mats.concrete, 'spillway-weir');
box(4, 10, 14, SX0 + 2, 41.5, -25, mats.concrete, 'spillway-pier-w');
box(4, 10, 14, 345, 41.5, -25, mats.concrete, 'spillway-pier-c');
box(4, 10, 14, SX1 - 2, 41.5, -25, mats.concrete, 'spillway-pier-e');
// 闸门
for (const gx of [SX0 + 4, 345, SX1 - 4]) {
  box(24, 8.5, .35, gx + 12, 41, -32, mats.steel, 'radial-gate');
}
// 启闭机房
box(SX1 - SX0 + 4, 1.2, 13, 345, 56.4, -31, mats.roof, 'spillway-roof');
box(SX1 - SX0 - 6, 9.5, 10, 345, 51.4, -31, mats.building, 'spillway-house');
box(8, 3, 8, 345, 47.2, -38, mats.building, 'spillway-control');
// 泄槽底板/侧墙
quad([SX0, 45.2, -19], [SX1, 45.2, -19], [SX1, 20.8, 95], [SX0, 20.8, 95], mats.concreteDark, 'spillway-chute-floor');
box(3, 10, 114, SX0, 32, 38, mats.concrete, 'spillway-wall-w');
box(3, 10, 114, SX1, 32, 38, mats.concrete, 'spillway-wall-e');
// 消力池
box(SX1 - SX0 + 8, 1.4, 30, 345, 19.2, 108, mats.concreteDark, 'stilling-basin');
box(5, 3, 30, SX0 - 2, 21, 108, mats.concrete, 'basin-wall-w');
box(5, 3, 30, SX1 + 2, 21, 108, mats.concrete, 'basin-wall-e');
// 泄槽栏杆
for (let z = -18; z <= 94; z += 14) {
  const y = 46.6 - (z + 19) / 114 * 25;
  box(.2, 1.4, .2, SX0 - 1, y, z, mats.steel, 'spillrail');
  box(.2, 1.4, .2, SX1 + 1, y, z, mats.steel, 'spillrail');
}
box(.1, .1, 112, SX0 - 1, 47.4, 38, mats.steel, 'spillrail-top-w');
box(.1, .1, 112, SX1 + 1, 47.4, 38, mats.steel, 'spillrail-top-e');

// ================= intake tower =================
const TX = 180, TZ = -174;
cyl(8, 9.5, 58, 14, TX, 25, TZ, mats.concrete, 'intake-tower');
cyl(9.5, 9.5, 1.4, 14, TX, 54.7, TZ, mats.concreteDark, 'intake-cap');
box(18, 2.2, 10, TX, 57, TZ, mats.building, 'intake-top');
// 拦污栅
for (let i = -4; i <= 4; i++) box(.3, 8, .3, TX + i * 1.4, 34, TZ - 8.4, mats.steel, 'trash-rack');
// 工作桥
box(8, 1.2, 170, TX, 47.5, -86, mats.concrete, 'intake-bridge');
for (let z = -166; z < -5; z += 16) box(.4, 2.2, .4, TX - 4, 48.7, z, mats.steel, 'bridge-post');
for (let z = -166; z < -5; z += 16) box(.4, 2.2, .4, TX + 4, 48.7, z, mats.steel, 'bridge-post');
box(.15, .15, 165, TX - 4, 49.8, -86, mats.steel, 'bridge-rail');
box(.15, .15, 165, TX + 4, 49.8, -86, mats.steel, 'bridge-rail');

// ================= powerhouse =================
const PX = -120, PZ = 205;
const py = Math.max(-2, terrainH(PX, PZ));
box(44, 12, 22, PX, py + 6, PZ, mats.building, 'powerhouse');
box(48, 2, 26, PX, py + 13, PZ, mats.roof, 'powerhouse-roof');
for (let i = 0; i < 4; i++) box(3.5, 3.2, .25, PX - 15 + i * 9.5, py + 7, PZ + 11.4, mats.window, 'powerhouse-window');
box(10, 7, .4, PX + 10, py + 4, PZ + 11.5, mats.steel, 'powerhouse-door');
box(14, 3, 24, PX, py + 1, PZ - 20, mats.concreteDark, 'tailrace');

// ================= vegetation & rocks =================
const treeParts = [];
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
for (let i = 0; i < 130; i++) {
  const x = -700 + rnd(i * 2 + 1) * 1400;
  const z = -620 + rnd(i * 2 + 2) * 1240;
  if (Math.abs(x) < 330 && z > -170 && z < 150) continue;
  const y = terrainH(x, z);
  if (y < 2 || y > 105) continue;
  const s = .7 + rnd(i + 10) * .9;
  const trunk = new THREE.CylinderGeometry(.18 * s, .3 * s, 2.6 * s, 5);
  trunk.translate(x, y + 1.3 * s, z);
  treeParts.push({ g: trunk, c: '#5a4630' });
  const crown = new THREE.ConeGeometry(1.7 * s, 5.2 * s, 7);
  crown.translate(x, y + 4.2 * s, z);
  treeParts.push({ g: crown, c: i % 3 === 0 ? '#35573e' : '#456944' });
}
// 下游坡面灌木与草丛，让近景不只是一整块平面
for (let i = 0; i < 260; i++) {
  const x = -245 + ((i * 97) % 490);
  const z = 7 + ((i * 31) % 115);
  if (z > 68 && z < 76) continue;
  const y = z <= 71 ? crestY - (z - 4) / 67 * (crestY - 20) : 20 - (z - 74) / 50 * 20;
  const s = .9 + (i % 5) * .16;
  if (i % 3 === 0) {
    const crown = new THREE.ConeGeometry(1.5 * s, 3.4 * s, 6);
    crown.translate(x, y + 1.5 * s, z);
    treeParts.push({ g: crown, c: i % 2 ? '#3c603d' : '#547747' });
  } else {
    const tuft = new THREE.ConeGeometry(.38 * s, 1.1 * s, 5);
    tuft.translate(x, y + .5 * s, z);
    treeParts.push({ g: tuft, c: i % 3 === 0 ? '#83945c' : '#5f8047' });
  }
}
// 两侧岸边成组乔木，增加近景层次
for (let i = 0; i < 90; i++) {
  const side = i % 2 ? 1 : -1;
  const x = side * (335 + rnd(i + 40) * 220);
  const z = -150 + rnd(i + 80) * 360;
  const y = terrainH(x, z);
  if (y < 2 || y > 100) continue;
  const s = 1.0 + rnd(i + 12) * .9;
  const trunk = new THREE.CylinderGeometry(.25 * s, .42 * s, 4.5 * s, 5);
  trunk.translate(x, y + 2.2 * s, z);
  treeParts.push({ g: trunk, c: '#5b452e' });
  const crown = new THREE.ConeGeometry(2.2 * s, 7.2 * s, 7);
  crown.translate(x, y + 6.4 * s, z);
  treeParts.push({ g: crown, c: i % 2 ? '#365b3f' : '#456b47' });
}
mergeColored(treeParts, 'trees');

// ================= procedural textures + GLB inject =================
const TEX_DIR = path.join(OUT, 'textures');
fs.mkdirSync(TEX_DIR, { recursive: true });

let crcTable = null;
function crc32(buf) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}
function encodePng(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 6 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}
function hash2(x, y, seed) {
  const v = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return v - Math.floor(v);
}
function makeTexture(kind) {
  const W = 256, H = 256, d = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = hash2(x, y, kind.length + 7);
    const n2 = hash2(Math.floor(x / 3), Math.floor(y / 7), 3);
    let r, g, b;
    if (kind === 'grass') {
      r = 68 + n * 34 + n2 * 12; g = 96 + n * 44 + n2 * 18; b = 54 + n * 20;
      if (n2 > .84) { r += 22; g += 18; b += 2; }
    } else if (kind === 'concrete') {
      r = 164 + n * 36; g = 162 + n * 34; b = 151 + n * 28;
      if ((x + y) % 71 < 2) { r -= 28; g -= 28; b -= 24; }
    } else if (kind === 'asphalt') {
      r = 43 + n * 25; g = 46 + n * 25; b = 48 + n * 24;
      if (n > .86) { r += 25; g += 25; b += 24; }
    } else if (kind === 'earth') {
      r = 100 + n * 38; g = 82 + n * 32; b = 56 + n * 24;
    } else {
      r = 112 + n * 42; g = 111 + n * 40; b = 100 + n * 36;
    }
    const i = (y * W + x) * 4;
    d[i] = Math.max(0, Math.min(255, r)); d[i + 1] = Math.max(0, Math.min(255, g)); d[i + 2] = Math.max(0, Math.min(255, b)); d[i + 3] = 255;
  }
  return encodePng(W, H, d);
}
const texKinds = ['grass', 'earth', 'concrete', 'asphalt', 'rock'];
const texFiles = texKinds.map((k) => {
  const file = k + '.png';
  fs.writeFileSync(path.join(TEX_DIR, file), makeTexture(k));
  return file;
});

function addTexturesToGlb(input) {
  const glb = Buffer.from(input);
  const jsonLen = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + jsonLen).toString('utf8'));
  const binStart = 20 + jsonLen;
  const binLen = glb.readUInt32LE(binStart);
  const binData = Buffer.from(glb.subarray(binStart + 8, binStart + 8 + binLen));
  let bin = Buffer.from(binData);
  const align4 = () => { while (bin.length % 4) bin = Buffer.concat([bin, Buffer.from([0])]); };
  align4();

  json.images = texFiles.map((f) => ({ uri: 'textures/' + f }));
  json.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }];
  json.textures = texFiles.map((_, i) => ({ sampler: 0, source: i }));
  json.bufferViews = json.bufferViews || [];
  json.accessors = json.accessors || [];

  // 为所有 primitive 生成平面 UV（按米重复纹理）
  for (const mesh of json.meshes || []) {
    for (const prim of mesh.primitives || []) {
      const posIndex = prim.attributes && prim.attributes.POSITION;
      if (posIndex == null) continue;
      const acc = json.accessors[posIndex];
      const bv = json.bufferViews[acc.bufferView];
      if (!acc || !bv) continue;
      const stride = bv.byteStride || 12;
      const offset = (bv.byteOffset || 0) + (acc.byteOffset || 0);
      const count = acc.count;
      const uv = Buffer.alloc(count * 8);
      for (let i = 0; i < count; i++) {
        const base = offset + i * stride;
        const x = binData.readFloatLE(base);
        const z = binData.readFloatLE(base + 8);
        uv.writeFloatLE(x / 14, i * 8);
        uv.writeFloatLE(z / 14, i * 8 + 4);
      }
      align4();
      const newViewIndex = json.bufferViews.length;
      json.bufferViews.push({ buffer: 0, byteOffset: bin.length, byteLength: uv.length, target: 34962 });
      bin = Buffer.concat([bin, uv]);
      align4();
      const newAccIndex = json.accessors.length;
      json.accessors.push({ bufferView: newViewIndex, componentType: 5126, count, type: 'VEC2' });
      prim.attributes.TEXCOORD_0 = newAccIndex;
    }
  }
  const texMap = { grass: 0, terrain: 0, earth: 1, concrete: 2, asphalt: 3, rock: 4 };
  for (const mat of json.materials || []) {
    const ti = texMap[mat.name];
    if (ti == null) continue;
    mat.pbrMetallicRoughness = mat.pbrMetallicRoughness || {};
    mat.pbrMetallicRoughness.baseColorTexture = { index: ti, texCoord: 0 };
  }
  if (json.buffers && json.buffers[0]) json.buffers[0].byteLength = bin.length;
  let jbuf = Buffer.from(JSON.stringify(json), 'utf8');
  while (jbuf.length % 4) jbuf = Buffer.concat([jbuf, Buffer.from(' ')]);
  while (bin.length % 4) bin = Buffer.concat([bin, Buffer.from([0])]);
  const total = 12 + 8 + jbuf.length + 8 + bin.length;
  const out = Buffer.alloc(total);
  out.writeUInt32LE(0x46546c67, 0); out.writeUInt32LE(2, 4); out.writeUInt32LE(total, 8);
  out.writeUInt32LE(jbuf.length, 12); out.writeUInt32LE(0x4e4f534a, 16); jbuf.copy(out, 20);
  const bo = 20 + jbuf.length;
  out.writeUInt32LE(bin.length, bo); out.writeUInt32LE(0x004e4942, bo + 4); bin.copy(out, bo + 8);
  return out;
}

// ================= export =================
// 备份旧演示资源
const stamp = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
const backupDir = path.join(os.tmpdir(), 'qinglan-dam-backups', stamp);
fs.mkdirSync(backupDir, { recursive: true });
for (const f of ['dam.glb', 'tileset.json']) {
  const src = path.join(OUT, f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(backupDir, f));
}

const glb = await new GLTFExporter().parseAsync(scene, { binary: true, onlyVisible: true });
if (!(glb instanceof ArrayBuffer)) throw new Error('GLB export did not return ArrayBuffer');
const texturedGlb = addTexturesToGlb(glb);
fs.writeFileSync(path.join(OUT, 'dam.glb'), texturedGlb);

const bbox = new THREE.Box3().setFromObject(scene);
const center = bbox.getCenter(new THREE.Vector3());
const size = bbox.getSize(new THREE.Vector3());
const tileset = {
  asset: { version: '1.1', generator: 'qinglan-demo-dam-generator' },
  geometricError: 150,
  root: {
    boundingVolume: {
      box: [
        center.x, center.y, center.z,
        size.x / 2, 0, 0,
        0, size.y / 2, 0,
        0, 0, size.z / 2,
      ],
    },
    geometricError: 0,
    refine: 'ADD',
    content: { uri: 'dam.glb' },
    extras: {
      name: '青岚水库主坝演示模型',
      crs: 'CGCS2000',
      heightDatum: '1985',
      damHeight: 46.8,
      damLength: 520,
      modelType: 'procedural-demo',
      productionPipeline: 'DJI drone oblique photography -> DJI Terra 3D reconstruction -> 3D Tiles',
      generatedAt: new Date().toISOString(),
    },
  },
};
fs.writeFileSync(path.join(OUT, 'tileset.json'), JSON.stringify(tileset, null, 2), 'utf8');

const manifest = {
  demo: {
    tileset: '/tiles/tileset.json',
    source: 'procedural-demo',
    generatedAt: new Date().toISOString(),
    backupDir: path.basename(backupDir),
    status: 'demo',
  },
  production: {
    tileset: '/tiles/production/tileset.json',
    source: 'DJI Terra 3D Tiles',
    status: 'pending',
  },
};
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log(JSON.stringify({ glbBytes: texturedGlb.length, bounds: { center: center.toArray(), size: size.toArray() }, backup: backupDir }, null, 2));
