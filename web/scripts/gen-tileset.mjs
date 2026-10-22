// 生成简化土石坝 3D Tiles：web/public/tiles/dam.glb + tileset.json（3D Tiles 1.1）
// 坐标：glTF Y-up；x=坝轴（东），y=高程（相对坝基 87.0m），z=下游方向
// 运行：cd web && node scripts/gen-tileset.mjs
import * as THREE from 'three';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(HERE, '../public/tiles');
fs.mkdirSync(OUT_DIR, { recursive: true });

const DAM_LEN = 520;
const CREST_Y = 46.8;
const CREST_W = 8;
const UP_SLOPE = 3.0;
const DOWN_SLOPE = 2.5;
const BERM_Y = 20;
const BERM_W = 3;
const SPILL_X = 345;
const BERM_Z0 = CREST_W / 2 + DOWN_SLOPE * (CREST_Y - BERM_Y);
const DOWN_Z0 = BERM_Z0 + BERM_W;
const TOE_UP_Z = -CREST_W / 2 - UP_SLOPE * CREST_Y;
const TOE_DOWN_Z = DOWN_Z0 + DOWN_SLOPE * BERM_Y;
const WATER_Y = 45.42;

const half = DAM_LEN / 2;
const ASPHALT = [0.34, 0.4, 0.46];
const RIPRAP = [0.55, 0.6, 0.64];
const GRASS = [0.36, 0.58, 0.38];
const CONCRETE = [0.78, 0.82, 0.86];

/** 收集器：把几何写成 glTF 原语所需的裸数组 */
function collector() {
  return { parts: [] };
}
function pushPart(col, name, geo, color, opts) {
  const o = opts || {};
  const pos = geo.attributes.position;
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const nor = geo.attributes.normal;
  const idx = geo.index ? new Uint32Array(geo.index.array) : (() => {
    const a = new Uint32Array(pos.count);
    for (let i = 0; i < pos.count; i += 1) a[i] = i;
    return a;
  })();
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i += 1) {
    const ny = nor.getY(i);
    const shade = Math.min(1.15, Math.max(0.62, 0.74 + 0.32 * Math.max(0, ny)));
    colors[i * 3] = shade;
    colors[i * 3 + 1] = shade;
    colors[i * 3 + 2] = shade;
  }
  col.parts.push({
    name,
    positions: new Float32Array(pos.array),
    normals: new Float32Array(nor.array),
    colors,
    indices: idx,
    material: {
      baseColorFactor: [...color, o.alpha === undefined ? 1 : o.alpha],
      metallicFactor: o.metal === undefined ? 0.05 : o.metal,
      roughnessFactor: o.rough === undefined ? 0.82 : o.rough,
      doubleSided: !!o.doubleSided,
      alphaMode: o.alpha !== undefined && o.alpha < 1 ? 'BLEND' : 'OPAQUE',
    },
  });
}
function addQuad(col, name, a, b, c, d, color, opts) {
  const o = opts || {};
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c, ...a, ...c, ...d]), 3));
  g.computeVertexNormals();
  const n = g.attributes.normal;
  if (!o.keepNormal && n.getY(0) < 0) {
    for (let i = 0; i < n.count; i += 1) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    n.needsUpdate = true;
  }
  pushPart(col, name, g, color, o);
}
function addBox(col, name, w, h, d, cx, cy, cz, color, opts) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(cx, cy, cz);
  pushPart(col, name, g, color, opts);
}
function addEndCap(col, name, x, flip) {
  const profile = [
    [TOE_UP_Z, 0], [-CREST_W / 2, CREST_Y], [CREST_W / 2, CREST_Y],
    [BERM_Z0, BERM_Y], [DOWN_Z0, BERM_Y], [TOE_DOWN_Z, 0],
    [TOE_DOWN_Z, -8], [TOE_UP_Z, -8],
  ];
  const contour = profile.map((p) => new THREE.Vector2(p[0], p[1]));
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  const pos = [];
  tris.forEach((t) => t.forEach((vi) => pos.push(x, profile[vi][1], profile[vi][0])));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const n = g.attributes.normal;
  const want = flip ? 1 : -1;
  if (Math.sign(n.getX(0)) !== want) {
    for (let i = 0; i < n.count; i += 1) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    n.needsUpdate = true;
  }
  pushPart(col, name, g, [0.3, 0.26, 0.21], { rough: 1, doubleSided: true });
}

// ---------- 坝体 ----------
const dam = collector();
addBox(dam, 'crest-road', DAM_LEN, 0.7, CREST_W, 0, CREST_Y - 0.35, 0, ASPHALT, { rough: 0.9 });
addQuad(dam, 'upstream-slope',
  [-half, CREST_Y, -CREST_W / 2], [half, CREST_Y, -CREST_W / 2],
  [half, 0, TOE_UP_Z], [-half, 0, TOE_UP_Z], RIPRAP, { rough: 0.9, doubleSided: true });
