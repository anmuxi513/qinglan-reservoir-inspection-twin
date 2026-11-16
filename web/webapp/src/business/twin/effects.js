// 程序化贴图、天空/水面 Shader、脉冲光环材质与轻量后处理
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';

/** 画布贴图工厂 */
export function canvasTexture(size, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (repeat) tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  return tex;
}

function noise(ctx, size, alpha, count) {
  for (let i = 0; i < count; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1 + Math.random() * 3;
    const g = Math.floor(80 + Math.random() * 120);
    ctx.fillStyle = 'rgba(' + g + ',' + (g + 12) + ',' + (g - 4) + ',' + alpha + ')';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function grassTexture() {
  return canvasTexture(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#223d2c');
    g.addColorStop(0.5, '#1c3527');
    g.addColorStop(1, '#24402e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 0.35, 2400);
    ctx.strokeStyle = 'rgba(120,180,140,0.10)';
    for (let i = 0; i < 90; i += 1) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * s, Math.random() * s);
      ctx.lineTo(Math.random() * s, Math.random() * s);
      ctx.stroke();
    }
  }, [46, 26]);
}

/** 下游坝坡：草皮 + 横向修剪垄 + 排水梗，远看有分层不至于是一整块平板 */
export function damSlopeTexture() {
  return canvasTexture(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#6ba36d');
    g.addColorStop(0.5, '#5d9563');
    g.addColorStop(1, '#4f8455');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 0.28, 2200);
    // 横向草垄
    for (let y = 0; y < s; y += 12) {
      ctx.fillStyle = y % 24 === 0 ? 'rgba(160,215,150,0.06)' : 'rgba(20,50,30,0.08)';
      ctx.fillRect(0, y, s, 3);
    }
    // 竖向排水梗
    for (let x = 0; x < s; x += 64) {
      ctx.fillStyle = 'rgba(150,170,180,0.16)';
      ctx.fillRect(x, 0, 3, s);
    }
  }, [62, 7]);
}

export function riprapTexture() {
  return canvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#5d6a72';
    ctx.fillRect(0, 0, s, s);
    const cols = 8;
    const rows = 5;
    const w = s / cols;
    const h = s / rows;
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const off = y % 2 === 0 ? 0 : w / 2;
        const v = 120 + Math.floor(Math.random() * 40);
        ctx.fillStyle = 'rgb(' + v + ',' + (v + 6) + ',' + (v + 10) + ')';
        ctx.fillRect(x * w + off + 1.5, y * h + 1.5, w - 3, h - 3);
        ctx.strokeStyle = 'rgba(30,44,56,0.85)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x * w + off + 1.5, y * h + 1.5, w - 3, h - 3);
      }
    }
    noise(ctx, s, 0.25, 900);
  }, [40, 30]);
}

export function asphaltTexture() {
  return canvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#26313d';
    ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 0.22, 2000);
    ctx.fillStyle = 'rgba(230,238,250,0.75)';
    for (let x = 0; x < s; x += 64) ctx.fillRect(x, s / 2 - 2, 34, 4);
    ctx.fillStyle = 'rgba(34,211,238,0.16)';
    ctx.fillRect(0, 0, 3, s);
    ctx.fillRect(s - 3, 0, 3, s);
  }, [26, 1]);
}

export function earthTexture() {
  return canvasTexture(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, '#4a3f32');
    g.addColorStop(1, '#392f26');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 0.3, 1800);
  }, [30, 30]);
}

export function concreteTexture() {
  return canvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#8d979f';
    ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 0.2, 1500);
    ctx.strokeStyle = 'rgba(60,72,84,0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, (i * s) / 4);
      ctx.lineTo(s, (i * s) / 4);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(s / 2, 0);
    ctx.lineTo(s / 2, s);
    ctx.stroke();
  }, [8, 8]);
}

