// 全景模拟（无头显降级）：程序化 8K 全景球 + 热点 + 拖拽环视 + 自动巡游
import * as THREE from 'three';
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js';
import { panoramaTexture } from './effects.js';
import { LEVEL_COLOR } from './mockData.js';
import { defectPinForLevel } from '../utils/defectIcons.js';

const HOTSPOT_LIMIT = 8;

export class PanoramaScene {
  constructor(container, callbacks) {
    this.container = container;
    this.cb = callbacks || {};
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.raf = null;
    this.disposed = false;
    this.yaw = 0;
    this.pitch = 0.02;
    this.dragging = false;
    this.last = { x: 0, y: 0 };
    this._hoverItem = null;
    this._hoverAt = 0;
    this.autoYaw = 0;
    this.idleClock = 0;
    this.stereo = false;
    this.ipd = 0.08;
    this.autoRotate = true;
    this.fov = 76;
    this.hotspots = [];
    this.sprites = [];
    this.halos = [];
    this.pinTextures = {};
    this.clock = new THREE.Clock();
    this._loopBind = this._loop.bind(this);
    this.xrButton = null;
  }

  mount(hotspots, options = {}) {
    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 480;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(this.fov, w / h, 0.1, 120);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;';
    this.container.appendChild(this.renderer.domElement);

    // 全景球（程序化兜底）；如提供真实三维抓取的 6 面图，则加载 CubeTexture 覆盖
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(48, 64, 40),
      new THREE.MeshBasicMaterial({ map: panoramaTexture(), side: THREE.BackSide }),
    );
    sphere.rotation.y = Math.PI * 0.5;
    this.scene.add(sphere);
    this.sphere = sphere;
    if (options.panoramaUrl) {
      // 真实 360 全景照片（CC0，Poly Haven Shudu Lake）；加载失败保留程序化全景
      const loader = new THREE.TextureLoader();
      loader.load(options.panoramaUrl, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.mapping = THREE.EquirectangularReflectionMapping;
        sphere.material.map = tex;
        sphere.material.needsUpdate = true;
      }, undefined, () => { /* 保留程序化全景 */ });
    }
    if (options.cubeFaces && options.cubeFaces.length === 6) {
      const loader = new THREE.CubeTextureLoader();
      this.cubeTexture = loader.load(
        options.cubeFaces,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          this.scene.background = tex;
          sphere.visible = false;
        },
        undefined,
        () => { /* 抓取图缺失时保留程序化全景 */ },
      );
    }

    // 轻微雾化 + 环境
    this.scene.fog = new THREE.FogExp2(0x081a2a, 0.004);

    this._bindEvents();
    this.setHotspots(hotspots || []);
    this._resize();
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this._resize());
      this.ro.observe(this.container);
    }
    window.addEventListener('resize', this._resize);
    this.renderer.setAnimationLoop(this._loopBind);
    return this;
  }

  setHotspots(list) {
    (list || []).slice(0, HOTSPOT_LIMIT).forEach((item, i) => {
      this.addHotspot(item, i, Math.min(HOTSPOT_LIMIT, list.length));
    });
  }

  addHotspot(item, index, total) {
    const color = LEVEL_COLOR[item.level] || '#22d3ee';
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = 'rgba(4, 24, 38, 0.82)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    this._roundRect(ctx, 8, 30, 420, 64, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(46, 62, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8fbff';
    ctx.font = '500 30px "Microsoft YaHei", sans-serif';
    ctx.fillText(item.name || item.code || '热点', 78, 72);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    const sprite = new THREE.Sprite(mat);
    const yaw = Math.PI - 1.05 + (index / Math.max(1, total - 1)) * 2.1;
    const pitch = -0.04 + (index % 2) * 0.05;
    const r = 30;
    sprite.position.set(
      Math.sin(yaw) * Math.cos(pitch) * r,
      Math.sin(pitch) * r,
      Math.cos(yaw) * Math.cos(pitch) * r,
    );
    sprite.scale.set(5.4, 1.35, 1);
    const pinPos = sprite.position.clone();
    sprite.position.copy(pinPos).add(new THREE.Vector3(0, 1.5, 0));
    sprite.userData = { item };
    this.scene.add(sprite);
    this.sprites.push(sprite);
    const pin = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this._pinTexture(item.level),
      transparent: true,
      depthWrite: false,
    }));
    pin.position.copy(pinPos);
    pin.scale.set(2.4, 3.3, 1);
    pin.userData = { item, isPin: true };
    this.scene.add(pin);
    this.sprites.push(pin);
    // 呼吸光环：让 720° 热点有明确的动效和定位感
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this._haloTexture(color),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: .42,
    }));
    halo.position.copy(sprite.position);
    halo.scale.set(5.2, 5.2, 1);
    this.scene.add(halo);
    this.halos.push(halo);
    this.hotspots.push(item);
  }

  _pinTexture(level) {
    const url = defectPinForLevel(level);
    if (!this.pinTextures[url]) {
      const tex = new THREE.TextureLoader().load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.pinTextures[url] = tex;
    }
    return this.pinTextures[url];
  }

  _haloTexture(color) {
    if (!this._haloCache) this._haloCache = {};
    if (this._haloCache[color]) return this._haloCache[color];
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.45, color + '55');
    grad.addColorStop(0.72, color + '22');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(64, 64, 62, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._haloCache[color] = tex;
    return tex;
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  _bindEvents() {
    const dom = this.renderer.domElement;
    this._down = (e) => {
      this.dragging = true;
      this.last.x = e.clientX;
      this.last.y = e.clientY;
      this.idleClock = 0;
      dom.setPointerCapture && dom.setPointerCapture(e.pointerId);
    };
    this._move = (e) => {
      if (!this.dragging) {
        const now = performance.now();
        if (now - this._hoverAt < 60) return;
        this._hoverAt = now;
        const item = this._pickItem(e);
        if (item === this._hoverItem) return;
        this._hoverItem = item;
        if (this.cb.onHotspotHover) this.cb.onHotspotHover(item, { x: e.clientX, y: e.clientY });
        return;
      }
      const dx = e.clientX - this.last.x;
      const dy = e.clientY - this.last.y;
      this.last.x = e.clientX;
      this.last.y = e.clientY;
      this.yaw -= dx * 0.0032;
      this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch - dy * 0.0028));
      this.idleClock = 0;
    };
    this._up = (e) => {
      this.dragging = false;
      if (Math.abs(e.movementX) + Math.abs(e.movementY) < 4) this._pick(e);
    };
    dom.addEventListener('pointerdown', this._down);
    dom.addEventListener('pointermove', this._move);
    dom.addEventListener('pointerleave', () => {
      if (this._hoverItem === null) return;
      this._hoverItem = null;
      if (this.cb.onHotspotHover) this.cb.onHotspotHover(null, null);
    });
    dom.addEventListener('pointerup', this._up);
    this._wheel = (e) => {
      e.preventDefault();
      this.fov = Math.max(36, Math.min(98, this.fov + e.deltaY * 0.025));
      this.camera.fov = this.fov;
      this.camera.updateProjectionMatrix();
    };
    dom.addEventListener('wheel', this._wheel, { passive: false });
    this.raycaster = new THREE.Raycaster();
  }

  _pickItem(e) {
    if (!this.sprites.length) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const pt = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(pt, this.camera);
    const hit = this.raycaster.intersectObjects(this.sprites, false)[0];
    return hit && hit.object.userData ? hit.object.userData.item : null;
  }

  _pick(e) {
    const item = this._pickItem(e);
    if (item && this.cb.onHotspot) this.cb.onHotspot(item);
  }

  _resize() {
    if (!this.renderer) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  async enableXR(hostEl) {
    if (!navigator.xr || !navigator.xr.isSessionSupported) return false;
    let supported = false;
    try {
      supported = await navigator.xr.isSessionSupported('immersive-vr');
    } catch (e) {
      return false;
    }
    if (!supported) return false;
    if (this.renderer) this.renderer.xr.enabled = true;
    const btn = VRButton.createButton(this.renderer);
    btn.classList.add('vr-xr-button');
    if (hostEl) {
      hostEl.innerHTML = '';
      hostEl.appendChild(btn);
    }
    this.xrButton = btn;
    return true;
  }

  setAutoRotate(enabled) {
    this.autoRotate = Boolean(enabled);
    return this.autoRotate;
  }

  resetView() {
    this.yaw = 0;
    this.pitch = 0.02;
    this.fov = 76;
    if (this.camera) {
      this.camera.fov = this.fov;
      this.camera.updateProjectionMatrix();
    }
    this.idleClock = 0;
  }

  setStereo(enabled) {
    this.stereo = Boolean(enabled);
    this._resize();
    return this.stereo;
  }

  toggleStereo() {
    return this.setStereo(!this.stereo);
  }

  _loop() {
    if (this.disposed) return;
    if (this.renderer.xr.isPresenting) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    const dt = this.clock.getDelta();
    this.idleClock += dt;
    if (this.autoRotate && !this.dragging) this.yaw += dt * 0.06;   // 720yun 风格自动旋转
    const e = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(e);
    this.sprites.forEach((s, i) => {
      if (s.userData && s.userData.isPin) {
        const p = 1 + Math.sin(performance.now() * 0.0024 + i) * 0.06;
        s.scale.set(2.4 * p, 3.3 * p, 1);
        return;
      }
      const base = 5.4 + Math.sin(performance.now() * 0.002 + i) * 0.14;
      s.scale.set(base, base / 4, 1);
    });
    this.halos.forEach((h, i) => {
      const p = 1 + Math.sin(performance.now() * 0.0022 + i * 1.7) * 0.22;
      h.scale.set(5.2 * p, 5.2 * p, 1);
      h.material.opacity = 0.22 + 0.18 * (0.5 + 0.5 * Math.sin(performance.now() * 0.0022 + i * 1.7));
    });
    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 480;
    if (this.stereo) {
      // Cardboard/手机 VR：左右眼双视口，轻微瞳距偏移；无需 WebXR 头显
      this.renderer.setScissorTest(true);
      for (let eye = 0; eye < 2; eye += 1) {
        const x = eye === 0 ? 0 : w / 2;
        this.camera.position.x = (eye === 0 ? -1 : 1) * this.ipd;
        this.camera.aspect = (w / 2) / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setViewport(x, 0, w / 2, h);
        this.renderer.setScissor(x, 0, w / 2, h);
        this.renderer.render(this.scene, this.camera);
      }
      this.renderer.setScissorTest(false);
      this.camera.position.x = 0;
    } else {
      this.camera.position.x = 0;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.render(this.scene, this.camera);
    }
  }

  focusHotspot(code) {
    const sprite = this.sprites.find((s) => s.userData && s.userData.item && String(s.userData.item.code) === String(code));
    if (!sprite) return null;
    const p = sprite.position;
    this.yaw = Math.atan2(-p.x, -p.z);
    this.pitch = Math.max(-1.0, Math.min(1.0, Math.atan2(p.y, Math.hypot(p.x, p.z))));
    this.autoRotate = false;
    return sprite.userData.item;
  }

  dispose() {
    this.disposed = true;
    if (this.renderer) this.renderer.setAnimationLoop(null);
    if (this.ro) this.ro.disconnect();
    window.removeEventListener('resize', this._resize);
    const dom = this.renderer ? this.renderer.domElement : null;
    if (dom) {
      dom.removeEventListener('pointerdown', this._down);
      dom.removeEventListener('pointermove', this._move);
      dom.removeEventListener('pointerup', this._up);
      if (this._wheel) dom.removeEventListener('wheel', this._wheel);
    }
    if (this.scene) {
      this.scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (o.material.map) o.material.map.dispose();
          o.material.dispose();
        }
      });
    }
    if (this.cubeTexture) this.cubeTexture.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      if (dom && dom.parentNode) dom.parentNode.removeChild(dom);
    }
    this.renderer = null;
    this.scene = null;
  }
}

export default PanoramaScene;