addQuad(dam, 'downstream-upper',
  [-half, CREST_Y, CREST_W / 2], [half, CREST_Y, CREST_W / 2],
  [half, BERM_Y, BERM_Z0], [-half, BERM_Y, BERM_Z0], GRASS, { rough: 0.95, doubleSided: true });
addBox(dam, 'berm', DAM_LEN, 0.6, BERM_W, 0, BERM_Y + 0.2, (BERM_Z0 + DOWN_Z0) / 2, CONCRETE, {});
addQuad(dam, 'downstream-lower',
  [-half, BERM_Y, DOWN_Z0], [half, BERM_Y, DOWN_Z0],
  [half, 0, TOE_DOWN_Z], [-half, 0, TOE_DOWN_Z], GRASS, { rough: 0.95, doubleSided: true });
addEndCap(dam, 'dam-end-east', half, true);
addEndCap(dam, 'dam-end-west', -half, false);
// 溢洪道
addBox(dam, 'spillway-weir', 60, 9, 12, SPILL_X, 41.2, -25, CONCRETE, { rough: 0.82 });
addBox(dam, 'spillway-house', 56, 6, 12, SPILL_X, 53.6, -31, CONCRETE, { rough: 0.82 });
addQuad(dam, 'spillway-chute',
  [SPILL_X - 24, 45.6, -19], [SPILL_X + 24, 45.6, -19],
  [SPILL_X + 24, 22, 95], [SPILL_X - 24, 22, 95], CONCRETE, { rough: 0.82, doubleSided: true });
addBox(dam, 'spillway-basin', 54, 3, 28, SPILL_X, 20.6, 108, CONCRETE, { rough: 0.85 });

// 地面基底（棋盘式大平面，避免模型悬空、给库面与坝体提供参照）
const groundGeom = new THREE.PlaneGeometry(4200, 4200, 1, 1);
groundGeom.rotateX(-Math.PI / 2);
addQuad(dam, 'ground-base',
  [-2100, -1.2, -2100], [2100, -1.2, -2100], [2100, -1.2, 2100], [-2100, -1.2, 2100],
  [0.1, 0.22, 0.16], { rough: 1, doubleSided: true, keepNormal: true });

// 库周与下游山体（低模圆锥，封闭地平线）
const hillDefs = [
  [-1720, 420, 460, 260], [-1560, -1120, 480, 280], [1760, 380, 460, 270],
  [1640, -1180, 500, 290], [60, -1880, 560, 300], [-380, 1820, 520, 270],
  [860, 1760, 480, 250], [-1080, 1620, 460, 240],
];
hillDefs.forEach((h, i) => {
  const cone = new THREE.ConeGeometry(h[2], h[3], 6, 1);
  cone.translate(h[0], h[3] / 2 - 1, h[1]);
  pushPart(dam, 'hill-' + i, cone, [0.1, 0.19, 0.17], { rough: 0.98, flat: true });
});

// ---------- 水面（独立 tileset，便于图层开关）----------
const water = collector();
addQuad(water, 'reservoir-water',
  [-1100, WATER_Y, -6.5], [1100, WATER_Y, -6.5],
  [1100, WATER_Y, -1180], [-1100, WATER_Y, -1180],
  [0.07, 0.36, 0.52], { alpha: 0.82, rough: 0.12, metal: 0.25, doubleSided: true, keepNormal: true });

// ---------- GLB 写出 ----------
function calcBounds(parts) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  parts.forEach((p) => {
    for (let i = 0; i < p.positions.length; i += 3) {
      for (let k = 0; k < 3; k += 1) {
        const v = p.positions[i + k];
        if (v < min[k]) min[k] = v;
        if (v > max[k]) max[k] = v;
      }
    }
  });
  return { min, max };
}