export function circleTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 病害贴花贴图（按类别程序化生成，带透明通道） */
export function defectPatchTexture(category) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  ctx.globalCompositeOperation = 'source-over';
  if (category === 'SP') {
    const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 120);
    g.addColorStop(0, 'rgba(56,120,180,0.55)');
    g.addColorStop(0.6, 'rgba(40,90,140,0.28)');
    g.addColorStop(1, 'rgba(24,60,100,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(140,210,255,0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(128, 128, 30 + i * 18, 18 + i * 12, 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (category === 'CR') {
    ctx.strokeStyle = 'rgba(24,20,20,0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(10, 190);
    let x = 10;
    let y = 190;
    while (x < 246) {
      x += 14 + Math.random() * 12;
      y += (Math.random() - 0.5) * 26;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(239,68,68,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (category === 'MS') {
    for (let i = 0; i < 26; i += 1) {
      ctx.fillStyle = 'rgba(' + (150 + Math.random() * 60) + ',' + (70 + Math.random() * 40) + ',40,0.45)';
      ctx.beginPath();
      ctx.arc(40 + Math.random() * 176, 40 + Math.random() * 176, 2 + Math.random() * 9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (category === 'BI') {
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = 'rgba(' + (40 + Math.random() * 50) + ',' + (110 + Math.random() * 80) + ',80,0.35)';
      ctx.beginPath();
      ctx.arc(30 + Math.random() * 196, 30 + Math.random() * 196, 3 + Math.random() * 14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (category === 'SL' || category === 'CS') {
    ctx.strokeStyle = 'rgba(230,200,150,0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.ellipse(128, 128, 40 + i * 20, 26 + i * 14, 0.3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(60,52,44,0.35)';
    ctx.fillRect(78, 78, 100, 100);
  } else if (category === 'JT') {
    ctx.strokeStyle = 'rgba(230,190,90,0.6)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(20, 128);
    ctx.lineTo(236, 128);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 136);
    ctx.lineTo(236, 136);
    ctx.stroke();
  } else {
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 110);
    g.addColorStop(0, 'rgba(250,204,21,0.4)');
    g.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 天空穹顶（渐变 + 太阳光晕 + 星点） */
export function createSky(sunDir) {
  const geo = new THREE.SphereGeometry(2600, 40, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color('#17465d') },
      uMid: { value: new THREE.Color('#2f7691') },
      uHorizon: { value: new THREE.Color('#8bbac4') },
      uSunColor: { value: new THREE.Color('#9ceeff') },
      uSunDir: { value: sunDir.clone().normalize() },
      uTime: { value: 0 },
    },
    vertexShader: [
      'varying vec3 vDir;',
      'void main() {',
      '  vDir = normalize(position);',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}',
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uSunColor;',
      'uniform vec3 uSunDir; uniform float uTime; varying vec3 vDir;',
      'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
      'void main() {',
      '  float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);',
      '  vec3 col = mix(uHorizon, uMid, smoothstep(0.45, 0.62, h));',
      '  col = mix(col, uTop, smoothstep(0.62, 0.95, h));',
      '  float sun = pow(max(dot(normalize(vDir), normalize(uSunDir)), 0.0), 220.0);',
      '  float halo = pow(max(dot(normalize(vDir), normalize(uSunDir)), 0.0), 8.0);',
      '  col += uSunColor * (sun * 1.6 + halo * 0.15);',
      '  vec2 uv = vec2(atan(vDir.z, vDir.x) * 0.1591, asin(clamp(vDir.y, -1.0, 1.0)) * 0.3183);',
      '  float star = step(0.9975, hash(floor(uv * 720.0 + uTime * 0.02)));',
      '  col += vec3(0.6, 0.8, 1.0) * star * smoothstep(0.72, 0.98, h) * 0.28;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'sky';
  return mesh;
}

/** 水面材质：多层波 + 菲涅尔 + 高光条带 */
export function createWaterMaterial(opts) {
  const o = opts || {};
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: true,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(o.deep || '#062a40') },
      uShallow: { value: new THREE.Color(o.shallow || '#0b4860') },
      uSky: { value: new THREE.Color(o.sky || '#5aa8c6') },
      uWave: { value: o.wave === undefined ? 1.0 : o.wave },
      uOpacity: { value: o.opacity === undefined ? 0.92 : o.opacity },
      uEnvMap: { value: null },
      uHasEnv: { value: 0 },
      uEnvIntensity: { value: o.envIntensity === undefined ? 0.9 : o.envIntensity },
      uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.55).normalize() },
      uSunColor: { value: new THREE.Color('#ffe6c4') },
      fogColor: { value: new THREE.Color('#06182a') },
      fogDensity: { value: 0.00045 },
    },
    vertexShader: [
      'uniform float uTime; uniform float uWave;',
      'varying vec3 vWorld; varying vec3 vNormalW; varying vec2 vUv;',
      'void main() {',
      '  vUv = uv;',
      '  vec3 p = position;',
      '  float w1 = sin(p.x * 0.045 + uTime * 0.9) * 0.16;',
      '  float w2 = sin(p.y * 0.062 - uTime * 0.7) * 0.12;',
      '  float w3 = sin((p.x + p.y) * 0.021 + uTime * 0.45) * 0.2;',
      '  p.z += (w1 + w2 + w3) * uWave;',
      '  vec4 wp = modelMatrix * vec4(p, 1.0);',
      '  vWorld = wp.xyz;',
      '  vNormalW = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0));',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}',
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky; uniform float uOpacity;',
      'uniform float uTime; uniform vec3 fogColor; uniform float fogDensity;',
      'uniform samplerCube uEnvMap; uniform float uHasEnv; uniform float uEnvIntensity;',
      'uniform vec3 uSunDir; uniform vec3 uSunColor;',
      'varying vec3 vWorld; varying vec3 vNormalW; varying vec2 vUv;',
      'float hash(vec2 p) { return fract(sin(dot(p, vec2(41.7, 289.3))) * 24634.63); }',
      'void main() {',
      '  vec3 V = normalize(cameraPosition - vWorld);',
      '  float n1 = sin(vWorld.x * 0.085 + uTime * 0.9) * 0.022;',
      '  float n2 = cos(vWorld.z * 0.095 - uTime * 0.75) * 0.022;',
      '  float n3 = sin((vWorld.x + vWorld.z) * 0.16 + uTime * 1.3) * 0.012;',
      '  float n4 = sin(vWorld.x * 0.52 + uTime * 2.1) * 0.007 + sin(vWorld.z * 0.47 - uTime * 1.8) * 0.007;',
      '  vec3 N = normalize(vNormalW + vec3(n1 + n3 + n4, 0.0, n2 + n3 + n4 * 0.7));',
      '  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);',
      '  vec3 refl = reflect(-V, N);',
      '  vec3 env = uSky;',
      '  if (uHasEnv > 0.5) env = textureCube(uEnvMap, refl).rgb * uEnvIntensity;',
      '  float ripple = sin(vWorld.x * 0.22 + uTime * 1.6) * 0.5 + sin(vWorld.z * 0.31 - uTime * 1.1) * 0.5;',
      '  vec3 base = mix(uDeep, uShallow, 0.42);',
      '  vec3 col = mix(base, env, clamp(fres * 1.3 + 0.12, 0.0, 0.92));',
      '  float spec = pow(max(dot(reflect(-V, N), normalize(uSunDir)), 0.0), 110.0);',
      '  col += uSunColor * spec * 2.0;',
      '  float foam = pow(fres, 5.0) * 0.28;',
      '  col += vec3(0.72, 0.9, 1.0) * foam;',
      '  float glint = pow(max(dot(reflect(-V, N), normalize(uSunDir)), 0.0), 8.0) * 0.045;',
      '  col += uSky * glint;',
      '  float depth = 1.0 - smoothstep(0.0, 130.0, length(vWorld - cameraPosition));',
      '  float fog = 1.0 - exp(-fogDensity * fogDensity * depth * depth * 4000.0);',
      '  col = mix(col, fogColor, clamp(fog, 0.0, 0.85));',
      '  float alpha = mix(uOpacity, 1.0, clamp(fres * 0.7, 0.0, 0.55));',
      '  gl_FragColor = vec4(col * 0.94, alpha);',
      '}',
    ].join('\n'),
  });
}

