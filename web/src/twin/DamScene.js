// 三维数字孪生场景：程序化土石坝 + 水面 + 溢洪道 + 地标 + 病害联动 + 扫描/热红外 + WebXR
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js';
import * as FX from './effects.js';
import { CATEGORY_NAME, LEVEL_NAME, STATUS_NAME, LEVEL_COLOR } from './mockData.js';
import { defectIconSvg, defectPinForLevel } from '../utils/defectIcons.js';

export const BASE_ELEV = 87.0;
export const CREST_ELEV = 133.8;
export const WATER_ELEV = 132.42;
const CREST_Y = CREST_ELEV - BASE_ELEV;      // 46.8
const WATER_Y = WATER_ELEV - BASE_ELEV;      // 45.42
const DAM_LEN = 520;
const CREST_W = 8;
const UP_SLOPE = 3.0;                                  // 上游坡 1:3
const DOWN_SLOPE = 2.5;                                // 下游坡 1:2.5
const BERM_Y = 20;
const BERM_Z0 = 4 + DOWN_SLOPE * (CREST_Y - BERM_Y);   // 71.0
const BERM_W = 3;
const DOWN_Z0 = BERM_Z0 + BERM_W;                      // 74.0
const TOE_UP_Z = -CREST_W / 2 - UP_SLOPE * CREST_Y;    // -144.4
const TOE_DOWN_Z = DOWN_Z0 + DOWN_SLOPE * BERM_Y;      // 124.0
const SPILL_X = 345;

// 12 地标在程序化场景中的锚点（x, z, 高程 y=相对坝基）
const ANCHORS = {
  'LM-QH-DB-01': { x: 0, z: 0, y: CREST_Y + 0.8 },  // 坝顶中部
  'LM-QH-DB-02': { x: 620, z: 40, y: 45.6 },
  'LM-QH-YH-01': { x: SPILL_X, z: 26, y: 47.0 },
  'LM-QH-YH-02': { x: SPILL_X, z: -28, y: 52.5 },
  'LM-QH-SS-01': { x: 210, z: -40, y: 47.5 },
  'LM-QH-SS-02': { x: 225, z: 150, y: 7.5 },
  'LM-QH-DZ-01': { x: -150, z: 240, y: 18.0 },
  'LM-QH-GL-01': { x: 170, z: 270, y: 13.0 },
  'LM-QH-SW-01': { x: 470, z: -170, y: 72.0 },
  'LM-QH-SW-02': { x: -70, z: 330, y: 6.0 },
  'LM-QH-DL-01': { x: -120, z: 0, y: CREST_Y + 1.0 },
  'LM-QH-JC-01': { x: -40, z: 72, y: BERM_Y + 1.6 },
};

const STATUS_COLOR = { NORMAL: '#c8a97e', WARNING: '#d4a35f', ALARM: '#c97b63', OFFLINE: '#7d7f75' };

function smoothstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
function rnd(seed) {
  let s = seed;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export class DamScene {
  constructor(container, callbacks) {
    this.container = container;
    this.cb = callbacks || {};
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.labelRenderer = null;
    this.controls = null;
    this.composer = null;
    this.bloom = null;
    this.clock = new THREE.Clock();
    this.landmarks = [];
    this.defects = [];
    this.defectById = new Map();
    this.selectedDefectId = null;
    this.selectedLandmarkCode = null;
    this.layers = { defect: null, landmark: null, monitor: null, water: null };
    this.layerVisible = { defect: true, landmark: true, monitor: true, water: true };
    this.tween = null;
    this.scan = null;
    this.thermal = false;
    this.bloomEnabled = true;
    this.frame = 0;
    this.fps = 0;
    this._fpsCount = 0;
    this._fpsClock = 0;
    this._raf = null;
    this._disposed = false;
    this._xrSaved = null;
    this._vrButton = null;
    this._tmpV = new THREE.Vector3();
    this._raycaster = new THREE.Raycaster();
    this._pointer = new THREE.Vector2();
    this._pointerDown = null;
    this._hoverDefectId = null;
    this._hoverAt = 0;
    this._needle = 0;
  }

  /** 软件渲染（SwiftShader/llvmpipe/无头 Chrome）判定：自动降档保首屏 */
  _isSoftwareGL() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return true;
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      this.gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
      return /swiftshader|llvmpipe|software|basic render|angle \(google/i.test(this.gpuName);
    } catch (e) {
      return true;
    }
  }

  // ======================= 初始化 =======================
  async init() {
    const w = this.container.clientWidth || 960;
    const h = this.container.clientHeight || 640;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0a0d0b');
    this.scene.fog = new THREE.FogExp2(0x1b455c, 0.00026);

    this.camera = new THREE.PerspectiveCamera(55, w / h, 0.5, 3600);
    // 首屏构图：下游右前方 3/4 鸟瞰（坝顶道路 / 下游坡 / 坝脚 / 右岸溢洪道 / 库面）
    this.camera.position.set(380, 260, 560);

    const params = new URLSearchParams(window.location.search);
    const tierParam = params.get('tier');
    this.lowTier = tierParam === 'low' || this._isSoftwareGL();
    if (tierParam === 'high') this.lowTier = false;
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.lowTier, alpha: false, powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.lowTier ? 1 : 1.35));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.32;
    // 阴影默认关闭（大屏/弱机成本过高）；需要时用 ?shadows=1 且非软件渲染开启
    this.renderer.shadowMap.enabled = params.get('shadows') === '1' && !this.lowTier;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.info.autoReset = false;
    this.renderer.domElement.className = 'twin-canvas-el';
    this.renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    this.container.appendChild(this.renderer.domElement);

    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(w, h);
    this.labelRenderer.domElement.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;';
    this.labelRenderer.domElement.className = 'twin-labels';
    this.container.appendChild(this.labelRenderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 18;
    this.controls.maxDistance = 2200;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.target.set(0, 22, 0);
    this.controls.zoomSpeed = 0.8;
    this.controls.rotateSpeed = 0.6;

    this.rig = new THREE.Group();
    this.scene.add(this.rig);
    this.rig.add(this.camera);

    this._buildLights();
    this._buildSky();
    this._buildTerrain();
    this._buildWater();
    this._buildDam();
    this._buildSpillway();
    this._buildDownstream();
    this._buildTrees();
    this._buildRoads();
    this._buildLandmarkLayer();
    this._buildMonitorLayer();
    this._buildDefectLayer();
    this._buildScan();
    this._loadExternalModels();

    const c = FX.createComposer(this.renderer, this.scene, this.camera);
    this.composer = c.composer;
    this.bloom = c.bloom;
    this.composer.setSize(w, h);
    this.bloomEnabled = !this.lowTier;          // 软件渲染默认关后处理
    this._resizeBloom(w, h);

    this._bindEvents();
    this._startLoop();
    if (this.cb.onReady) this.cb.onReady();
    return this;
  }

  _resizeBloom(w, h) {
    // 泛光半分辨率：视觉差异小、填充率降为 1/4
    if (this.bloom) this.bloom.resolution.set(Math.max(256, Math.round(w / 2)), Math.max(160, Math.round(h / 2)));
  }


  /** 加载用户提供的水利工程细节模型，归一化尺寸后融入坝区场景 */
  _loadExternalModels() {
    if (this.externalGroup || typeof window === 'undefined') return;
    this.externalGroup = new THREE.Group();
    this.externalGroup.name = 'external-water-models';
    this.scene.add(this.externalGroup);
    const loader = new GLTFLoader();
    const specs = [
      { url: '/models/power-station.glb', label: '坝后电站', x: -205, z: 188, height: 24, rot: 0.55 },
      { url: '/models/hydraulic-a.glb', label: '泄水闸室', x: 300, z: 48, height: 22, rot: -0.4 },
      { url: '/models/hydraulic-d.glb', label: '管理区建筑', x: 205, z: 205, height: 18, rot: 0.2 },
    ];
    specs.forEach((spec) => {
      loader.load(spec.url, (gltf) => {
        if (this._disposed || !this.externalGroup) return;
        const obj = gltf.scene;
        obj.traverse((node) => {
          if (node.isMesh) {
            node.castShadow = false;
            node.receiveShadow = true;
            if (node.material) node.material.side = THREE.DoubleSide;
          }
        });
        const box = new THREE.Box3().setFromObject(obj);
        const size = box.getSize(new THREE.Vector3());
        const scale = spec.height / Math.max(1, size.y);
        obj.scale.setScalar(scale);
        box.setFromObject(obj);
        obj.position.set(spec.x, this.terrainHeight(spec.x, spec.z) - box.min.y + 0.4, spec.z);
        obj.rotation.y = spec.rot;
        this.externalGroup.add(obj);
        const el = document.createElement('div');
        el.className = 'twin-model-label';
        el.textContent = spec.label;
        const label = new CSS2DObject(el);
        label.position.set(spec.x, obj.position.y + spec.height + 3, spec.z);
        this.externalGroup.add(label);
      }, undefined, () => { /* 模型缺失时保持程序化场景 */ });
    });
  }

  _buildLights() {
    const hemi = new THREE.HemisphereLight(0xcdeeff, 0x2a4a5e, 1.85);
    this.scene.add(hemi);
    this.hemi = hemi;
    this.scene.add(new THREE.AmbientLight(0x6d9ab5, 0.85));
    const sun = new THREE.DirectionalLight(0xffffff, 3.5);
    sun.position.set(-480, 560, 300);
    sun.castShadow = false;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 1800;
    sun.shadow.camera.left = -420;
    sun.shadow.camera.right = 420;
    sun.shadow.camera.top = 320;
    sun.shadow.camera.bottom = -320;
    sun.shadow.bias = -0.0006;
    this.scene.add(sun);
    this.sun = sun;
    const fill = new THREE.DirectionalLight(0x7fc0dd, 1.0);
    fill.position.set(420, 220, 520);
    this.scene.add(fill);
  }

  _buildSky() {
    this.sky = FX.createSky(new THREE.Vector3(0.62, 0.55, 0.55));
    this.scene.add(this.sky);
  }

  // ======================= 地形 =======================
  terrainHeight(x, z) {
    let h;
    if (z < 0) {
      h = Math.max(-14, -14 + smoothstep(-170, -125, z) * 16);
    } else {
      h = -6;
    }
    const ax = Math.abs(x);
    const side = smoothstep(140, 310, ax);
    h += side * (z < 0 ? 168 : 122);
    // 库尾与下游远端山脊，封闭地平线，避免库面像无限大平板
    h += smoothstep(680, 1500, -z) * 130;
    h += smoothstep(820, 1700, z) * 96;
    h += smoothstep(950, 2300, Math.hypot(x, z)) * 92;
    if (z > 0 && ax < 280) h -= smoothstep(0, 130, z) * 9 * (1 - smoothstep(150, 430, z));
    const dx = Math.abs(x - SPILL_X);
    if (dx < 78 && z > -170 && z < 170) h -= smoothstep(78, 14, dx) * 145;
    h += Math.sin(x * 0.012) * Math.cos(z * 0.013) * 2.0
      + Math.sin(x * 0.031 + 1.7) * Math.sin(z * 0.027 + 0.4) * 1.3;
    const inDam = smoothstep(-158, -132, z) * (1 - smoothstep(126, 150, z)) * (1 - smoothstep(228, 248, ax));
    return THREE.MathUtils.lerp(h, 0.2, inDam);
  }

  _buildTerrain() {
    const seg = this.lowTier ? 96 : 120;
    const geo = new THREE.PlaneGeometry(3600, 3600, seg, seg);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = [];
    const cLow = new THREE.Color('#38603f');
    const cMid = new THREE.Color('#3d6062');
    const cHigh = new THREE.Color('#65858f');
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = this.terrainHeight(x, z);
      pos.setY(i, y);
      const t = THREE.MathUtils.clamp((y + 14) / 110, 0, 1);
      const c = t < 0.55 ? cLow.clone().lerp(cMid, t / 0.55) : cMid.clone().lerp(cHigh, (t - 0.55) / 0.45);
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const grassTex = FX.grassTexture();
    grassTex.repeat.set(90, 90);
    const mat = new THREE.MeshStandardMaterial({
      map: grassTex, vertexColors: true, roughness: 0.95, metalness: 0.02, flatShading: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.name = 'terrain';
    this.scene.add(mesh);
    this.terrain = mesh;

    // 远山（低模山脊，雾中剪影）
    const ridge = new THREE.Group();
    const r = rnd(20261021);
    for (let i = 0; i < 22; i += 1) {
      const ang = (i / 22) * Math.PI * 2 + r() * 0.15;
      const rad = 1350 + r() * 800;
      const hgt = 150 + r() * 230;
      const wid = 220 + r() * 320;
      const g = new THREE.ConeGeometry(wid, hgt, 5, 1);
      const m = new THREE.MeshStandardMaterial({ color: '#163851', roughness: 1, metalness: 0, flatShading: true });
      const cone = new THREE.Mesh(g, m);
      cone.position.set(Math.cos(ang) * rad, hgt / 2 - 24, Math.sin(ang) * rad);
      cone.rotation.y = r() * Math.PI;
      ridge.add(cone);
    }
    this.scene.add(ridge);
    this.ridge = ridge;
  }

  // ======================= 水面 =======================
  _buildWater() {
    // 水面只铺到坝前水线（上游坡 1:3，水位 132.42 -> z≈-8.1），不得盖到坝体
    const geo = new THREE.PlaneGeometry(1900, 1102, this.lowTier ? 28 : 44, this.lowTier ? 16 : 28);
    geo.rotateX(-Math.PI / 2);
    this.waterMat = FX.createWaterMaterial({});
    const water = new THREE.Mesh(geo, this.waterMat);
    water.position.set(0, WATER_Y, -559);   // 覆盖 z: -1110 ~ -8（贴合坝前水线，不上坝）
    water.name = 'water';
    this.scene.add(water);
    this.water = water;
    this.layers.water = water;

    // 消力池水面（溢洪道下游）
    const poolGeo = new THREE.PlaneGeometry(52, 26, 8, 6);
    poolGeo.rotateX(-Math.PI / 2);
    const poolMat = FX.createWaterMaterial({ shallow: '#1a6f8c', deep: '#0a2b3d', wave: 0.35, opacity: 0.9 });
    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.position.set(SPILL_X, 21.8, 108);
    this.scene.add(pool);
    this.poolWater = pool;
    this.poolWaterMat = poolMat;
  }

  // ======================= 坝体 =======================
  _quad(p00, p10, p11, p01, material, uRep, vRep, name) {
    const g = new THREE.BufferGeometry();
    const a = new THREE.Vector3(...p00);
    const b = new THREE.Vector3(...p10);
    const c = new THREE.Vector3(...p11);
    const d = new THREE.Vector3(...p01);
    const pos = new Float32Array([
      a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z,
      a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z,
    ]);
    // UV 已按 uRep/vRep 展开；材质贴图 repeat 必须为 1，避免双重平铺导致糊面
    const uv = new Float32Array([
      0, 0, uRep, 0, uRep, vRep,
      0, 0, uRep, vRep, 0, vRep,
    ]);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.computeVertexNormals();
    // 保证坡面法线朝上（否则迎光面会因法线反向而发黑）
    const nAttr = g.attributes.normal;
    if (nAttr && nAttr.getY(0) < 0) {
      for (let i = 0; i < nAttr.count; i += 1) nAttr.setXYZ(i, -nAttr.getX(i), -nAttr.getY(i), -nAttr.getZ(i));
      nAttr.needsUpdate = true;
    }
    const m = new THREE.Mesh(g, material);
    m.name = name || 'quad';
    m.receiveShadow = true;
    return m;
  }

  _buildDam() {
    const dam = new THREE.Group();
    dam.name = 'dam';
    const halfLen = DAM_LEN / 2;
    const riprapTex = FX.riprapTexture();
    riprapTex.repeat.set(1, 1);
    const riprap = new THREE.MeshStandardMaterial({ map: riprapTex, roughness: 0.9, metalness: 0.05, side: THREE.DoubleSide });
    const asphalt = new THREE.MeshStandardMaterial({ map: FX.asphaltTexture(), roughness: 0.88, metalness: 0.05 });
    const earth = new THREE.MeshStandardMaterial({ map: FX.earthTexture(), roughness: 1, metalness: 0 });
    const concrete = new THREE.MeshStandardMaterial({ map: FX.concreteTexture(), roughness: 0.8, metalness: 0.06 });

    // 上游坝坡（1:2.5，护坡）
    const slopeTex = FX.damSlopeTexture();
    slopeTex.repeat.set(1, 1);
    const grass = new THREE.MeshStandardMaterial({ map: slopeTex, roughness: 0.95, metalness: 0.02, side: THREE.DoubleSide, color: 0xffffff });
    const up = this._quad(
      [-halfLen, CREST_Y, -CREST_W / 2], [halfLen, CREST_Y, -CREST_W / 2],
      [halfLen, 0, TOE_UP_Z], [-halfLen, 0, TOE_UP_Z], riprap, 40, 26, 'upstream-slope',
    );
    up.receiveShadow = true;
    dam.add(up);

    // 下游坝坡上段（1:2.0）
    const downUpper = this._quad(
      [-halfLen, CREST_Y, CREST_W / 2], [halfLen, CREST_Y, CREST_W / 2],
      [halfLen, BERM_Y, BERM_Z0], [-halfLen, BERM_Y, BERM_Z0], grass, 62, 7, 'downstream-upper',
    );
    downUpper.receiveShadow = true;
    dam.add(downUpper);

    // 马道
    const berm = new THREE.Mesh(new THREE.BoxGeometry(DAM_LEN, 0.5, BERM_W), concrete);
    berm.position.set(0, BERM_Y + 0.2, (BERM_Z0 + DOWN_Z0) / 2);
    berm.receiveShadow = true;
    dam.add(berm);
    const ditch = new THREE.Mesh(new THREE.BoxGeometry(DAM_LEN, 0.35, 0.9), new THREE.MeshStandardMaterial({ color: '#2b3a46', roughness: 0.95 }));
    ditch.position.set(0, BERM_Y + 0.05, BERM_Z0 + 0.4);
    dam.add(ditch);

    // 下游坝坡下段
    const downLower = this._quad(
      [-halfLen, BERM_Y, DOWN_Z0], [halfLen, BERM_Y, DOWN_Z0],
      [halfLen, 0, TOE_DOWN_Z], [-halfLen, 0, TOE_DOWN_Z], grass, 62, 6, 'downstream-lower',
    );
    downLower.receiveShadow = true;
    dam.add(downLower);

    // 坝顶路面
    const crestGeo = new THREE.PlaneGeometry(DAM_LEN, CREST_W, 1, 1);
    crestGeo.rotateX(-Math.PI / 2);
    const crest = new THREE.Mesh(crestGeo, asphalt);
    crest.position.set(0, CREST_Y + 0.02, 0);
    crest.receiveShadow = true;
    dam.add(crest);
    const crestBase = new THREE.Mesh(new THREE.BoxGeometry(DAM_LEN, 0.7, CREST_W), earth);
    crestBase.position.set(0, CREST_Y - 0.35, 0);
    crestBase.castShadow = true;
    dam.add(crestBase);
    // 上游侧防浪墙（提升坝顶轮廓辨识度）
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(DAM_LEN, 0.9, 0.45), concrete);
    parapet.position.set(0, CREST_Y + 0.45, -CREST_W / 2 + 0.22);
    dam.add(parapet);

    // 两端边坡封口（断面）
    const profile = new THREE.Shape();
    profile.moveTo(TOE_UP_Z, 0);
    profile.lineTo(-CREST_W / 2, CREST_Y);
    profile.lineTo(CREST_W / 2, CREST_Y);
    profile.lineTo(BERM_Z0, BERM_Y);
    profile.lineTo(DOWN_Z0, BERM_Y);
    profile.lineTo(TOE_DOWN_Z, 0);
    profile.lineTo(TOE_DOWN_Z, -10);
    profile.lineTo(TOE_UP_Z, -10);
    profile.closePath();
    const capGeo = new THREE.ShapeGeometry(profile);
    capGeo.rotateY(-Math.PI / 2);
    const capMat = new THREE.MeshStandardMaterial({ map: FX.earthTexture(), roughness: 1, metalness: 0, side: THREE.DoubleSide });
    [-halfLen, halfLen].forEach((x) => {
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.x = x;
      cap.receiveShadow = true;
      dam.add(cap);
    });

    // 坝基填充
    const baseBox = new THREE.Mesh(new THREE.BoxGeometry(DAM_LEN, 10, Math.abs(TOE_DOWN_Z - TOE_UP_Z) + 2), earth);
    baseBox.position.set(0, -4.6, (TOE_UP_Z + TOE_DOWN_Z) / 2);
    dam.add(baseBox);

    // 坝顶护栏立柱（实例化）
    const postGeo = new THREE.CylinderGeometry(0.09, 0.11, 1.15, 6);
    const postMat = new THREE.MeshStandardMaterial({ color: '#8fa3b5', roughness: 0.5, metalness: 0.7 });
    const postCount = Math.floor(DAM_LEN / 8) + 1;
    const posts = new THREE.InstancedMesh(postGeo, postMat, postCount);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < postCount; i += 1) {
      m4.makeTranslation(-halfLen + i * 8, CREST_Y + 0.6, CREST_W / 2 - 0.35);
      posts.setMatrixAt(i, m4);
    }
    posts.castShadow = false;
    dam.add(posts);

    // 数字孪生青色轮廓线（坝顶两侧 + 坝脚）
    const lineMat = new THREE.LineBasicMaterial({ color: 0xc8a97e, transparent: true, opacity: 0.55 });
    const mkLine = (pts) => {
      const g = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p)));
      return new THREE.Line(g, lineMat);
    };
    dam.add(mkLine([[-halfLen, CREST_Y + 1.3, CREST_W / 2 - 0.35], [halfLen, CREST_Y + 1.3, CREST_W / 2 - 0.35]]));
    dam.add(mkLine([[-halfLen, CREST_Y + 1.3, -CREST_W / 2 + 0.35], [halfLen, CREST_Y + 1.3, -CREST_W / 2 + 0.35]]));
    dam.add(mkLine([[-halfLen, 0.15, TOE_UP_Z], [halfLen, 0.15, TOE_UP_Z]]));
    dam.add(mkLine([[-halfLen, 0.15, TOE_DOWN_Z], [halfLen, 0.15, TOE_DOWN_Z]]));
    // 马道轮廓
    dam.add(mkLine([[-halfLen, BERM_Y + 0.55, BERM_Z0], [halfLen, BERM_Y + 0.55, BERM_Z0]]));

    this.scene.add(dam);
    this.damGroup = dam;
    this.damHalfLen = halfLen;
  }

  // ======================= 溢洪道 =======================
  _buildSpillway() {
    const g = new THREE.Group();
    g.name = 'spillway';
    g.position.set(SPILL_X, 0, 0);
    const concrete = new THREE.MeshStandardMaterial({ map: FX.concreteTexture(), roughness: 0.82, metalness: 0.06 });
    const chuteTex = FX.concreteTexture();
    chuteTex.repeat.set(1, 1);
    const chuteConcrete = new THREE.MeshStandardMaterial({ map: chuteTex, roughness: 0.82, metalness: 0.06, side: THREE.DoubleSide });
    const metal = new THREE.MeshStandardMaterial({ color: '#40566b', roughness: 0.42, metalness: 0.82 });
    const glow = new THREE.MeshBasicMaterial({ color: 0xc8a97e, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });

    // 闸室底板与墩墙
    const weir = new THREE.Mesh(new THREE.BoxGeometry(60, 9, 12), concrete);
    weir.position.set(0, 41.2, -25);
    weir.receiveShadow = true;
    g.add(weir);
    weir.castShadow = true;

    const wallMat = concrete;
    [-28.5, 28.5].forEach((x) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(3, 10, 14), wallMat);
      wall.position.set(x, 46.6, -25);
      wall.castShadow = true;
      g.add(wall);
    });
    [-9.5, 9.5].forEach((x) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(3, 10, 14), wallMat);
      pier.position.set(x, 46.6, -25);
      pier.castShadow = true;
      g.add(pier);
    });

    // 3 孔弧形闸门
    const gateCenters = [-19, 0, 19];
    const arcGeo = new THREE.CylinderGeometry(6.5, 6.5, 15.4, 22, 1, true, 1.1, 1.55);
    arcGeo.rotateZ(Math.PI / 2);
    gateCenters.forEach((x) => {
      const gate = new THREE.Mesh(arcGeo, metal);
      gate.position.set(x, 46.2, -22.6);
      gate.rotation.x = 0.18;
      gate.castShadow = true;
      g.add(gate);
      // 支臂
      [-5.5, 5.5].forEach((dx) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 7.5), metal);
        arm.position.set(x + dx, 46.4, -26.4);
        arm.rotation.x = -0.32;
        g.add(arm);
      });
      // 门槽发光条
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.25, 8.4, 0.25), glow);
      edge.position.set(x + 7.9, 46.6, -22.4);
      g.add(edge);
      const edge2 = edge.clone();
      edge2.position.x = x - 7.9;
      g.add(edge2);
    });

    // 启闭机房
    const house = new THREE.Mesh(new THREE.BoxGeometry(56, 6, 12), concrete);
    house.position.set(0, 53.6, -31);
    house.castShadow = true;
    g.add(house);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(58, 0.9, 13.6), new THREE.MeshStandardMaterial({ color: '#2b455c', roughness: 0.6, metalness: 0.4 }));
    roof.position.set(0, 57.0, -31);
    g.add(roof);
    const band = new THREE.Mesh(new THREE.BoxGeometry(56.4, 0.35, 12.3), glow);
    band.position.set(0, 56.6, -31);
    g.add(band);
    [-24, 24].forEach((x) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 3, 8), metal);
      col.position.set(x, 51.4, -31);
      g.add(col);
    });

    // 泄槽（底板 + 边墙）
    const slopeLen = Math.hypot(95 - (-19), 45.6 - 22);
    const chute = this._quad(
      [-24, 45.6, -19], [24, 45.6, -19], [24, 22, 95], [-24, 22, 95], chuteConcrete, 6, 14, 'chute',
    );
    g.add(chute);
    const angle = Math.atan2(45.6 - 22, 95 - (-19));
    [-25.2, 25.2].forEach((x) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.4, slopeLen), concrete);
      wall.position.set(x, (45.6 + 22) / 2 + 1.4, (95 + -19) / 2);
      wall.rotation.x = -angle;
      wall.castShadow = true;
      g.add(wall);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, slopeLen), glow);
      rim.position.set(x, (45.6 + 22) / 2 + 3.0, (95 + -19) / 2);
      rim.rotation.x = -angle;
      g.add(rim);
    });

    // 消力池与尾坎
    const basin = new THREE.Mesh(new THREE.BoxGeometry(54, 3, 28), concrete);
    basin.position.set(0, 20.6, 108);
    basin.receiveShadow = true;
    g.add(basin);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(54, 2.2, 3), concrete);
    sill.position.set(0, 22.4, 123);
    g.add(sill);
    [-26, 26].forEach((x) => {
      const bw = new THREE.Mesh(new THREE.BoxGeometry(2, 7, 28), concrete);
      bw.position.set(x, 24, 108);
      g.add(bw);
    });

    // 上游引渠
    const appr = new THREE.Mesh(new THREE.BoxGeometry(62, 2, 26), concrete);
    appr.position.set(0, 44.6, -48);
    appr.receiveShadow = true;
    g.add(appr);

    this.scene.add(g);
    this.spillway = g;
  }

  // ======================= 下游构筑物 =======================
  _buildDownstream() {
    const concrete = new THREE.MeshStandardMaterial({ map: FX.concreteTexture(), roughness: 0.84, metalness: 0.05 });
    const metal = new THREE.MeshStandardMaterial({ color: '#3d5265', roughness: 0.45, metalness: 0.8 });
    const wallMat = new THREE.MeshStandardMaterial({ color: '#93a3b0', roughness: 0.75, metalness: 0.08 });
    const glow = new THREE.MeshBasicMaterial({ color: 0xc8a97e, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
    const winMat = new THREE.MeshBasicMaterial({ color: 0xe2d0b6, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false });

    const placed = (x, z, yOff) => {
      const y = this.terrainHeight(x, z) + (yOff || 0);
      return { x, y, z };
    };

    // 坝后电站（2×1250kW）
    {
      const p = placed(-150, 240, 0);
      const grp = new THREE.Group();
      grp.position.set(p.x, p.y, p.z);
      const hall = new THREE.Mesh(new THREE.BoxGeometry(40, 15, 26), wallMat);
      hall.position.y = 7.5;
      hall.castShadow = true;
      hall.receiveShadow = true;
      grp.add(hall);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(42, 1.2, 28), new THREE.MeshStandardMaterial({ color: '#26405a', roughness: 0.55, metalness: 0.35 }));
      roof.position.y = 15.6;
      grp.add(roof);
      for (let i = 0; i < 5; i += 1) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.2, 0.2), winMat);
        win.position.set(-14 + i * 7, 10.5, 13.1);
        grp.add(win);
      }
      // 两台机组尾水管
      [-10, 10].forEach((dx) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 46, 12), metal);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(dx, 3.4, -34);
        grp.add(pipe);
      });
      // 升压站
      const yard = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 16), new THREE.MeshStandardMaterial({ color: '#3a4a58', roughness: 0.9 }));
      yard.position.set(28, 0.3, -10);
      grp.add(yard);
      [-6, 0, 6].forEach((dx) => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.2, 2.6), metal);
        box.position.set(28 + dx, 2.4, -10);
        box.castShadow = true;
        grp.add(box);
        const g = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.25, 2.9), glow);
        g.position.set(28 + dx, 4.6, -10);
        grp.add(g);
      });
      this.scene.add(grp);
      this.powerhouse = grp;
    }

    // 管理房
    {
      const p = placed(170, 270, 0);
      const grp = new THREE.Group();
      grp.position.set(p.x, p.y, p.z);
      const b = new THREE.Mesh(new THREE.BoxGeometry(28, 10, 18), wallMat);
      b.position.y = 5;
      b.castShadow = true;
      b.receiveShadow = true;
      grp.add(b);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(30, 1, 20), new THREE.MeshStandardMaterial({ color: '#1f3d55', roughness: 0.7, metalness: 0.2 }));
      roof.position.y = 10.5;
      grp.add(roof);
      for (let i = 0; i < 6; i += 1) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2, 0.2), winMat);
        win.position.set(-10 + i * 4, 6.4, 9.1);
        grp.add(win);
      }
      this.scene.add(grp);
      this.management = grp;
    }

    // 水文站（近库岸高处）
    {
      const p = placed(470, -170, 0);
      const grp = new THREE.Group();
      grp.position.set(p.x, p.y, p.z);
      const b = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 9), wallMat);
      b.position.y = 3;
      b.castShadow = true;
      grp.add(b);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.7, 10.4), new THREE.MeshStandardMaterial({ color: '#22405c', roughness: 0.6 }));
      roof.position.y = 6.4;
      grp.add(roof);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 12, 6), metal);
      mast.position.set(4, 12, 3);
      grp.add(mast);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), glow);
      beacon.position.set(4, 18.2, 3);
      grp.add(beacon);
      this.scene.add(grp);
      this.hydroStation = grp;
    }

    // 量水堰
    {
      const p = placed(-70, 330, 0);
      const grp = new THREE.Group();
      grp.position.set(p.x, p.y, p.z);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(18, 2.6, 3.2), concrete);
      wall.position.y = 1.3;
      wall.castShadow = true;
      grp.add(wall);
      const notch = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.6, 3.4), new THREE.MeshStandardMaterial({ color: '#0c1b26', roughness: 1 }));
      notch.position.set(0, 1.9, 0);
      grp.add(notch);
      const w = new THREE.Mesh(new THREE.PlaneGeometry(18, 20), FX.createWaterMaterial({ shallow: '#12607c', deep: '#08283a', wave: 0.5, opacity: 0.85 }));
      w.rotation.x = -Math.PI / 2;
      w.position.set(0, 0.1, 12);
      grp.add(w);
      this.scene.add(grp);
      this.weir = grp;
    }

    // 输水洞进口塔
    {
      const grp = new THREE.Group();
      grp.position.set(210, 0, -40);
      const tower = new THREE.Mesh(new THREE.BoxGeometry(12, 14, 12), concrete);
      tower.position.y = 40;
      tower.castShadow = true;
      grp.add(tower);
      const top = new THREE.Mesh(new THREE.BoxGeometry(14, 1.6, 14), concrete);
      top.position.y = 47.2;
      grp.add(top);
      const glowBand = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.3, 12.4), glow);
      glowBand.position.y = 46.2;
      grp.add(glowBand);
      // 拦污栅
      for (let i = 0; i < 6; i += 1) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 9, 0.24), metal);
        bar.position.set(-5 + i * 2, 41.5, -6.2);
        grp.add(bar);
      }
      // 工作桥
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 34), concrete);
      bridge.position.set(0, 48.4, 10);
      grp.add(bridge);
      grp.children.forEach((c) => { c.receiveShadow = true; });
      this.scene.add(grp);
      this.intake = grp;
    }

    // 输水洞出口
    {
      const p = placed(225, 150, 0);
      const grp = new THREE.Group();
      grp.position.set(p.x, p.y, p.z);
      const portal = new THREE.Mesh(new THREE.BoxGeometry(12, 8, 8), concrete);
      portal.position.y = 4;
      portal.castShadow = true;
      grp.add(portal);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 9, 14), new THREE.MeshStandardMaterial({ color: '#07131d', roughness: 1 }));
      hole.rotation.x = Math.PI / 2;
      hole.position.set(0, 3.4, 3.4);
      grp.add(hole);
      [-7.4, 7.4].forEach((dx) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(2, 5, 12), concrete);
        wing.position.set(dx, 2.5, 5);
        grp.add(wing);
      });
      this.scene.add(grp);
      this.outlet = grp;
    }

    // 副坝（右岸，较低）
    {
      const grp = new THREE.Group();
      grp.position.set(620, 0, 40);
      const auxTex = FX.grassTexture();
      auxTex.repeat.set(1, 1);
      const grass2 = new THREE.MeshStandardMaterial({ map: auxTex, roughness: 0.95, side: THREE.DoubleSide });
      const q1 = this._quad([-80, 45.6, -4], [80, 45.6, -4], [80, 0, -74], [-80, 0, -74], grass2, 16, 10, 'aux-up');
      const q2 = this._quad([-80, 45.6, 4], [80, 45.6, 4], [80, 0, 64], [-80, 0, 64], grass2, 16, 10, 'aux-down');
      const top = new THREE.Mesh(new THREE.BoxGeometry(160, 0.6, 8), new THREE.MeshStandardMaterial({ map: FX.asphaltTexture(), roughness: 0.9 }));
      top.position.y = 45.6;
      grp.add(q1);
      grp.add(q2);
      grp.add(top);
      grp.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
      this.scene.add(grp);
      this.auxDam = grp;
    }
  }

  // ======================= 植被 =======================
  _buildTrees() {
    const count = this.lowTier ? 90 : 190;
    const trunkGeo = new THREE.CylinderGeometry(0.45, 0.7, 4.2, 5);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#3d3227', roughness: 1 });
    const crownGeo = new THREE.ConeGeometry(3.4, 9.5, 6);
    const crownMat = new THREE.MeshStandardMaterial({ color: '#2f6b4c', roughness: 0.95, flatShading: true });
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, count);
    crowns.castShadow = true;
    const r = rnd(5201314);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    let n = 0;
    let guard = 0;
    while (n < count && guard < count * 30) {
      guard += 1;
      const x = (r() - 0.5) * 1900;
      const z = (r() - 0.5) * 1900;
      const ax = Math.abs(x);
      if (ax < 290 && Math.abs(z) < 190) continue;           // 坝体与近坝区不种树
      if (Math.abs(x - SPILL_X) < 120 && z > -160 && z < 160) continue;
      if (z < 0 && ax < 430) continue;                        // 库区水面内不种
      const h = this.terrainHeight(x, z);
      if (h < 2.5) continue;
      const scale = 0.65 + r() * 0.95;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * Math.PI * 2);
      s.set(scale, scale * (0.85 + r() * 0.4), scale);
      m.compose(new THREE.Vector3(x, h + 2.1 * scale, z), q, s);
      trunks.setMatrixAt(n, m);
      m.compose(new THREE.Vector3(x, h + 7.4 * scale, z), q, s);
      crowns.setMatrixAt(n, m);
      n += 1;
    }
    trunks.count = n;
    crowns.count = n;
    this.scene.add(trunks);
    this.scene.add(crowns);
    this.trees = [trunks, crowns];
  }

  // ======================= 道路 =======================
  _buildRoads() {
    const mat = new THREE.MeshStandardMaterial({ map: FX.asphaltTexture(), roughness: 0.92, metalness: 0.04, side: THREE.DoubleSide });
    const pts = [];
    const path = [
      [250, CREST_Y - 0.5, 6], [300, 40, 40], [330, 30, 90], [300, 18, 150],
      [250, 10, 200], [200, 4, 245], [170, 2, 268],
    ];
    path.forEach((p) => { pts.push(new THREE.Vector3(p[0], p[1], p[2])); });
    const curve = new THREE.CatmullRomCurve3(pts);
    const samples = curve.getPoints(60);
    const verts = [];
    const uvs = [];
    const width = 7;
    for (let i = 0; i < samples.length - 1; i += 1) {
      const a = samples[i];
      const b = samples[i + 1];
      const dir = b.clone().sub(a);
      dir.y = 0;
      dir.normalize();
      const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(width / 2);
      const a1 = a.clone().add(side);
      const a2 = a.clone().sub(side);
      const b1 = b.clone().add(side);
      const b2 = b.clone().sub(side);
      verts.push(a1.x, a1.y, a1.z, b1.x, b1.y, b1.z, b2.x, b2.y, b2.z);
      verts.push(a1.x, a1.y, a1.z, b2.x, b2.y, b2.z, a2.x, a2.y, a2.z);
      const v0 = i / samples.length;
      const v1 = (i + 1) / samples.length;
      uvs.push(0, v0, 1, v1, 1, v1, 0, v0, 1, v1, 0, v1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.computeVertexNormals();
    const road = new THREE.Mesh(g, mat);
    road.receiveShadow = true;
    this.scene.add(road);
    this.accessRoad = road;

    const lineMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.42 });
    [0.3, -0.3].forEach((off) => {
      const linePts = samples.map((p) => {
        const dir = new THREE.Vector3(1, 0, 0);
        return new THREE.Vector3(p.x + off, p.y + 0.22, p.z);
      });
      const lg = new THREE.BufferGeometry().setFromPoints(linePts);
      this.scene.add(new THREE.Line(lg, lineMat));
    });
  }

  // ======================= 图层：地标 / 监测点 / 病害 / 扫描 =======================
  _buildLandmarkLayer() {
    const g = new THREE.Group();
    g.name = 'landmarks';
    this.scene.add(g);
    this.layers.landmark = g;
    this.lmItems = [];
    this.lmPickables = [];
  }

  _buildMonitorLayer() {
    const g = new THREE.Group();
    g.name = 'monitors';
    const geo = new THREE.CylinderGeometry(0.42, 0.5, 4.2, 6);
    const mat = new THREE.MeshStandardMaterial({ color: '#2d6b8a', roughness: 0.5, metalness: 0.55, emissive: 0x0b3a4d, emissiveIntensity: 0.9 });
    const spots = [];
    for (let x = -240; x <= 240; x += 60) spots.push([x, CREST_Y + 2.2, 3.2]);
    for (let x = -240; x <= 240; x += 80) spots.push([x, BERM_Y + 2.3, (BERM_Z0 + DOWN_Z0) / 2]);
    for (let x = -240; x <= 240; x += 120) spots.push([x, 2.4, TOE_DOWN_Z - 2]);
    const inst = new THREE.InstancedMesh(geo, mat, spots.length);
    const m4 = new THREE.Matrix4();
    spots.forEach((p, i) => {
      m4.makeTranslation(p[0], p[1], p[2]);
      inst.setMatrixAt(i, m4);
    });
    inst.name = 'monitor-inst';
    g.add(inst);
    const headGeo = new THREE.SphereGeometry(0.55, 8, 6);
    const headMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const heads = new THREE.InstancedMesh(headGeo, headMat, spots.length);
    spots.forEach((p, i) => {
      m4.makeTranslation(p[0], p[1] + 2.4, p[2]);
      heads.setMatrixAt(i, m4);
    });
    g.add(heads);
    this.scene.add(g);
    this.layers.monitor = g;
    this.monitorMesh = inst;
    this.monitorCount = spots.length;
  }

  _buildDefectLayer() {
    const g = new THREE.Group();
    g.name = 'defects';
    this.scene.add(g);
    this.layers.defect = g;
    this.defectGroup = g;

    // 选中光柱
    const beamGeo = new THREE.CylinderGeometry(0.5, 0.9, 46, 8, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.visible = false;
    beam.name = 'defect-beam';
    g.add(beam);
    this.defectBeam = beam;
  }

  _buildScan() {
    const g = new THREE.Group();
    g.name = 'scan';
    const mat = FX.createScanMaterial();
    this.scanMat = mat;
    const band = new THREE.Mesh(new THREE.PlaneGeometry(16, 92, 1, 16), mat);
    band.rotation.y = Math.PI / 2;
    band.position.set(-320, 18, -8);
    band.visible = false;
    g.add(band);
    this.scanBand = band;

    const mat2 = FX.createScanMaterial();
    mat2.uniforms.uColor.value = new THREE.Color('#67e8f9');
    const trail = new THREE.Mesh(new THREE.PlaneGeometry(34, 92, 1, 8), mat2);
    trail.rotation.y = Math.PI / 2;
    trail.position.set(-340, 18, -8);
    trail.visible = false;
    g.add(trail);
    this.scanTrail = trail;
    this.scanTrailMat = mat2;
    this.scene.add(g);
    this.scanGroup = g;
  }

  // ======================= 地标数据 =======================
  enuToWorld(enu) {
    return new THREE.Vector3(enu[0], enu[2], -enu[1]);
  }

  _anchorOf(lm) {
    const a = ANCHORS[lm.code];
    if (a) return new THREE.Vector3(a.x, a.y, a.z);
    const lon0 = 110.12;
    const lat0 = 29.118;
    const east = (lm.lon - lon0) * 111320 * Math.cos((lat0 * Math.PI) / 180);
    const north = (lm.lat - lat0) * 110540;
    const y = Math.max((lm.elev || BASE_ELEV) - BASE_ELEV, this.terrainHeight(east, -north) + 2);
    return new THREE.Vector3(east, y, -north);
  }

  _clearGroup(group) {
    if (!group) return;
    const removed = group.children.slice();
    removed.forEach((c) => {
      group.remove(c);
      if (c.element && c.element.parentNode) c.element.parentNode.removeChild(c.element);
      if (c.traverse) {
        c.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            mats.forEach((mm) => {
              if (mm.map && mm.map.dispose) mm.map.dispose();
              mm.dispose();
            });
          }
        });
      }
    });
  }

  setLandmarks(list) {
    this.landmarks = list || [];
    this._clearGroup(this.layers.landmark);
    this.lmPickables = [];
    this.lmItems = [];
    this.lmByCode = new Map();
    this.landmarks.forEach((lm) => {
      const pos = this._anchorOf(lm);
      const color = STATUS_COLOR[lm.status] || '#22d3ee';
      const grp = new THREE.Group();
      grp.position.copy(pos);
      grp.userData.code = lm.code;
      grp.userData.landmark = lm;

      const halo = this._makeSprite(color, 26);
      halo.position.y = 2;
      grp.add(halo);

      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(2.6, 0),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.95 }),
      );
      core.position.y = 2;
      core.userData.code = lm.code;
      core.userData.type = 'landmark';
      grp.add(core);

      const ringGeo = new THREE.RingGeometry(3.2, 3.8, 28);
      ringGeo.rotateX(-Math.PI / 2);
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.7, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
      ring.position.y = 0.4;
      grp.add(ring);

      const el = document.createElement('div');
      el.className = 'twin-lm-label' + (lm.status === 'OFFLINE' ? ' is-offline' : '');
      el.style.setProperty('--lm-color', color);
      el.innerHTML = '<i class="twin-lm-dot"></i><span>' + lm.name + '</span>';
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectLandmark(lm.code, true);
        if (this.cb.onSelectLandmark) this.cb.onSelectLandmark(lm);
      });
      const label = new CSS2DObject(el);
      label.position.set(0, 9, 0);
      grp.add(label);

      this.layers.landmark.add(grp);
      this.lmItems.push({ lm, group: grp, core, ring, halo, label, pos });
      this.lmByCode.set(lm.code, this.lmItems[this.lmItems.length - 1]);
      this.lmPickables.push(core);
      this.lmPickables.push(halo);
    });
  }

  _makeSprite(color, size) {
    const tex = FX.circleTexture();
    const mat = new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(color), transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(size, size, 1);
    return sp;
  }

  // ======================= 病害数据 =======================
  setDefects(list) {
    this._clearGroup(this.defectGroup);
    this.defectGroup = this.layers.defect;
    // 重建光柱（被清空）
    const beamGeo = new THREE.CylinderGeometry(0.5, 0.9, 46, 8, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.defectBeam = new THREE.Mesh(beamGeo, beamMat);
    this.defectBeam.visible = false;
    this.defectGroup.add(this.defectBeam);

    this.defectList = (list || []).map((d, i) => {
      const world = this.enuToWorld(d.enu || [0, 0, 0]);
      const n = d.normal || [0, 1, 0];
      const normalW = new THREE.Vector3(n[0], n[2], -n[1]).normalize();
      return Object.assign({}, d, { world, normalW, phase: (i * 0.37) % 1, lit: false, index: i });
    });
    this.defectById = new Map(this.defectList.map((d) => [d.id, d]));
    if (!this.defectList.length) return;

    const n = this.defectList.length;
    const ringGeo = new THREE.RingGeometry(1.55, 2.15, 30);
    this.ringMat = FX.createPulseRingMaterial();
    const phase = new Float32Array(n);
    const colors = new Float32Array(n * 3);
    const sp = new Float32Array(n);
    const color = new THREE.Color();
    this.defectList.forEach((d, i) => {
      phase[i] = d.phase;
      color.set(LEVEL_COLOR[d.level] || '#22d3ee');
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      sp[i] = d.category === 'SP' ? 1 : 0;
    });
    const ringMesh = new THREE.InstancedMesh(ringGeo, this.ringMat, n);
    ringMesh.geometry.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phase, 1));
    ringMesh.geometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
    ringMesh.geometry.setAttribute('aSp', new THREE.InstancedBufferAttribute(sp, 1));
    ringMesh.frustumCulled = false;
    ringMesh.name = 'defect-rings';
    this.defectGroup.add(ringMesh);
    this.ringMesh = ringMesh;
    this.ringColorAttr = ringMesh.geometry.getAttribute('aColor');
    this.ringBaseColors = colors.slice();

    // 光点（Points）
    const dotPos = new Float32Array(n * 3);
    const dotCol = new Float32Array(n * 3);
    this.defectList.forEach((d, i) => {
      const p = d.world.clone().addScaledVector(d.normalW, 0.6);
      dotPos[i * 3] = p.x;
      dotPos[i * 3 + 1] = p.y;
      dotPos[i * 3 + 2] = p.z;
      color.set(LEVEL_COLOR[d.level] || '#22d3ee');
      dotCol[i * 3] = color.r;
      dotCol[i * 3 + 1] = color.g;
      dotCol[i * 3 + 2] = color.b;
    });
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
    dotGeo.setAttribute('color', new THREE.BufferAttribute(dotCol, 3));
    const dotMat = new THREE.PointsMaterial({
      size: 11, map: FX.circleTexture(), vertexColors: true, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, opacity: 0.95,
    });
    const points = new THREE.Points(dotGeo, dotMat);
    points.frustumCulled = false;
    this.defectGroup.add(points);
    this.dotPoints = points;
    this.dotGeometry = dotGeo;
    this.dotBaseColors = dotCol.slice();

    // 病害贴花
    this.patchList = [];
    const patchMats = {};
    const getPatchMat = (cat) => {
      if (!patchMats[cat]) {
        patchMats[cat] = new THREE.MeshBasicMaterial({
          map: FX.defectPatchTexture(cat), transparent: true, opacity: 0.88,
          depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
        });
      }
      return patchMats[cat];
    };
    this.defectList.forEach((d) => {
      const decal = d.decal || { width: 6, height: 2.4, rotation: 0 };
      const w = Math.min(14, Math.max(1.6, decal.width || 6));
      const h = Math.min(14, Math.max(1.2, decal.height || 2.4));
      const geo = new THREE.PlaneGeometry(w, h);
      const mesh = new THREE.Mesh(geo, getPatchMat(d.category));
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalW);
      const spin = new THREE.Quaternion().setFromAxisAngle(d.normalW, decal.rotation || 0);
      mesh.quaternion.copy(spin).multiply(q);
      mesh.position.copy(d.world).addScaledVector(d.normalW, 0.14);
      mesh.renderOrder = 6;
      mesh.userData.defectId = d.id;
      this.defectGroup.add(mesh);
      this.patchList.push(mesh);
    });

    // 大号拾取球（透明不可见，扩大点击热区）
    const pickGeo = new THREE.SphereGeometry(7, 8, 6);
    const pickMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    const pickMesh = new THREE.InstancedMesh(pickGeo, pickMat, n);
    const m4 = new THREE.Matrix4();
    this.defectList.forEach((d, i) => {
      m4.makeTranslation(d.world.x, d.world.y, d.world.z);
      pickMesh.setMatrixAt(i, m4);
    });
    pickMesh.frustumCulled = false;
    this.defectGroup.add(pickMesh);
    this.pickMesh = pickMesh;

    // 每处病害增加一根微弱光柱，增强三维定位感
    this.defectBeams = [];
    this.defectList.forEach((d) => {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.9, 22, 8, 1, true),
        new THREE.MeshBasicMaterial({
          color: LEVEL_COLOR[d.level] || '#22d3ee',
          transparent: true,
          opacity: 0.20,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      beam.position.copy(d.world).add(new THREE.Vector3(0, 11, 0));
      this.defectGroup.add(beam);
      this.defectBeams.push(beam);
    });

    // 每处病害保留一个可直接悬浮/点击的标签，避免小光点难以命中
    this.defectLabels = [];
    this.defectList.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'twin-defect-label';
      btn.style.setProperty('--level-color', LEVEL_COLOR[d.level] || '#22d3ee');
      btn.setAttribute('aria-label', d.code || d.category || '病害');
      btn.innerHTML = '<i class="twin-pin"><img class="twin-pin-img" src="' + defectPinForLevel(d.level) + '" alt=""><span></span></i><b>' + (d.code || d.category || '病害') + '</b>';
      btn.addEventListener('pointerenter', (ev) => {
        if (this.cb.onHoverDefect) this.cb.onHoverDefect(d, { x: ev.clientX, y: ev.clientY });
      });
      btn.addEventListener('pointerleave', () => {
        if (this.cb.onHoverDefect) this.cb.onHoverDefect(null, null);
      });
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (this.cb.onSelectDefect) this.cb.onSelectDefect(d.id, d);
      });
      const label = new CSS2DObject(btn);
      label.position.copy(d.world).addScaledVector(d.normalW, 2.4);
      this.defectGroup.add(label);
      this.defectLabels.push(label);
    });

    this._updateRings(performance.now() * 0.001, true);
  }

  _updateRings(t, force) {
    if (!this.ringMesh || !this.defectList) return;
    const quat = this.camera.quaternion;
    const m4 = new THREE.Matrix4();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    for (let i = 0; i < this.defectList.length; i += 1) {
      const d = this.defectList[i];
      p.copy(d.world).addScaledVector(d.normalW, 0.8);
      let scale = 1 + 0.2 * Math.sin(t * 2.4 + d.phase * 6.283);
      if (d.id === this.selectedDefectId) scale *= 1.5;
      if (this.thermal && d.category === 'SP') scale *= 1.6;
      if (d.lit) scale *= 1.18;
      s.set(scale, scale, scale);
      m4.compose(p, quat, s);
      this.ringMesh.setMatrixAt(i, m4);
    }
    this.ringMesh.instanceMatrix.needsUpdate = true;
    if (force) this.ringMesh.instanceMatrix.needsUpdate = true;
    this.ringMat.uniforms.uTime.value = t;
    if (this.defectBeams) {
      this.defectBeams.forEach((b, i) => {
        b.material.opacity = 0.10 + 0.13 * (0.5 + 0.5 * Math.sin(t * 1.8 + i * 0.8));
      });
    }
  }

  _setRingLit(d, lit) {
    if (!this.ringColorAttr) return;
    const i = d.index;
    const c = new THREE.Color();
    if (lit) c.set('#ffffff');
    else c.set(LEVEL_COLOR[d.level] || '#22d3ee');
    this.ringColorAttr.setXYZ(i, c.r, c.g, c.b);
    this.ringColorAttr.needsUpdate = true;
  }

  // ======================= 选择 / 聚焦 =======================
  getDefect(id) {
    return this.defectById ? this.defectById.get(id) : null;
  }

  selectDefect(id, opts) {
    const o = opts || {};
    const d = this.getDefect(id);
    if (!d) return;
    this.selectedDefectId = id;
    this.selectedLandmarkCode = null;
    this.defectBeam.visible = true;
    this.defectBeam.position.copy(d.world).add(new THREE.Vector3(0, 24, 0));
    if (this.selectedDefectLabel) {
      this.defectGroup.remove(this.selectedDefectLabel);
      if (this.selectedDefectLabel.element && this.selectedDefectLabel.element.parentNode) {
        this.selectedDefectLabel.element.parentNode.removeChild(this.selectedDefectLabel.element);
      }
      this.selectedDefectLabel = null;
    }
    const el = document.createElement('div');
    el.className = 'twin-defect-label';
    el.style.setProperty('--lv-color', LEVEL_COLOR[d.level] || '#22d3ee');
    el.innerHTML = '<i class="twin-pin"><img class="twin-pin-img" src="' + defectPinForLevel(d.level) + '" alt=""></i><b>' + (d.code || '') + '</b><em>' + (CATEGORY_NAME[d.category] || d.category) + ' · ' + (LEVEL_NAME[d.level] || d.level) + '</em>';
    const label = new CSS2DObject(el);
    label.position.copy(d.world).add(new THREE.Vector3(0, 6, 0));
    this.defectGroup.add(label);
    this.selectedDefectLabel = label;
    if (o.focus !== false) this.focusDefect(id);
  }

  clearDefectSelection() {
    this.selectedDefectId = null;
    if (this.defectBeam) this.defectBeam.visible = false;
    if (this.selectedDefectLabel) {
      this.defectGroup.remove(this.selectedDefectLabel);
      if (this.selectedDefectLabel.element && this.selectedDefectLabel.element.parentNode) {
        this.selectedDefectLabel.element.parentNode.removeChild(this.selectedDefectLabel.element);
      }
      this.selectedDefectLabel = null;
    }
  }

  focusDefect(id) {
    const d = this.getDefect(id);
    if (!d) return;
    const target = d.world.clone().addScaledVector(d.normalW, 2);
    const offset = d.normalW.clone().multiplyScalar(34).add(new THREE.Vector3(6, 20, 0));
    const pos = target.clone().add(offset);
    pos.y = Math.max(pos.y, this.terrainHeight(pos.x, pos.z) + 6);
    this.tweenCamera(pos, target, 950);
  }

  selectLandmark(code, focus) {
    const item = this.lmByCode ? this.lmByCode.get(code) : null;
    if (!item) return;
    this.selectedLandmarkCode = code;
    this.lmItems.forEach((it) => {
      const on = it.lm.code === code;
      if (it.core && it.core.material) it.core.material.opacity = on ? 1 : 0.9;
      if (it.ring) it.ring.material.opacity = on ? 1 : 0.7;
      if (it.element) it.element.classList.toggle('is-active', on);
      if (it.label && it.label.element) it.label.element.classList.toggle('is-active', on);
      if (it.halo) it.halo.scale.setScalar(on ? 34 : 26);
    });
    if (focus) this.focusLandmark(code);
  }

  focusLandmark(code) {
    const item = this.lmByCode ? this.lmByCode.get(code) : null;
    if (!item) return;
    const target = item.pos.clone().add(new THREE.Vector3(0, 8, 0));
    const big = ['LM-QH-DB-01', 'LM-QH-DB-02', 'LM-QH-DL-01', 'LM-QH-YH-01'].indexOf(code) >= 0;
    const dist = big ? 210 : 78;
    const dir = new THREE.Vector3(0.45, big ? 0.62 : 0.5, 0.72).normalize();
    const pos = target.clone().addScaledVector(dir, dist);
    pos.y = Math.max(pos.y, this.terrainHeight(pos.x, pos.z) + 8);
    this.tweenCamera(pos, target, 900);
  }

  tweenCamera(pos, target, duration) {
    this.tween = {
      p0: this.camera.position.clone(),
      p1: pos.clone(),
      t0: this.controls.target.clone(),
      t1: target.clone(),
      start: performance.now(),
      dur: duration || 900,
    };
    this.controls.enabled = false;
  }

  _updateTween(now) {
    if (!this.tween) return;
    const k = Math.min(1, (now - this.tween.start) / this.tween.dur);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    this.camera.position.lerpVectors(this.tween.p0, this.tween.p1, e);
    this.controls.target.lerpVectors(this.tween.t0, this.tween.t1, e);
    this.camera.lookAt(this.controls.target);
    if (k >= 1) {
      this.tween = null;
      this.controls.enabled = true;
      this.controls.update();
    }
  }

  resetView() {
    this.clearDefectSelection();
    this.selectedLandmarkCode = null;
    if (this.lmItems) {
      this.lmItems.forEach((it) => {
        if (it.core && it.core.material) it.core.material.opacity = 0.95;
        if (it.ring) it.ring.material.opacity = 0.7;
        if (it.halo) it.halo.scale.setScalar(26);
        if (it.label && it.label.element) it.label.element.classList.remove('is-active');
      });
    }
    this.tweenCamera(new THREE.Vector3(380, 260, 560), new THREE.Vector3(0, 22, 0), 1000);
  }

  // ======================= 图层 / 模式 =======================
  setLayer(name, visible) {
    this.layerVisible[name] = visible;
    if (name === 'water') {
      if (this.water) this.water.visible = visible;
      if (this.poolWater) this.poolWater.visible = visible;
      return;
    }
    const g = this.layers[name];
    if (g) g.visible = visible;
  }

  setBloom(on) {
    this.bloomEnabled = !!on;
  }

  setThermal(on) {
    this.thermal = !!on;
    if (this.ringMat) this.ringMat.uniforms.uThermal.value = on ? 1 : 0;
    const fogHex = on ? 0x0a0508 : 0x061a2c;
    const bgHex = on ? 0x08040a : 0x04121f;
    if (this.scene.fog) this.scene.fog.color.setHex(fogHex);
    if (this.scene.background) this.scene.background.setHex(bgHex);
    if (this.waterMat) {
      this.waterMat.uniforms.uDeep.value.set(on ? '#0d0508' : '#072a45');
      this.waterMat.uniforms.uShallow.value.set(on ? '#2a0d12' : '#0e5f86');
      this.waterMat.uniforms.uSky.value.set(on ? '#5a1f28' : '#7fd4f0');
    }
    if (this.poolWaterMat) {
      this.poolWaterMat.uniforms.uDeep.value.set(on ? '#1a0a06' : '#0a2b3d');
      this.poolWaterMat.uniforms.uShallow.value.set(on ? '#38140c' : '#1a6f8c');
    }
    if (this.sun) this.sun.intensity = on ? 0.75 : 2.0;
    if (this.hemi) this.hemi.intensity = on ? 0.35 : 0.72;
    if (this.sky && this.sky.material && this.sky.material.uniforms) {
      this.sky.material.uniforms.uTop.value.set(on ? '#0a0306' : '#03101d');
      this.sky.material.uniforms.uMid.value.set(on ? '#1a0a10' : '#0a2338');
      this.sky.material.uniforms.uHorizon.value.set(on ? '#2c1014' : '#123a52');
    }
    this.renderer.toneMappingExposure = on ? 1.3 : 1.08;
    // 突出渗漏/渗水病类，压暗其他
    if (this.dotGeometry && this.defectList) {
      const attr = this.dotGeometry.getAttribute('color');
      const c = new THREE.Color();
      this.defectList.forEach((d, i) => {
        if (on) {
          if (d.category === 'SP') c.set('#ff7a3d');
          else c.set('#1b3346');
        } else {
          c.set(LEVEL_COLOR[d.level] || '#22d3ee');
        }
        attr.setXYZ(i, c.r, c.g, c.b);
      });
      attr.needsUpdate = true;
    }
    if (this.defectList) this.defectList.forEach((d) => { if (d.lit) this._setRingLit(d, true); });
  }

  // ======================= 扫描巡检 =======================
  startScan() {
    if (this.scan) return false;
    if (!this.defectList || !this.defectList.length) return false;
    this.defectList.forEach((d) => { d.lit = false; });
    if (this.ringColorAttr) {
      const c = new THREE.Color();
      this.defectList.forEach((d) => {
        c.set(LEVEL_COLOR[d.level] || '#22d3ee');
        this.ringColorAttr.setXYZ(d.index, c.r, c.g, c.b);
      });
      this.ringColorAttr.needsUpdate = true;
    }
    this.scan = { t0: performance.now(), dur: 5200, lit: 0 };
    this.scanBand.visible = true;
    this.scanTrail.visible = true;
    return true;
  }

  _updateScan(now) {
    if (!this.scan) return;
    const k = (now - this.scan.t0) / this.scan.dur;
    const x = -300 + 620 * Math.min(k, 1);
    this.scanBand.position.x = x;
    this.scanTrail.position.x = x - 16;
    this.scanMat.uniforms.uTime.value = now * 0.001;
    this.scanTrailMat.uniforms.uTime.value = now * 0.001 + 2.0;
    this.defectList.forEach((d) => {
      if (!d.lit && Math.abs(d.world.x - x) < 15) {
        d.lit = true;
        this.scan.lit += 1;
        this._setRingLit(d, true);
        if (this.cb.onScanHit) this.cb.onScanHit(d, this.scan.lit);
      }
    });
    if (k >= 1) {
      const n = this.scan.lit;
      this.scanBand.visible = false;
      this.scanTrail.visible = false;
      this.scan = null;
      if (this.cb.onScanComplete) this.cb.onScanComplete(n);
    }
  }

  // ======================= 事件 / 拾取 =======================
  _bindEvents() {
    const dom = this.renderer.domElement;
    this._onDown = (e) => {
      this._pointerDown = { x: e.clientX, y: e.clientY };
    };
    this._onUp = (e) => {
      if (!this._pointerDown) return;
      const dx = e.clientX - this._pointerDown.x;
      const dy = e.clientY - this._pointerDown.y;
      this._pointerDown = null;
      if (Math.hypot(dx, dy) > 6) return;   // 拖拽旋转不触发拾取
      this._pick(e);
    };
    dom.addEventListener('pointerdown', this._onDown);
    dom.addEventListener('pointerup', this._onUp);
    this._onMove = (e) => {
      if (this._disposed || e.buttons) return;
      const now = performance.now();
      if (now - this._hoverAt < 60) return;
      this._hoverAt = now;
      const d = this._defectAt(e);
      const id = d ? d.id : null;
      if (id === this._hoverDefectId) return;
      this._hoverDefectId = id;
      if (this.cb.onHoverDefect) this.cb.onHoverDefect(d, { x: e.clientX, y: e.clientY });
    };
    this._onLeave = () => {
      if (this._hoverDefectId === null) return;
      this._hoverDefectId = null;
      if (this.cb.onHoverDefect) this.cb.onHoverDefect(null, null);
    };
    dom.addEventListener('pointermove', this._onMove);
    dom.addEventListener('pointerleave', this._onLeave);

    this._resize = () => {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      if (!w || !h) return;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.labelRenderer.setSize(w, h);
      if (this.composer) this.composer.setSize(w, h);
      this._resizeBloom(w, h);
    };
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(this._resize);
      this._ro.observe(this.container);
    }
    window.addEventListener('resize', this._resize);

    this.renderer.xr.addEventListener('sessionstart', () => this._onXrStart());
    this.renderer.xr.addEventListener('sessionend', () => this._onXrEnd());
    this._resize();
  }

  _defectAt(ev) {
    if (this._disposed || !this.renderer || !this.layerVisible.defect) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this._pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    this._pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    this._raycaster.setFromCamera(this._pointer, this.camera);
    if (this.pickMesh) {
      const hits = this._raycaster.intersectObject(this.pickMesh, false);
      if (hits.length) {
        const d = this.defectList[hits[0].instanceId];
        if (d) return d;
      }
    }
    if (this.patchList && this.patchList.length) {
      const ph = this._raycaster.intersectObjects(this.patchList, false);
      if (ph.length) {
        const id = ph[0].object.userData.defectId;
        const d = this.getDefect(id);
        if (d) return d;
      }
    }
    return null;
  }

  _pick(ev) {
    if (this._disposed) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this._pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    this._pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    this._raycaster.setFromCamera(this._pointer, this.camera);

    // 1) 病害（大号透明拾取球优先）
    if (this.layerVisible.defect) {
      if (this.pickMesh) {
        const hits = this._raycaster.intersectObject(this.pickMesh, false);
        if (hits.length) {
          const d = this.defectList[hits[0].instanceId];
          if (d && this.cb.onSelectDefect) { this.cb.onSelectDefect(d.id, d); return; }
        }
      }
      if (this.patchList && this.patchList.length) {
        const ph = this._raycaster.intersectObjects(this.patchList, false);
        if (ph.length) {
          const id = ph[0].object.userData.defectId;
          const d = this.getDefect(id);
          if (d && this.cb.onSelectDefect) { this.cb.onSelectDefect(id, d); return; }
        }
      }
    }
    // 2) 地标
    if (this.layerVisible.landmark && this.lmPickables.length) {
      const lh = this._raycaster.intersectObjects(this.lmPickables, false);
      if (lh.length) {
        const code = lh[0].object.userData.code;
        const item = this.lmByCode.get(code);
        if (item) {
          this.selectLandmark(code, true);
          if (this.cb.onSelectLandmark) this.cb.onSelectLandmark(item.lm);
          return;
        }
      }
    }
    // 3) 监测点
    if (this.layerVisible.monitor && this.monitorMesh) {
      const mh = this._raycaster.intersectObject(this.monitorMesh, false);
      if (mh.length) {
        const item = this.lmByCode.get('LM-QH-JC-01');
        if (item) {
          this.selectLandmark('LM-QH-JC-01', true);
          if (this.cb.onSelectLandmark) this.cb.onSelectLandmark(item.lm);
        }
        return;
      }
    }
    if (this.cb.onSelectBlank) this.cb.onSelectBlank();
  }

  // ======================= 渲染循环 =======================
  _startLoop() {
    this._tickBind = this._tick.bind(this);
    this._lowFps = 0;
    this.renderer.setAnimationLoop(this._tickBind);
  }

  _tick() {
    if (this._disposed) return;
    this.renderer.info.reset();
    const now = performance.now();
    const t = now * 0.001;
    const dt = this.clock.getDelta();
    if (this.waterMat) this.waterMat.uniforms.uTime.value = t;
    if (this.poolWaterMat) this.poolWaterMat.uniforms.uTime.value = t * 0.9;

    if (this.sky && this.sky.material && this.sky.material.uniforms) this.sky.material.uniforms.uTime.value = t;

    this._updateTween(now);

    if (this.renderer.xr.isPresenting) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (!this.tween) this.controls.update();
    this._updateRings(t);
    this._updateScan(now);

    const ground = this.terrainHeight(this.camera.position.x, this.camera.position.z) + 3;
    if (this.camera.position.y < ground) this.camera.position.y = ground;

    if (this.bloomEnabled && this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
    this._lastStats = {
      calls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
    };

    this._fpsCount += 1;
    this._fpsClock += dt;
    if (this._fpsClock >= 0.5) {
      this.fps = Math.round(this._fpsCount / this._fpsClock);
      this._fpsCount = 0;
      this._fpsClock = 0;
      if (this.cb.onFps) this.cb.onFps(this.fps);
      if (this.fps > 0 && this.fps < 26) {
        this._lowFps += 1;
        if (this._lowFps >= 4) {
          if (this.bloomEnabled) {
            this.setBloom(false);
            if (this.cb.onAutoDowngrade) this.cb.onAutoDowngrade('bloom');
          } else if (this.renderer.getPixelRatio() > 1) {
            this.renderer.setPixelRatio(1);
            this._resize && this._resize();
            if (this.cb.onAutoDowngrade) this.cb.onAutoDowngrade('dpr');
          }
          this._lowFps = 0;
        }
      } else {
        this._lowFps = 0;
      }
    }
  }

  getStats() {
    const s = this._lastStats || { calls: 0, triangles: 0 };
    return { calls: s.calls, triangles: s.triangles, fps: this.fps };
  }

  // ======================= 360 全景抓取 =======================
  /**
   * 从坝区中心用 CubeCamera 抓 6 面 360 环境图，返回 dataURL。
   * 用于 /embed/vr 页面生成“真实三维场景”的桌面全景，而不是程序化贴图。
   */
  async captureCubePanorama(size = 1536, position = null) {
    const renderer = this.renderer;
    if (!renderer) return null;
    const prevSize = renderer.getSize(new THREE.Vector2());
    const prevRatio = renderer.getPixelRatio();
    const prevPos = this.camera.position.clone();
    const prevQuat = this.camera.quaternion.clone();
    const prevTarget = this.controls && this.controls.target ? this.controls.target.clone() : null;
    const prevBg = this.scene.background;
    const prevExposure = renderer.toneMappingExposure;
    const tempLights = [];
    try {
      // 全景抓取使用“白天”光照，避免夜景 cube 图过暗
      renderer.toneMappingExposure = 1.45;
      this.scene.background = new THREE.Color('#8ec9e8');
      const amb = new THREE.AmbientLight(0xffffff, 2.2);
      const hemi = new THREE.HemisphereLight(0xdff3ff, 0x4f7a5a, 2.8);
      this.scene.add(amb); this.scene.add(hemi); tempLights.push(amb, hemi);
    } catch (e) { /* ignore */ }
    try {
      const rt = new THREE.WebGLCubeRenderTarget(size, {
        generateMipmaps: false,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
      });
      const cam = new THREE.CubeCamera(0.5, 5000, rt);
      const pos = position || new THREE.Vector3(0, 92, 520);
      cam.position.copy(pos);
      cam.update(renderer, this.scene);
      const names = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];
      const out = {};
      for (let face = 0; face < 6; face += 1) {
        const buf = new Uint8Array(size * size * 4);
        renderer.readRenderTargetPixels(rt, 0, 0, size, size, buf, face);
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const img = ctx.createImageData(size, size);
        // WebGL 像素原点在左下，ImageData 原点在左上，需要翻转 Y
        for (let y = 0; y < size; y += 1) {
          const src = (size - 1 - y) * size * 4;
          const dst = y * size * 4;
          img.data.set(buf.subarray(src, src + size * 4), dst);
        }
        ctx.putImageData(img, 0, 0);
        out[names[face]] = canvas.toDataURL('image/jpeg', 0.9);
      }
      rt.dispose();
      return out;
    } finally {
      renderer.setPixelRatio(prevRatio);
      renderer.setSize(prevSize.x, prevSize.y, false);
      this.camera.position.copy(prevPos);
      this.camera.quaternion.copy(prevQuat);
      if (this.controls && prevTarget) this.controls.target.copy(prevTarget);
      tempLights.forEach((l) => this.scene.remove(l));
      this.scene.background = prevBg;
      renderer.toneMappingExposure = prevExposure;
      if (this.controls) this.controls.update();
    }
  }

  // ======================= WebXR =======================
  async isVRSupported() {
    if (!navigator.xr || !navigator.xr.isSessionSupported) return false;
    try {
      return await navigator.xr.isSessionSupported('immersive-vr');
    } catch (e) {
      return false;
    }
  }

  async mountVR(hostEl) {
    const supported = await this.isVRSupported();
    if (!supported) return { supported: false };
    const btn = VRButton.createButton(this.renderer);
    btn.classList.add('twin-vr-btn');
    this._vrButton = btn;
    if (hostEl) {
      hostEl.innerHTML = '';
      hostEl.appendChild(btn);
    }
    return { supported: true };
  }

  _onXrStart() {
    this._xrSaved = {
      pos: this.camera.position.clone(),
      quat: this.camera.quaternion.clone(),
      target: this.controls.target.clone(),
      rig: this.rig.position.clone(),
    };
    this.controls.enabled = false;
    this.tween = null;
    this.labelRenderer.domElement.style.display = 'none';
    this.setBloom(false);
    // 站在坝顶中段，正视上游库面
    this.rig.position.set(0, CREST_Y + 1.7, 2);
    this.camera.position.set(0, 0, 0);
    this.camera.quaternion.identity();
    if (this.cb.onXrChange) this.cb.onXrChange(true);
  }

  _onXrEnd() {
    const s = this._xrSaved;
    if (s) {
      this.rig.position.copy(s.rig);
      this.camera.position.copy(s.pos);
      this.camera.quaternion.copy(s.quat);
      this.controls.target.copy(s.target);
    }
    this.controls.enabled = true;
    this.controls.update();
    this.labelRenderer.domElement.style.display = '';
    this.setBloom(true);
    this._xrSaved = null;
    if (this.cb.onXrChange) this.cb.onXrChange(false);
  }

  // ======================= 预设视角 =======================
  setPreset(name) {
    const presets = {
      overview: [new THREE.Vector3(380, 260, 560), new THREE.Vector3(0, 22, 0)],
      upstream: [new THREE.Vector3(0, 150, -560), new THREE.Vector3(0, 35, -80)],
      spillway: [new THREE.Vector3(520, 110, -150), new THREE.Vector3(SPILL_X, 40, 10)],
      downstream: [new THREE.Vector3(60, 120, 400), new THREE.Vector3(0, 24, 40)],
    };
    const p = presets[name] || presets.overview;
    this.tweenCamera(p[0], p[1], 950);
  }

  // ======================= 释放 =======================
  dispose() {
    this._disposed = true;
    if (this.renderer) this.renderer.setAnimationLoop(null);
    if (this._ro) this._ro.disconnect();
    window.removeEventListener('resize', this._resize);
    const dom = this.renderer ? this.renderer.domElement : null;
    if (dom && this._onDown) {
      dom.removeEventListener('pointerdown', this._onDown);
      dom.removeEventListener('pointerup', this._onUp);
      dom.removeEventListener('pointermove', this._onMove);
      dom.removeEventListener('pointerleave', this._onLeave);
    }
    if (this.renderer && this.renderer.xr && this.renderer.xr.getSession && this.renderer.xr.getSession()) {
      try { this.renderer.xr.getSession().end(); } catch (e) { /* ignore */ }
    }
    if (this.labelRenderer && this.labelRenderer.domElement && this.labelRenderer.domElement.parentNode) {
      this.labelRenderer.domElement.parentNode.removeChild(this.labelRenderer.domElement);
    }
    if (this.scene) {
      this.scene.traverse((o) => {
        if (o.geometry && o.geometry.dispose) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((mm) => {
            ['map', 'normalMap', 'emissiveMap', 'alphaMap', 'envMap'].forEach((k) => {
              if (mm[k] && mm[k].dispose) mm[k].dispose();
            });
            if (mm.dispose) mm.dispose();
          });
        }
        if (o.element && o.element.parentNode) o.element.parentNode.removeChild(o.element);
      });
    }
    if (this.composer && this.composer.dispose) this.composer.dispose();
    if (this.controls) this.controls.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      if (dom && dom.parentNode) dom.parentNode.removeChild(dom);
    }
    this.scene = null;
    this.renderer = null;
  }
}

export default DamScene;