function buildGLB(parts) {
  const json = {
    asset: { version: '2.0', generator: 'qinglan-dam-tileset-generator' },
    scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], materials: [],
    accessors: [], bufferViews: [], buffers: [{ byteLength: 0 }],
    extensionsUsed: ['KHR_materials_unlit'],
  };
  const chunks = [];
  let total = 0;
  function pushView(buf, target) {
    const pad = (4 - (total % 4)) % 4;
    if (pad) { chunks.push(Buffer.alloc(pad)); total += pad; }
    const view = json.bufferViews.push({ buffer: 0, byteOffset: total, byteLength: buf.length, target }) - 1;
    chunks.push(buf);
    total += buf.length;
    return view;
  }
  parts.forEach((p, i) => {
    const posView = pushView(Buffer.from(p.positions.buffer, p.positions.byteOffset, p.positions.byteLength), 34962);
    const norView = pushView(Buffer.from(p.normals.buffer, p.normals.byteOffset, p.normals.byteLength), 34962);
    const colView = pushView(Buffer.from(p.colors.buffer, p.colors.byteOffset, p.colors.byteLength), 34962);
    const idxView = pushView(Buffer.from(p.indices.buffer, p.indices.byteOffset, p.indices.byteLength), 34963);
    let pmin = [Infinity, Infinity, Infinity];
    let pmax = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < p.positions.length; k += 3) {
      for (let a = 0; a < 3; a += 1) {
        const v = p.positions[k + a];
        if (v < pmin[a]) pmin[a] = v;
        if (v > pmax[a]) pmax[a] = v;
      }
    }
    const posAcc = json.accessors.push({ bufferView: posView, componentType: 5126, count: p.positions.length / 3, type: 'VEC3', min: pmin, max: pmax }) - 1;
    const norAcc = json.accessors.push({ bufferView: norView, componentType: 5126, count: p.normals.length / 3, type: 'VEC3' }) - 1;
    const colAcc = json.accessors.push({ bufferView: colView, componentType: 5126, count: p.colors.length / 3, type: 'VEC3' }) - 1;
    const idxAcc = json.accessors.push({ bufferView: idxView, componentType: 5125, count: p.indices.length, type: 'SCALAR' }) - 1;
    const mat = json.materials.push({
      name: p.name,
      pbrMetallicRoughness: {
        baseColorFactor: p.material.baseColorFactor,
        metallicFactor: p.material.metallicFactor,
        roughnessFactor: p.material.roughnessFactor,
      },
      alphaMode: p.material.alphaMode,
      doubleSided: p.material.doubleSided,
      extensions: { KHR_materials_unlit: {} },
    }) - 1;
    json.meshes.push({ name: p.name, primitives: [{ attributes: { POSITION: posAcc, NORMAL: norAcc, COLOR_0: colAcc }, indices: idxAcc, material: mat, mode: 4 }] });
    json.nodes.push({ name: p.name, mesh: i });
    json.scenes[0].nodes.push(i);
  });
  const bin = Buffer.concat(chunks);
  json.buffers[0].byteLength = bin.length;
  let jsonStr = JSON.stringify(json);
  while (jsonStr.length % 4 !== 0) jsonStr += ' ';
  const jsonBuf = Buffer.from(jsonStr, 'utf8');
  const glbTotal = 12 + 8 + jsonBuf.length + 8 + bin.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(glbTotal, 8);
  const jHead = Buffer.alloc(8);
  jHead.writeUInt32LE(jsonBuf.length, 0);
  jHead.writeUInt32LE(0x4e4f534a, 4);
  const bHead = Buffer.alloc(8);
  bHead.writeUInt32LE(bin.length, 0);
  bHead.writeUInt32LE(0x004e4942, 4);
  return { glb: Buffer.concat([header, jHead, jsonBuf, bHead, bin]), bounds: calcBounds(parts), json };
}

function round3(v) { return Math.round(v * 1000) / 1000; }
function boxVolume(bounds, margin) {
  const m = margin === undefined ? 4 : margin;
  return [
    round3((bounds.min[0] + bounds.max[0]) / 2), round3((bounds.min[1] + bounds.max[1]) / 2), round3((bounds.min[2] + bounds.max[2]) / 2),
    round3((bounds.max[0] - bounds.min[0]) / 2 + m), 0, 0,
    0, round3((bounds.max[1] - bounds.min[1]) / 2 + m), 0,
    0, 0, round3((bounds.max[2] - bounds.min[2]) / 2 + m),
  ];
}

const damBuilt = buildGLB(dam.parts);
fs.writeFileSync(path.join(OUT_DIR, 'dam.glb'), damBuilt.glb);
const tileset = {
  asset: { version: '1.1', generator: 'qinglan-dam-tileset-generator' },
  geometricError: 220,
  root: {
    boundingVolume: { box: boxVolume(damBuilt.bounds, 4) },
    geometricError: 0,
    refine: 'ADD',
    content: { uri: 'dam.glb' },
    extras: { name: '青岚水库主坝', crs: 'CGCS2000', heightDatum: '1985', originElev: 87, damHeight: 46.8, damLength: 520 },
  },
};
fs.writeFileSync(path.join(OUT_DIR, 'tileset.json'), JSON.stringify(tileset, null, 2));

const waterBuilt = buildGLB(water.parts);
fs.writeFileSync(path.join(OUT_DIR, 'water.glb'), waterBuilt.glb);
fs.writeFileSync(path.join(OUT_DIR, 'water-tileset.json'), JSON.stringify({
  asset: { version: '1.1' },
  geometricError: 400,
  root: {
    boundingVolume: { box: boxVolume(waterBuilt.bounds, 4) },
    geometricError: 0,
    refine: 'ADD',
    content: { uri: 'water.glb' },
  },
}, null, 2));

console.log('[tileset] dam.glb =', damBuilt.glb.length, 'bytes | bounds min/max =', JSON.stringify(damBuilt.bounds));
console.log('[tileset] water.glb =', waterBuilt.glb.length, 'bytes');
console.log('[tileset] 输出目录 =', OUT_DIR);