/** 脉冲光环材质（additive，配合 InstancedMesh 用实例色） */
export function createPulseRingMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uThermal: { value: 0 } },
    vertexShader: [
      'attribute float aPhase;',
      'attribute vec3 aColor;',
      'attribute float aSp;',
      'varying float vPhase; varying vec3 vColor; varying float vSp;',
      'void main() {',
      '  vPhase = aPhase;',
      '  vColor = aColor;',
      '  vSp = aSp;',
      '  vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);',
      '  gl_Position = projectionMatrix * mv;',
      '}',
    ].join('\n'),
    fragmentShader: [
      'uniform float uTime; uniform float uThermal;',
      'varying float vPhase; varying vec3 vColor; varying float vSp;',
      'void main() {',
      '  float p = fract(uTime * 0.85 + vPhase);',
      '  float boost = mix(1.0, mix(0.18, 2.1, vSp), uThermal);',
      '  float alpha = (1.0 - p) * 0.9 * clamp(boost, 0.0, 1.0);',
      '  float ring = smoothstep(0.0, 0.25, p) * (1.0 - smoothstep(0.55, 1.0, p));',
      '  gl_FragColor = vec4(vColor * (1.2 + p) * max(boost, 0.6), alpha * ring);',
      '}',
    ].join('\n'),
  });
}

