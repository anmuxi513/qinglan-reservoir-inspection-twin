<template>
  <div class="vr-page" :class="{ 'is-embedded': embedded }">
    <div ref="stage" class="vr-stage"></div>

    <header class="vr-top">
      <div class="vr-brand">
        <div class="vr-mark">360°</div>
        <div>
          <div class="vr-title">智能巡检平台</div>
          <div class="vr-sub">拖动环视 · 滚轮缩放 · 点击标签查看病害</div>
        </div>
      </div>
      <div class="vr-actions">
        <el-button size="small" :type="autoRotate ? 'primary' : ''" plain @click="toggleAutoRotate">
          {{ autoRotate ? '自动旋转中' : '自动旋转' }}
        </el-button>
        <el-button size="small" :type="stereo ? 'primary' : ''" plain @click="toggleStereo">
          {{ stereo ? '左右分屏（VR）' : 'VR 分屏' }}
        </el-button>
        <el-button size="small" plain @click="toggleFullscreen">{{ fullscreen ? '退出全屏' : '全屏' }}</el-button>
        <el-button size="small" plain @click="goHome">返回平台</el-button>
      </div>
    </header>

    <div class="vr-status">
      <span class="pill"><i class="live"></i>WebXR：{{ xrText }}</span>
      <span class="pill">热点 {{ hotspots.length }} 处</span>
      <span class="pill">FPS {{ fps }}</span>
    </div>

    <span ref="xrSlot" class="vr-xr-slot"></span>
    <div v-if="stereo" class="vr-divider"></div>

    <nav class="vr-scenes">
      <button v-for="s in scenes" :key="s.label" :class="{ active: sceneActive === s.label }" @click="goScene(s)">
        <span class="thumb" :style="{ background: s.color }"></span>
        <span>{{ s.label }}</span>
      </button>
    </nav>

    <div class="vr-hint">
      <span>🖱 按住拖拽环视</span>
      <span>滚轮缩放</span>
      <span>点击标签查看病害</span>
      <span>手机横屏 + Cardboard 立体观看</span>
      <span class="credit">全景素材 Poly Haven · CC0</span>
    </div>

    <div v-if="selected" class="vr-card">
      <div class="vr-card-head">
        <span class="tag">{{ selected.level || '—' }} 级</span>
        <b>{{ selected.code || selected.name }}</b>
        <el-button text size="small" @click="selected = null">关闭</el-button>
      </div>
      <div class="vr-row"><span>类别</span><b>{{ selected.categoryName || selected.category || '—' }}</b></div>
      <div class="vr-row"><span>部位</span><b>{{ selected.part || '—' }} {{ selected.station || '' }}</b></div>
      <div class="vr-row"><span>置信度</span><b>{{ selected.confidence ? Math.round(selected.confidence * 100) + '%' : '—' }}</b></div>
      <div class="vr-row"><span>状态</span><b>{{ selected.status || '—' }}</b></div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'

const props = defineProps({ embedded: { type: Boolean, default: false } })
import { useRouter } from 'vue-router'
import PanoramaScene from '#/business/twin/PanoramaScene.js'
import { fetchDefectsGeo } from '#/business/api'

const router = useRouter()
const stage = ref(null)
const xrSlot = ref(null)
const pano = shallowRef(null)
const stereo = ref(false)
const fullscreen = ref(false)
const isEmbedded = new URLSearchParams(window.location.search).has('embed')
const autoRotate = ref(!isEmbedded)
const xrText = ref('检测中…')
const xrReady = ref(false)
const hotspots = ref([])
const selected = ref(null)
const fps = ref(0)
const sceneActive = ref('坝顶')
let fpsTimer = null
let frames = 0
let lastFps = performance.now()

const scenes = [
  { label: '坝顶', yaw: 0, pitch: 0.02, fov: 76, color: '#1f8aa8' },
  { label: '下游坡', yaw: Math.PI * 0.5, pitch: -0.08, fov: 82, color: '#2a7a5a' },
  { label: '库区水面', yaw: Math.PI, pitch: 0.04, fov: 70, color: '#1b4f78' },
  { label: '溢洪道', yaw: -Math.PI * 0.55, pitch: 0.02, fov: 80, color: '#4a7a9a' },
]

const DEMO = [
  { code: 'QLSK-CR-2026-9001', category: 'CR', categoryName: '裂缝', level: 'Ⅱ', part: '坝顶', station: 'K0+120', confidence: 0.94, status: '待复核' },
  { code: 'QLSK-SP-2026-9002', category: 'SP', categoryName: '渗漏/渗水', level: 'Ⅰ', part: '下游坝坡', station: 'K0+300', confidence: 0.89, status: '待复核' },
  { code: 'QLSK-CS-2026-9003', category: 'CS', categoryName: '剥落/露筋', level: 'Ⅲ', part: '溢洪道边墙', station: 'K0+000', confidence: 0.82, status: '待派单' }
]

function normalize(list) {
  return (list || []).map((d) => ({ ...d, id: d.id || d.code, name: d.code || d.categoryName || '病害热点' }))
}

function markerPayload(item) {
  if (!item) return null
  return {
    id: item.id, code: item.code || item.name, category: item.category, categoryName: item.categoryName,
    level: item.level, status: item.status, part: item.part, station: item.station,
    confidence: item.confidence, foundTime: item.foundTime, imageUrl: item.imageUrl,
    size: item.size || null, aiAdvice: item.aiAdvice
  }
}

function notifyParent(type, payload) {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(JSON.parse(JSON.stringify(Object.assign({ type }, payload || {}))), '*')
  }
}

function toggleAutoRotate() {
  autoRotate.value = pano.value ? pano.value.setAutoRotate(!autoRotate.value) : !autoRotate.value
}

function toggleStereo() {
  stereo.value = pano.value ? pano.value.toggleStereo() : !stereo.value
}

function goScene(s) {
  if (!pano.value) return
  sceneActive.value = s.label
  pano.value.yaw = s.yaw
  pano.value.pitch = s.pitch
  pano.value.fov = s.fov
  pano.value.camera.fov = s.fov
  pano.value.camera.updateProjectionMatrix()
}

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
      fullscreen.value = true
    } else {
      await document.exitFullscreen()
      fullscreen.value = false
    }
  } catch (e) { /* 浏览器可能拒绝全屏 */ }
}

function goHome() {
  router.push('/dashboard')
}

async function detectXR() {
  if (!navigator.xr || !navigator.xr.isSessionSupported) {
    xrText.value = '不支持 · 桌面全景/分屏可用'
    return false
  }
  try {
    const ok = await navigator.xr.isSessionSupported('immersive-vr')
    if (ok) {
      xrText.value = '头显可用 · 点击底部 VR 按钮'
      return true
    }
    xrText.value = '未检测到头显 · 桌面全景/分屏可用'
  } catch (e) {
    xrText.value = '检测失败 · 桌面全景/分屏可用'
  }
  return false
}

function onEmbedMessage(event) {
  const data = event.data || {}
  if (data.type === 'vr-rotate' && autoRotate.value !== !!data.autoRotate) toggleAutoRotate()
  if (data.type === 'vr-stereo' && stereo.value !== !!data.stereo) toggleStereo()
  if (data.type === 'vr-focus' && data.code) {
    const item = pano.value && pano.value.focusHotspot(data.code)
    if (item) { selected.value = item; autoRotate.value = false }
  }
  if (data.type === 'vr-scene') {
    const target = scenes.find((s) => s.label === data.label)
    if (target) goScene(target)
  }
}

onMounted(async () => {
  window.addEventListener('message', onEmbedMessage)
  let items = DEMO
  try {
    const data = await fetchDefectsGeo()
    if (Array.isArray(data) && data.length) items = data
  } catch (e) { /* 后端不可达时用演示热点 */ }
  hotspots.value = normalize(items)
  pano.value = new PanoramaScene(stage.value, {
    onHotspotHover: (item, pos) => notifyParent('scene-marker-hover', { marker: markerPayload(item), x: pos ? pos.x : 0, y: pos ? pos.y : 0 }),
    onHotspot: (item) => {
      notifyParent('scene-marker-click', { id: item.id, marker: markerPayload(item) })
      selected.value = item
    },
  })
  pano.value.mount(hotspots.value, {
    panoramaUrl: '/business/panorama/shudu-lake-360.jpg',
  })
  pano.value.setStereo(false)
  pano.value.autoRotate = !isEmbedded
  stereo.value = false
  autoRotate.value = !isEmbedded
  xrReady.value = await pano.value.enableXR(xrSlot.value)
  if (!xrReady.value) await detectXR()
  fpsTimer = setInterval(() => {
    const now = performance.now()
    fps.value = Math.round((frames * 1000) / Math.max(1, now - lastFps))
    frames = 0
    lastFps = now
  }, 1000)
  const countFrame = () => { frames += 1; requestAnimationFrame(countFrame) }
  requestAnimationFrame(countFrame)
})

onBeforeUnmount(() => {
  window.removeEventListener('message', onEmbedMessage)
  if (fpsTimer) clearInterval(fpsTimer)
  if (pano.value) {
    pano.value.dispose()
    pano.value = null
  }
})
</script>