/** 扫描光带材质 */
export function createScanMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color('#22d3ee') } },
    vertexShader: [
      'varying vec2 vUv;',
      'void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    ].join('\n'),
    fragmentShader: [
      'uniform float uTime; uniform vec3 uColor; varying vec2 vUv;',
      'void main() {',
      '  float edge = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));',
      '  float band = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.65, 1.0, vUv.y));',
      '  float scanline = 0.55 + 0.45 * sin(vUv.y * 90.0 - uTime * 12.0);',
      '  gl_FragColor = vec4(uColor * 1.6, edge * band * scanline * 0.75);',
      '}',
    ].join('\n'),
  });
}

/** 地标/测点发光点材质（Sprite 用） */
export function createGlowSprite(color, size) {
  const tex = circleTexture();
  const mat = new THREE.SpriteMaterial({
    map: tex,
    color: new THREE.Color(color),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.9,
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(size, size, 1);
  return sp;
}

/** 程序化细节法线：低成本补充材质微表面（不依赖外部贴图） */
export function detailNormalTexture(size = 256, strength = 1.0) {
  const s = size || 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(s, s);
  const h = new Float32Array(s * s);
  for (let y = 0; y < s; y += 1) {
    for (let x = 0; x < s; x += 1) {
      h[y * s + x] =
        Math.sin(x * 0.21) * Math.cos(y * 0.17) * 0.5 +
        Math.sin((x + y) * 0.07 + 1.3) * 0.3 +
        Math.sin(x * 0.73 + y * 0.41) * 0.12;
    }
  }
  const at = (x, y) => h[(((y % s) + s) % s) * s + ((((x % s) + s) % s))];
  for (let y = 0; y < s; y += 1) {
    for (let x = 0; x < s; x += 1) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * 4 * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * 4 * strength;
      let nx = -dx;
      let ny = -dy;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      const i = (y * s + x) * 4;
      img.data[i] = Math.round((nx * 0.5 + 0.5) * 255);
      img.data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      img.data[i + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/** 建筑底部假接触阴影：廉价的接地感，避免模型“悬空” */
export function contactShadowTexture(size = 256) {
  const s = size || 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.04, s / 2, s / 2, s * 0.5);
  g.addColorStop(0, 'rgba(0,0,0,0.62)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.3)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 后处理链：RenderPass + Bloom + (SMAA) + OutputPass */
export function createComposer(renderer, scene, camera, options) {
  const opts = options || {};
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.3, 0.4, 0.9);
  composer.addPass(bloom);
  let smaa = null;
  if (opts.smaa) {
    const w = Math.max(1, Math.round(opts.width || 1920));
    const h = Math.max(1, Math.round(opts.height || 1080));
    smaa = new SMAAPass(w, h);
    composer.addPass(smaa);
  }
  composer.addPass(new OutputPass());
  return { composer, bloom, smaa };
}

/** 全景球贴图：程序化生成 8K 级别的坝区全景（无外部资源依赖） */
export function panoramaTexture() {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1024;
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#020b16');
  sky.addColorStop(0.45, '#0a2237');
  sky.addColorStop(0.78, '#164a63');
  sky.addColorStop(1, '#2b7f93');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 2048, 620);
  const sun = ctx.createRadialGradient(1460, 250, 10, 1460, 250, 260);
  sun.addColorStop(0, 'rgba(210,250,255,0.95)');
  sun.addColorStop(0.25, 'rgba(90,210,240,0.45)');
  sun.addColorStop(1, 'rgba(30,120,170,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 2048, 620);
  // 远山
  ctx.fillStyle = '#0c2436';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= 2048; x += 64) {
    ctx.lineTo(x, 500 - Math.sin(x * 0.0031) * 70 - Math.cos(x * 0.0074) * 40);
  }
  ctx.lineTo(2048, 620);
  ctx.lineTo(0, 620);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#123349';
  ctx.beginPath();
  ctx.moveTo(0, 600);
  for (let x = 0; x <= 2048; x += 42) {
    ctx.lineTo(x, 570 - Math.sin(x * 0.0052 + 2) * 46 - Math.cos(x * 0.011) * 24);
  }
  ctx.lineTo(2048, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  // 水面
  const water = ctx.createLinearGradient(0, 620, 0, 900);
  water.addColorStop(0, '#0d3f5c');
  water.addColorStop(0.5, '#0a2c44');
  water.addColorStop(1, '#061a2a');
  ctx.fillStyle = water;
  ctx.fillRect(0, 620, 2048, 300);
  ctx.strokeStyle = 'rgba(140,230,255,0.18)';
  for (let i = 0; i < 40; i += 1) {
    const y = 640 + Math.random() * 250;
    ctx.beginPath();
    ctx.moveTo(Math.random() * 2048, y);
    ctx.lineTo(Math.random() * 2048, y + 1);
    ctx.stroke();
  }
  // 坝体剪影（全景中部）
  ctx.fillStyle = '#1b3446';
  ctx.beginPath();
  ctx.moveTo(560, 760);
  ctx.lineTo(700, 620);
  ctx.lineTo(1360, 620);
  ctx.lineTo(1500, 760);
  ctx.lineTo(1500, 790);
  ctx.lineTo(560, 790);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(34,211,238,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(566, 754);
  ctx.lineTo(704, 616);
  ctx.lineTo(1358, 616);
  ctx.lineTo(1494, 754);
  ctx.stroke();
  // 地面
  const ground = ctx.createLinearGradient(0, 880, 0, 1024);
  ground.addColorStop(0, '#123044');
  ground.addColorStop(1, '#0a1f2e');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 880, 2048, 144);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  return tex;
}

export default { canvasTexture, grassTexture, damSlopeTexture, riprapTexture, asphaltTexture, earthTexture, concreteTexture, circleTexture, defectPatchTexture, createSky, createWaterMaterial, createPulseRingMaterial, createScanMaterial, createGlowSprite, createComposer, panoramaTexture };