<style scoped>
.vr-page.is-embedded { position: absolute; z-index: 0; }
.vr-page.is-embedded .vr-top,
.vr-page.is-embedded .vr-status,
.vr-page.is-embedded .vr-scenes,
.vr-page.is-embedded .vr-hint,
.vr-page.is-embedded .vr-xr-slot { display: none; }
.vr-page { position: fixed; inset: 0; z-index: 80; overflow: hidden; background: #080b09; color: #f0ece2; }
.vr-stage { position: absolute; inset: 0; }
.vr-top { position: absolute; top: 14px; left: 18px; right: 18px; display: flex; align-items: flex-start; gap: 12px; z-index: 5; pointer-events: none; }
.vr-brand { display: flex; align-items: center; gap: 12px; background: rgba(3, 18, 30, 0.72); border: 1px solid rgba(200, 169, 126, 0.28); border-radius: 12px; padding: 10px 14px; backdrop-filter: blur(8px); }
.vr-mark { width: 38px; height: 38px; border-radius: 50%; border: 1px solid rgba(200, 169, 126, 0.6); display: grid; place-items: center; color: #c8a97e; font-size: 12px; font-weight: 700; background: radial-gradient(circle, rgba(200, 169, 126, 0.22), transparent 70%); }
.vr-title { font-size: 15px; font-weight: 600; letter-spacing: 0.06em; }
.vr-sub { margin-top: 3px; font-size: 11px; color: #a8a59a; }
.vr-actions { display: flex; gap: 8px; margin-left: auto; background: rgba(3, 18, 30, 0.62); padding: 5px; border-radius: 10px; border: 1px solid rgba(200, 169, 126, 0.18); pointer-events: auto; }
.vr-status { position: absolute; top: 84px; left: 18px; display: flex; gap: 8px; z-index: 5; }
.pill { font-size: 11px; color: #c9c4b8; background: rgba(3, 18, 30, 0.7); border: 1px solid rgba(200, 169, 126, 0.2); border-radius: 999px; padding: 4px 10px; }
.pill .live { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #7fae9b; margin-right: 5px; box-shadow: 0 0 8px #7fae9b; }
.vr-divider { position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; background: rgba(200, 169, 126, 0.3); z-index: 4; pointer-events: none; }
.vr-scenes { position: absolute; left: 50%; bottom: 58px; transform: translateX(-50%); display: flex; gap: 8px; z-index: 6; padding: 6px; border-radius: 12px; background: rgba(3, 18, 30, 0.66); border: 1px solid rgba(200, 169, 126, 0.18); backdrop-filter: blur(8px); }
.vr-scenes button { display: flex; align-items: center; gap: 6px; border: 1px solid transparent; background: transparent; color: #a7c5d5; font-size: 12px; padding: 5px 9px; border-radius: 8px; cursor: pointer; font-family: inherit; }
.vr-scenes button:hover, .vr-scenes button.active { color: #f0ece2; border-color: rgba(200, 169, 126, 0.45); background: rgba(200, 169, 126, 0.12); }
.vr-scenes .thumb { width: 26px; height: 18px; border-radius: 4px; display: inline-block; opacity: 0.9; }
.vr-hint { position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%); display: flex; gap: 16px; font-size: 11px; color: #a8a59a; background: rgba(3, 18, 30, 0.66); border: 1px solid rgba(200, 169, 126, 0.14); border-radius: 999px; padding: 6px 16px; z-index: 5; white-space: nowrap; }
.vr-hint .credit { color: #557a8c; }
.vr-hint span + span::before { content: '·'; margin-right: 12px; color: #3f6578; }
.vr-xr-slot { position: absolute; left: 50%; bottom: 104px; transform: translateX(-50%); z-index: 9; }
.vr-xr-slot :deep(button) { background: #0b6f8a !important; border: 1px solid #c8a97e !important; color: #f0ece2 !important; border-radius: 8px !important; padding: 10px 18px !important; font-size: 13px !important; }
.vr-card { position: absolute; right: 18px; top: 96px; width: 286px; background: rgba(4, 22, 36, 0.92); border: 1px solid rgba(200, 169, 126, 0.28); border-radius: 12px; padding: 12px 14px; z-index: 8; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42); }
.vr-card-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.vr-card-head b { flex: 1; font-size: 13px; color: #f0ece2; }
.vr-card-head .tag { font-size: 11px; color: #d9b877; border: 1px solid rgba(251, 191, 36, 0.4); border-radius: 4px; padding: 1px 5px; }
.vr-row { display: flex; justify-content: space-between; font-size: 12px; color: #a8a59a; padding: 5px 0; border-top: 1px dashed rgba(240, 236, 226,  0.18); }
.vr-row b { color: #f0ece2; font-weight: 500; }
</style>
