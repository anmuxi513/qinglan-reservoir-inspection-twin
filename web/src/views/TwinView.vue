<template>
  <div class="twin-root">
    <!-- ============ 顶部工具条 ============ -->
    <div class="twin-toolbar">
      <div class="tb-brand">
        <span class="tb-dot"></span>
        <span class="tb-name">三维孪生场景</span>
        <span class="tb-sub">青岚水库 · 均质土坝 46.8m · 坝长 520m</span>
      </div>
      <div class="tb-kpis">
        <span class="kpi"><i>当前水位</i><b class="hc-mono">132.42 m</b></span>
        <span class="kpi"><i>病害</i><b class="hc-mono">{{ defects.length }}</b></span>
        <span class="kpi warn"><i>待复核</i><b class="hc-mono">{{ pendingCount }}</b></span>
      </div>
      <div class="tb-spacer"></div>
      <div class="tb-actions">
        <el-button size="small" :type="scanning ? 'warning' : 'primary'" plain :loading="scanning" @click="toggleScan">
          {{ scanning ? '扫描巡检中' : '开始扫描巡检' }}
        </el-button>
        <el-button size="small" :type="thermal ? 'danger' : ''" plain @click="toggleThermal">
          {{ thermal ? '退出热红外' : '热红外模式' }}
        </el-button>
        <el-button size="small" plain @click="openPanorama">全景模拟</el-button>
        <span ref="vrSlot" class="vr-slot"></span>
        <el-button size="small" type="primary" plain @click="enterVR">进入 VR</el-button>
        <el-button size="small" plain @click="resetView">复位视角</el-button>
        <el-dropdown trigger="click" @command="toggleLayer">
          <el-button size="small" plain>
            图层<el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="l in layerOptions" :key="l.key" :command="l.key">
                <span class="layer-item" :class="{ off: !layers[l.key] }">
                  <el-icon v-if="layers[l.key]"><Check /></el-icon>
                  <el-icon v-else><Close /></el-icon>
                  <span>{{ l.label }}</span>
                </span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
      <div class="tb-fps">
        <span class="fps-dot" :class="{ low: fps < 30 }"></span>
        <b>{{ fps }}</b> FPS
        <span class="drawcalls">DC {{ stats.calls }}</span>
      </div>
    </div>

    <!-- ============ 主体三栏 ============ -->
    <div class="twin-body">
      <!-- 左：病害列表 -->
      <aside class="twin-left">
        <div class="side-head">
          <span class="side-title">病害分布</span>
          <span class="side-count">{{ filteredDefects.length }} / {{ defects.length }}</span>
        </div>
        <div class="side-filters">
          <el-input v-model="keyword" size="small" placeholder="搜索编号 / 部位 / 桩号" clearable class="kw-input" />
          <el-select v-model="categoryFilter" size="small" placeholder="全部类别" clearable class="cat-select">
            <el-option v-for="c in CATEGORY_OPTIONS" :key="c.value" :label="c.label" :value="c.value" />
          </el-select>
          <div class="status-chips">
            <span
              v-for="s in statusChips"
              :key="s.value"
              class="chip"
              :class="{ active: statusFilter === s.value }"
              @click="statusFilter = s.value"
            >{{ s.label }}</span>
          </div>
        </div>
        <el-scrollbar class="side-scroll">
          <div class="list-empty" v-if="loading"><el-icon class="is-loading"><Loading /></el-icon> 数据加载中</div>
          <div class="list-empty" v-else-if="!filteredDefects.length">暂无匹配病害</div>
          <div
            v-for="d in filteredDefects"
            :key="d.id"
            :ref="(el) => setItemRef(d.id, el)"
            class="defect-item"
            :class="{ active: d.id === selectedDefectId, scanned: scannedIds.has(d.id) }"
            @click="selectDefect(d.id)"
          >
            <span class="di-bar" :style="{ background: levelColor(d.level) }"></span>
            <div class="di-main">
              <div class="di-l1">
                <b>{{ formatCategory(d.category) }}</b>
                <span class="di-code">{{ d.code }}</span>
              </div>
              <div class="di-l2">
                <span>{{ d.part }}</span>
                <span class="di-station">{{ d.station }}</span>
              </div>
            </div>
            <div class="di-right">
              <el-tag size="small" :type="LEVEL_TAG[d.level] || 'info'" effect="dark">{{ d.level }}</el-tag>
              <span class="di-status">{{ formatDefectStatus(d.status) }}</span>
            </div>
          </div>
        </el-scrollbar>
        <div class="side-foot">
          <span>共 {{ defects.length }} 处 · 待复核 {{ pendingCount }}</span>
          <span v-if="degraded" class="degraded-tag" :title="degradedMsg">离线数据</span>
        </div>
      </aside>

      <!-- 中：三维场景 -->
      <main class="twin-stage" :class="{ 'is-thermal': thermal }">
        <div ref="stageRef" class="stage-canvas"></div>
        <div class="stage-overlay thermal-overlay" v-if="thermal"></div>
        <div class="stage-hud hud-legend">
          <span class="legend-title">病害等级</span>
          <span v-for="lv in ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ']" :key="lv" class="legend-item">
            <i :style="{ background: LEVEL_COLOR[lv] }"></i>{{ lv }}
          </span>
        </div>
        <div class="stage-hud hud-tip">左键旋转 · 滚轮缩放 · 右键平移 · 点击标记聚焦</div>
        <div class="stage-badge" v-if="thermal"><el-icon><Sunny /></el-icon> 热红外示意：突出渗漏/渗水病类</div>
        <div class="stage-badge scan-badge" v-if="scanning">
          <el-icon class="is-loading"><Loading /></el-icon> 扫描光带巡检中 · 已发现 {{ scanHits }} 处
        </div>
        <div class="stage-degraded" v-if="degraded && !loading">
          <el-icon><WarningFilled /></el-icon>
          <span>未连通后端接口，当前展示内置离线数据（{{ degradedMsg }}）</span>
        </div>
        <div class="stage-loading" v-if="loading">
          <el-icon class="is-loading"><Loading /></el-icon>
          <span>正在加载三维孪生场景…</span>
        </div>
      </main>

      <!-- 右：详情面板 -->
      <aside class="twin-right">
        <template v-if="selectedDefect">
          <div class="panel-head">
            <div class="ph-l1">
              <b>{{ formatCategory(selectedDefect.category) }}</b>
              <el-tag size="small" :type="LEVEL_TAG[selectedDefect.level] || 'info'" effect="dark">{{ selectedDefect.level }}级</el-tag>
              <el-tag size="small" :type="DEFECT_STATUS_TAG[selectedDefect.status] || 'info'" effect="plain">{{ formatDefectStatus(selectedDefect.status) }}</el-tag>
            </div>
            <div class="ph-code">{{ selectedDefect.code }}</div>
          </div>
          <el-scrollbar class="panel-scroll">
            <div class="panel-body">
              <el-image :src="selectedDefectImage" fit="cover" class="defect-img">
                <template #error><div class="img-fallback">无人机影像（占位）</div></template>
              </el-image>
              <div class="conf-row">
                <span>AI 置信度</span>
                <b :style="{ color: confColor }">{{ formatConfidence(selectedDefect.confidence) }}</b>
              </div>
              <el-progress :percentage="Math.round((selectedDefect.confidence || 0) * 100)" :stroke-width="6" :show-text="false" :color="confColor" />
              <div class="kv-grid">
                <div class="kv"><i>部位</i><b>{{ selectedDefect.part || '—' }}</b></div>
                <div class="kv"><i>桩号</i><b>{{ selectedDefect.station || '—' }}</b></div>
                <div class="kv"><i>尺寸</i><b>{{ formatSize(selectedDefect.size) }}</b></div>
                <div class="kv"><i>发现时间</i><b>{{ selectedDefect.foundTime || '—' }}</b></div>
                <div class="kv"><i>高程</i><b>{{ selectedDefect.geo ? selectedDefect.geo.elev + ' m' : '—' }}</b></div>
                <div class="kv"><i>落点误差</i><b>≤ 0.5 m（面域）</b></div>
              </div>
              <div class="advice">
                <div class="advice-title"><el-icon><MagicStick /></el-icon> AI 处置建议</div>
                <p>{{ selectedDefect.aiAdvice }}</p>
              </div>
              <div class="panel-actions">
                <el-button type="primary" size="small" @click="focusSelectedDefect">定位病害</el-button>
                <el-button size="small" @click="resetView">复位视角</el-button>
                <el-button size="small" text @click="clearSelection">清除选择</el-button>
              </div>
            </div>
          </el-scrollbar>
        </template>

        <template v-else-if="selectedLandmark">
          <div class="panel-head">
            <div class="ph-l1">
              <b>{{ selectedLandmark.name }}</b>
              <el-tag size="small" :type="landmarkTag(selectedLandmark.status)" effect="dark">{{ landmarkStatusText(selectedLandmark.status) }}</el-tag>
            </div>
            <div class="ph-code">{{ selectedLandmark.code }}</div>
          </div>
          <el-scrollbar class="panel-scroll">
            <div class="panel-body">
              <div class="lm-hero">
                <el-icon><OfficeBuilding /></el-icon>
                <div>
                  <b>{{ selectedLandmark.name }}</b>
                  <span>建模方式：{{ selectedLandmark.modelType || 'BIM' }}</span>
                </div>
              </div>
              <div class="kv-grid">
                <div class="kv"><i>类别</i><b>{{ categoryText(selectedLandmark.category) }}</b></div>
                <div class="kv"><i>状态</i><b>{{ landmarkStatusText(selectedLandmark.status) }}</b></div>
                <div class="kv"><i>经度</i><b>{{ selectedLandmark.lon }}</b></div>
                <div class="kv"><i>纬度</i><b>{{ selectedLandmark.lat }}</b></div>
                <div class="kv"><i>高程</i><b>{{ selectedLandmark.elev }} m</b></div>
                <div class="kv"><i>关联病害</i><b>{{ landmarkDefectCount }} 处</b></div>
              </div>
              <div class="advice">
                <div class="advice-title"><el-icon><DataLine /></el-icon> 数据挂接</div>
                <p>已挂接：巡查记录、病害台账、监测测点、模型版本。一期数据挂接完整率目标 ≥95%（验收口径）。</p>
              </div>
              <div class="panel-actions">
                <el-button type="primary" size="small" @click="focusLandmark">定位地标</el-button>
                <el-button size="small" @click="resetView">复位视角</el-button>
                <el-button size="small" text @click="clearSelection">清除选择</el-button>
              </div>
            </div>
          </el-scrollbar>
        </template>

        <template v-else>
          <div class="panel-head">
            <div class="ph-l1"><b>工程概览</b></div>
            <div class="ph-code">QINGLAN RESERVOIR</div>
          </div>
          <el-scrollbar class="panel-scroll">
            <div class="panel-body">
              <div class="kv-grid">
                <div class="kv"><i>总库容</i><b>1.28 亿 m³</b></div>
                <div class="kv"><i>坝高</i><b>46.8 m</b></div>
                <div class="kv"><i>坝长</i><b>520 m</b></div>
                <div class="kv"><i>正常蓄水位</i><b>132.60 m</b></div>
                <div class="kv"><i>当前水位</i><b>132.42 m</b></div>
                <div class="kv"><i>地标</i><b>{{ landmarks.length }} 个</b></div>
              </div>
              <div class="advice">
                <div class="advice-title"><el-icon><InfoFilled /></el-icon> 操作指引</div>
                <p>点击左侧病害或三维标记查看详情；点击地标标签查看工程对象；使用「开始扫描巡检」观察扫描光带掠过坝体并逐个点亮病害。</p>
              </div>
              <div class="kv-grid">
                <div class="kv"><i>渲染 DrawCall</i><b>{{ stats.calls }}</b></div>
                <div class="kv"><i>三角面</i><b>{{ (stats.triangles / 10000).toFixed(1) }} 万</b></div>
              </div>
            </div>
          </el-scrollbar>
        </template>
      </aside>
    </div>

    <!-- ============ VR 全景降级 ============ -->
    <div v-if="panoramaOpen" class="pano-mask">
      <div ref="panoStage" class="pano-stage"></div>
      <div class="pano-bar">
        <span><el-icon><View /></el-icon> VR 全景模拟（无头显降级） · 拖拽环视 · 点击热点进入地标</span>
        <el-button size="small" @click="closePanorama">退出全景（ESC）</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick, shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import DamScene from '@/twin/DamScene.js'
import PanoramaScene from '@/twin/PanoramaScene.js'
import { fetchLandmarks, fetchDefectGeo, fetchDefectDetail, dataState } from '@/twin/twinApi.js'
import { getDefectShowcase } from '@/data/defectShowcase'
import { LEVEL_COLOR } from '@/twin/mockData.js'
import {
  CATEGORY_MAP, CATEGORY_OPTIONS, LEVEL_TAG, DEFECT_STATUS_TAG,
  formatCategory, formatDefectStatus, formatSize, formatConfidence,
} from '@/utils/dict'

const router = useRouter()
const stageRef = ref(null)
const vrSlot = ref(null)
const panoStage = ref(null)
const scene = shallowRef(null)
const pano = shallowRef(null)

const loading = ref(true)
const degraded = ref(false)
const degradedMsg = ref('')
const landmarks = ref([])
const defects = ref([])
const selectedDefectId = ref('')
const selectedDefect = ref(null)
const selectedDefectImage = computed(() => { const d = selectedDefect.value; return (d && (getDefectShowcase(d.id || d.code) || {}).image) || (d && d.imageUrl) || '' })
const selectedLandmark = ref(null)
const keyword = ref('')
const categoryFilter = ref('')
const statusFilter = ref('ALL')
const layers = reactive({ defect: true, landmark: true, monitor: true, water: true })
const layerOptions = [
  { key: 'defect', label: '病害点位' },
  { key: 'landmark', label: '地标标记' },
  { key: 'monitor', label: '监测点' },
  { key: 'water', label: '水面' },
]
const thermal = ref(false)
const scanning = ref(false)
const scanHits = ref(0)
const scannedIds = ref(new Set())
const fps = ref(0)
const stats = reactive({ calls: 0, triangles: 0 })
const vrSupported = ref(false)
const panoramaOpen = ref(false)

let statsTimer = null
const detailCache = new Map()
const itemRefs = new Map()

const statusChips = [
  { value: 'ALL', label: '全部' },
  { value: 'PENDING_REVIEW', label: '待复核' },
  { value: 'TODO', label: '待派单' },
  { value: 'PROCESSING', label: '处理中' },
  { value: 'CLOSED', label: '已闭环' },
]

const filteredDefects = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const cat = categoryFilter.value
  const st = statusFilter.value
  return defects.value.filter((d) => {
    if (cat && d.category !== cat) return false
    if (st !== 'ALL' && d.status !== st) return false
    if (!kw) return true
    const hay = [
      d.code, d.part, d.station, formatCategory(d.category), formatDefectStatus(d.status),
    ].join(' ').toLowerCase()
    return hay.indexOf(kw) >= 0
  })
})
const pendingCount = computed(() => defects.value.filter((d) => d.status === 'PENDING_REVIEW').length)
const confColor = computed(() => {
  const c = selectedDefect.value ? selectedDefect.value.confidence || 0 : 0
  if (c >= 0.85) return '#7fae9b'
  if (c >= 0.6) return '#d4a35f'
  return '#c97b63'
})
const landmarkDefectCount = computed(() => {
  if (!selectedLandmark.value) return 0
  return defects.value.length
})

function levelColor(level) {
  return LEVEL_COLOR[level] || '#c8a97e'
}
function categoryText(cat) {
  const map = { DAM: '坝体', SPILLWAY: '溢洪道', GATE: '闸门', OUTLET: '输水洞', POWERHOUSE: '电站', BUILDING: '房屋建筑', HYDRO: '水文设施', WEIR: '量水设施', ROAD: '道路', MONITOR: '监测设施' }
  return map[cat] || cat || '—'
}
function landmarkStatusText(s) {
  const map = { NORMAL: '正常', WARNING: '关注', ALARM: '异常', OFFLINE: '离线' }
  return map[s] || s || '—'
}
function landmarkTag(s) {
  const map = { NORMAL: 'success', WARNING: 'warning', ALARM: 'danger', OFFLINE: 'info' }
  return map[s] || 'info'
}

function setItemRef(id, el) {
  if (el) itemRefs.set(id, el)
  else itemRefs.delete(id)
}

async function initScene() {
  scene.value = new DamScene(stageRef.value, {
    onHoverDefect: (d, pos) => notifyParent('scene-marker-hover', { marker: markerPayload(d), x: pos ? pos.x : 0, y: pos ? pos.y : 0 }),
    onSelectDefect: (id, d) => {
      notifyParent('scene-marker-click', { id, marker: markerPayload(d) })
      selectDefect(id, { fromScene: true })
    },
    onSelectLandmark: (lm) => selectLandmark(lm),
    onSelectBlank: () => clearSelection(),
    onFps: (v) => { fps.value = v },
    onScanHit: (d, count) => {
      scanHits.value = count
      const next = new Set(scannedIds.value)
      next.add(d.id)
      scannedIds.value = next
    },
    onScanComplete: (n) => {
      scanning.value = false
      scanHits.value = n
      ElMessage.success({ message: '扫描巡检完成：航带掠过坝体，共点亮 ' + n + ' 处病害（模拟）', duration: 3500 })
    },
    onAutoDowngrade: () => ElMessage.info({ message: '检测到帧率偏低，已自动关闭泛光后处理', duration: 3000 }),
    onXrChange: (on) => {
      if (on) ElMessage.success('已进入 WebXR 会话，可用手柄射线选择热点')
    },
  })
  await scene.value.init()
  const vr = await scene.value.mountVR(vrSlot.value)
  vrSupported.value = !!(vr && vr.supported)
  // 供离线生成 360 全景使用（scripts/generate-panorama.mjs）
  window.__capturePanorama = () => scene.value && scene.value.captureCubePanorama()
}

function enterVR() {
  router.push('/embed/vr?embed=1')
}

async function loadData() {
  loading.value = true
  const [lmRes, dfRes] = await Promise.all([fetchLandmarks(), fetchDefectGeo()])
  landmarks.value = Array.isArray(lmRes.data) ? lmRes.data : []
  defects.value = Array.isArray(dfRes.data) ? dfRes.data : []
  degraded.value = dataState.degraded
  degradedMsg.value = dataState.reason || dataState.detail || '接口不可用'
  if (scene.value) {
    scene.value.setLandmarks(landmarks.value)
    scene.value.setDefects(defects.value)
  }
  loading.value = false
  if (degraded.value) {
    ElMessage.warning({ message: '后端接口未连通，已切换内置离线数据（三维联动逻辑不变）', duration: 4200 })
  }
}

function markerPayload(d) {
  if (!d) return null
  return {
    id: d.id, code: d.code, category: d.category, categoryName: d.categoryName,
    level: d.level, status: d.status, part: d.part, station: d.station,
    confidence: d.confidence, foundTime: d.foundTime, imageUrl: d.imageUrl,
    size: d.size ? { lengthMm: d.size.lengthMm, widthMm: d.size.widthMm } : null,
    aiAdvice: d.aiAdvice
  }
}

function notifyParent(type, payload) {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(JSON.parse(JSON.stringify(Object.assign({ type }, payload || {}))), '*')
  }
}

async function selectDefect(id, opts) {
  const o = opts || {}
  if (!id) return
  selectedDefectId.value = id
  selectedLandmark.value = null
  if (scene.value) scene.value.selectDefect(id, { focus: true })
  const el = itemRefs.get(id)
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  if (detailCache.has(id)) {
    selectedDefect.value = detailCache.get(id)
    return
  }
  selectedDefect.value = null
  const res = await fetchDefectDetail(id)
  const detail = res.data
  if (detail) {
    detailCache.set(id, detail)
    if (selectedDefectId.value === id) selectedDefect.value = detail
  }
}

function selectLandmark(lm) {
  if (!lm) return
  selectedLandmark.value = lm
  selectedDefectId.value = ''
  selectedDefect.value = null
  if (scene.value) scene.value.selectLandmark(lm.code, true)
}

function clearSelection() {
  selectedDefectId.value = ''
  selectedDefect.value = null
  selectedLandmark.value = null
  if (scene.value) scene.value.clearDefectSelection()
}

function focusSelectedDefect() {
  if (scene.value && selectedDefectId.value) scene.value.focusDefect(selectedDefectId.value)
  else ElMessage.info('请先选择一处病害')
}

function focusLandmark() {
  if (scene.value && selectedLandmark.value) scene.value.selectLandmark(selectedLandmark.value.code, true)
}

function resetView() {
  clearSelection()
  if (scene.value) scene.value.resetView()
}

function toggleScan() {
  if (!scene.value) return
  if (scanning.value) return
  if (!defects.value.length) {
    ElMessage.info('当前没有可扫描的病害点位')
    return
  }
  scene.value.setPreset('overview')
  scanHits.value = 0
  scannedIds.value = new Set()
  scanning.value = true
  setTimeout(() => {
    if (!scene.value) { scanning.value = false; return }
    const ok = scene.value.startScan()
    if (!ok) {
      scanning.value = false
      ElMessage.info('扫描启动失败，请稍后重试')
    }
  }, 350)
}

function toggleThermal() {
  thermal.value = !thermal.value
  if (scene.value) scene.value.setThermal(thermal.value)
  ElMessage.info(thermal.value ? '已切换热红外示意模式：突出渗漏/渗水病类' : '已退出热红外模式')
}

function toggleLayer(key) {
  layers[key] = !layers[key]
  if (scene.value) scene.value.setLayer(key, layers[key])
}

async function openPanorama() {
  panoramaOpen.value = true
  await nextTick()
  const list = landmarks.value.slice(0, 8)
  pano.value = new PanoramaScene(panoStage.value, {
    onHotspot: (item) => {
      closePanorama()
      const lm = landmarks.value.find((x) => x.code === item.code) || item
      selectLandmark(lm)
    },
  })
  pano.value.mount(list)
}

function closePanorama() {
  if (pano.value) {
    pano.value.dispose()
    pano.value = null
  }
  panoramaOpen.value = false
}

function onKeydown(e) {
  if (e.key === 'Escape') {
    if (panoramaOpen.value) closePanorama()
    else clearSelection()
  }
}

function onPointerLeave() { notifyParent('scene-marker-hover', { marker: null }) }

function onEmbedMessage(event) {
  const data = event.data || {}
  if (data.type === 'twin-layer' && typeof data.key === 'string' && Object.prototype.hasOwnProperty.call(layers, data.key)) {
    const desired = !!data.visible
    if (layers[data.key] !== desired) toggleLayer(data.key)
  }
  if (data.type === 'twin-reset') resetView()
  if (data.type === 'twin-scan' && scanning.value !== !!data.active) toggleScan()
  if (data.type === 'twin-thermal' && thermal.value !== !!data.active) toggleThermal()
  if (data.type === 'twin-focus' && data.id != null) selectDefect(data.id, { fromScene: true })
}

onMounted(async () => {
  window.addEventListener('message', onEmbedMessage)
  await initScene()
  await loadData()
  window.addEventListener('keydown', onKeydown)
  document.documentElement.addEventListener('pointerleave', onPointerLeave)
  statsTimer = setInterval(() => {
    if (!scene.value) return
    const s = scene.value.getStats()
    stats.calls = s.calls
    stats.triangles = s.triangles
  }, 800)
})

onBeforeUnmount(() => {
  window.removeEventListener('message', onEmbedMessage)
  window.removeEventListener('keydown', onKeydown)
  document.documentElement.removeEventListener('pointerleave', onPointerLeave)
  if (statsTimer) clearInterval(statsTimer)
  closePanorama()
  if (scene.value) {
    scene.value.dispose()
    scene.value = null
  }
})
</script>

<style scoped>
.twin-root {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 520px;
  background: #0a0d0b;
  color: var(--hc-text, #ece7da);
  overflow: hidden;
}

/* ---------- 工具条 ---------- */
.twin-toolbar {
  height: 48px;
  flex: none;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 14px;
  background: linear-gradient(180deg, rgba(8, 32, 50, 0.96), rgba(5, 21, 35, 0.9));
  border-bottom: 1px solid rgba(200, 169, 126, 0.16);
  z-index: 6;
}
.tb-brand { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
.tb-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: #c8a97e; box-shadow: 0 0 10px rgba(200, 169, 126, 0.9);
}
.tb-name { font-size: 14px; font-weight: 600; letter-spacing: 0.8px; }
.tb-sub { font-size: 10.5px; color: var(--hc-muted2, #6f7168); padding-left: 8px; border-left: 1px solid rgba(200, 169, 126, 0.16); }
.tb-kpis { display: flex; align-items: center; gap: 14px; }
.kpi { display: flex; flex-direction: column; line-height: 1.25; }
.kpi i { font-style: normal; font-size: 9.5px; color: var(--hc-muted2, #6f7168); letter-spacing: 0.4px; }
.kpi b { font-size: 13px; color: #f0ece2; letter-spacing: 0.4px; }
.kpi.warn b { color: #d9b877; }
.tb-spacer { flex: 1; }
.tb-actions { display: flex; align-items: center; gap: 8px; }
.tb-actions :deep(.el-button) { background: rgba(16, 21, 18,  0.7); border-color: rgba(200, 169, 126, 0.22); }
.tb-fps {
  display: flex; align-items: center; gap: 6px; font-size: 10.5px; color: var(--hc-muted, #9a9a8e);
  padding-left: 12px; border-left: 1px solid rgba(200, 169, 126, 0.14); font-variant-numeric: tabular-nums;
}
.tb-fps b { color: #7fae9b; font-size: 12px; }
.fps-dot { width: 6px; height: 6px; border-radius: 50%; background: #7fae9b; box-shadow: 0 0 8px rgba(127, 174, 155, 0.9); }
.fps-dot.low { background: #d4a35f; box-shadow: 0 0 8px rgba(212, 163, 95, 0.9); }
.drawcalls { color: var(--hc-muted2, #6f7168); margin-left: 4px; }
.vr-slot { display: inline-flex; }
.vr-slot :deep(button) { font-size: 12px !important; }
.layer-item { display: inline-flex; align-items: center; gap: 6px; }
.layer-item.off { color: #6f7168; }

/* ---------- 三栏 ---------- */
.twin-body { flex: 1; min-height: 0; display: flex; }
.twin-left, .twin-right {
  flex: none;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, rgba(7, 27, 44, 0.94), rgba(4, 17, 29, 0.96));
  min-height: 0;
}
.twin-left { width: 260px; border-right: 1px solid rgba(200, 169, 126, 0.16); }
.twin-right { width: 300px; border-left: 1px solid rgba(200, 169, 126, 0.16); }

.side-head {
  height: 38px; flex: none; display: flex; align-items: center; justify-content: space-between;
  padding: 0 12px; border-bottom: 1px solid rgba(200, 169, 126, 0.1);
}
.side-title { font-size: 12.5px; font-weight: 600; letter-spacing: 0.6px; }
.side-title::before {
  content: ""; display: inline-block; width: 3px; height: 11px; margin-right: 7px;
  border-radius: 2px; background: linear-gradient(180deg, #c8a97e, rgba(200, 169, 126, 0.1));
  box-shadow: 0 0 8px rgba(200, 169, 126, 0.6); vertical-align: -1px;
}
.side-count { font-size: 10.5px; color: var(--hc-muted, #9a9a8e); }
.side-filters { padding: 9px 10px 7px; display: flex; flex-direction: column; gap: 7px; border-bottom: 1px solid rgba(200, 169, 126, 0.08); }
.kw-input :deep(.el-input__wrapper), .cat-select :deep(.el-select__wrapper) { background: rgba(16, 21, 18,  0.85); box-shadow: 0 0 0 1px rgba(200, 169, 126, 0.16) inset; }
.status-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.chip {
  padding: 2px 8px; font-size: 10.5px; border-radius: 999px; cursor: pointer;
  color: #9a9a8e; border: 1px solid rgba(200, 169, 126, 0.16); background: rgba(200, 169, 126, 0.04);
  transition: all 0.18s ease;
}
.chip:hover { color: #e2d0b6; }
.chip.active { color: #0a0d0b; background: linear-gradient(135deg, #c8a97e, #d8c09d); border-color: #c8a97e; font-weight: 600; }
.side-scroll { flex: 1; min-height: 0; }
.list-empty { padding: 34px 12px; text-align: center; font-size: 11.5px; color: #6f7168; }
.defect-item {
  position: relative; display: flex; align-items: center; gap: 8px;
  padding: 8px 10px 8px 12px; cursor: pointer; border-bottom: 1px solid rgba(200, 169, 126, 0.06);
  transition: background 0.18s ease;
}
.defect-item:hover { background: rgba(200, 169, 126, 0.07); }
.defect-item.active { background: rgba(200, 169, 126, 0.14); box-shadow: inset 2px 0 0 #c8a97e; }
.defect-item.scanned .di-code { color: #7fae9b; }
.di-bar { width: 3px; height: 26px; border-radius: 2px; flex: none; box-shadow: 0 0 8px currentColor; }
.di-main { flex: 1; min-width: 0; }
.di-l1 { display: flex; align-items: baseline; gap: 6px; }
.di-l1 b { font-size: 12px; font-weight: 600; color: #e9f8ff; }
.di-code { font-size: 9.5px; color: #6f7168; font-variant-numeric: tabular-nums; }
.di-l2 { display: flex; gap: 8px; margin-top: 2px; font-size: 10px; color: #7d95ab; }
.di-station { color: #6f7168; }
.di-right { flex: none; display: flex; flex-direction: column; align-items: flex-end; gap: 3px; }
.di-status { font-size: 9.5px; color: #9a9a8e; }
.side-foot {
  height: 30px; flex: none; display: flex; align-items: center; justify-content: space-between;
  padding: 0 10px; font-size: 10px; color: #6f7168; border-top: 1px solid rgba(200, 169, 126, 0.1);
}
.degraded-tag { padding: 1px 6px; border-radius: 3px; color: #d9b877; border: 1px solid rgba(251, 191, 36, 0.4); background: rgba(251, 191, 36, 0.08); }

/* ---------- 三维舞台 ---------- */
.twin-stage { position: relative; flex: 1; min-width: 0; overflow: hidden; background: #0a0d0b; }
.stage-canvas { position: absolute; inset: 0; }
.stage-overlay { position: absolute; inset: 0; pointer-events: none; z-index: 3; }
.thermal-overlay {
  background:
    radial-gradient(720px 420px at 26% 68%, rgba(255, 106, 0, 0.38), transparent 62%),
    radial-gradient(560px 360px at 74% 34%, rgba(255, 166, 0, 0.22), transparent 60%),
    linear-gradient(180deg, rgba(30, 8, 20, 0.35), rgba(40, 10, 6, 0.22));
  mix-blend-mode: screen;
}
.stage-hud { position: absolute; z-index: 4; display: flex; align-items: center; gap: 8px; padding: 5px 9px; font-size: 10.5px; color: #b8b3a6; background: rgba(10, 13, 11, 0.72); border: 1px solid rgba(200, 169, 126, 0.16); border-radius: 6px; backdrop-filter: blur(6px); }
.hud-legend { top: 12px; left: 12px; }
.legend-title { color: #6d879c; margin-right: 2px; }
.legend-item { display: inline-flex; align-items: center; gap: 4px; }
.legend-item i { width: 7px; height: 7px; border-radius: 50%; box-shadow: 0 0 6px currentColor; }
.hud-tip { bottom: 12px; left: 12px; color: #6d879c; }
.stage-badge { position: absolute; top: 12px; right: 12px; z-index: 4; display: flex; align-items: center; gap: 6px; padding: 5px 10px; font-size: 11px; border-radius: 6px; color: #ffd9b0; border: 1px solid rgba(255, 141, 60, 0.42); background: rgba(60, 22, 8, 0.72); backdrop-filter: blur(6px); }
.scan-badge { top: 52px; color: #e2d0b6; border-color: rgba(200, 169, 126, 0.42); background: rgba(6, 38, 52, 0.78); }
.stage-degraded { position: absolute; bottom: 48px; left: 50%; transform: translateX(-50%); z-index: 4; display: flex; align-items: center; gap: 7px; padding: 6px 12px; font-size: 11px; color: #fcd9a0; background: rgba(46, 32, 6, 0.82); border: 1px solid rgba(251, 191, 36, 0.35); border-radius: 999px; }
.stage-loading { position: absolute; inset: 0; z-index: 7; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; font-size: 12px; color: #8fd8e8; background: radial-gradient(600px 380px at 50% 45%, rgba(12, 48, 70, 0.65), rgba(10, 13, 11, 0.96)); }
.stage-loading :deep(.el-icon) { font-size: 30px; color: #c8a97e; }

/* ---------- 右侧面板 ---------- */
.panel-head { flex: none; padding: 10px 12px 8px; border-bottom: 1px solid rgba(200, 169, 126, 0.12); }
.ph-l1 { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.ph-l1 b { font-size: 13.5px; font-weight: 600; letter-spacing: 0.4px; }
.ph-code { margin-top: 4px; font-size: 10px; color: #6f7168; letter-spacing: 0.6px; font-variant-numeric: tabular-nums; }
.panel-scroll { flex: 1; min-height: 0; }
.panel-body { padding: 10px 12px 16px; display: flex; flex-direction: column; gap: 10px; }
.defect-img { width: 100%; height: 128px; border-radius: 8px; overflow: hidden; border: 1px solid rgba(200, 169, 126, 0.18); background: #061a2a; }
.defect-img :deep(img) { width: 100%; height: 100%; object-fit: cover; }
.img-fallback { height: 100%; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #6f7168; background: linear-gradient(135deg, #0a2338, #06192a); }
.conf-row { display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: #9a9a8e; }
.conf-row b { font-size: 12.5px; font-variant-numeric: tabular-nums; }
.kv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px 10px; }
.kv { display: flex; flex-direction: column; gap: 1px; padding: 6px 8px; border-radius: 6px; background: rgba(200, 169, 126, 0.04); border: 1px solid rgba(200, 169, 126, 0.08); }
.kv i { font-style: normal; font-size: 9.5px; color: #6f7168; }
.kv b { font-size: 11.5px; color: #f0ece2; font-variant-numeric: tabular-nums; word-break: break-all; }
.advice { padding: 8px 9px; border-radius: 7px; border: 1px dashed rgba(200, 169, 126, 0.22); background: rgba(200, 169, 126, 0.04); }
.advice-title { display: flex; align-items: center; gap: 5px; font-size: 10.5px; color: #b7c9c4; margin-bottom: 4px; }
.advice p { margin: 0; font-size: 10.5px; line-height: 1.75; color: #9fb6c9; }
.panel-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.lm-hero { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 8px; background: linear-gradient(120deg, rgba(200, 169, 126, 0.12), rgba(14, 116, 144, 0.06)); border: 1px solid rgba(200, 169, 126, 0.18); }
.lm-hero :deep(.el-icon) { font-size: 26px; color: #c8a97e; }
.lm-hero b { display: block; font-size: 13px; }
.lm-hero span { font-size: 10.5px; color: #9a9a8e; }

/* ---------- 全景 ---------- */
.pano-mask { position: fixed; inset: 0; z-index: 60; background: #080b09; }
.pano-stage { position: absolute; inset: 0; }
.pano-bar {
  position: absolute; left: 0; right: 0; bottom: 0; height: 52px; display: flex; align-items: center; justify-content: space-between;
  padding: 0 16px; font-size: 11.5px; color: #b8d9ea;
  background: linear-gradient(180deg, rgba(10, 13, 11, 0), rgba(10, 13, 11, 0.9));
}
</style>

<style>
/* 动态创建的 DOM（地标标签/病害标签）与 canvas 滤镜必须是全局样式 */
.twin-canvas-el { display: block; }
.twin-lm-label {
  display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px 2px 5px;
  font-size: 11px; color: #ece7da; white-space: nowrap; cursor: pointer;
  background: rgba(16, 21, 18, 0.82); border: 1px solid rgba(200, 169, 126, .35);
  border-radius: 999px; backdrop-filter: blur(4px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, .35); pointer-events: auto;
  transform: translateY(-4px);
}
.twin-lm-label:hover { background: rgba(28, 35, 30, 0.94); }
.twin-lm-label.is-active { background: #c8a97e; color: #0a0d0b; font-weight: 600; }
.twin-lm-label.is-offline { opacity: 0.62; }
.twin-lm-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--lm-color, #c8a97e); box-shadow: 0 0 8px var(--lm-color, #c8a97e); }
.twin-defect-label {
  display: flex; flex-direction: column; gap: 1px; padding: 4px 8px;
  border-radius: 6px; background: rgba(10, 13, 11, 0.86);
  border: 1px solid var(--lv-color, #c8a97e); box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
  pointer-events: none; white-space: nowrap;
}
.twin-defect-label b { font-size: 10.5px; color: #f0ece2; letter-spacing: 0.4px; }
.twin-defect-label em { font-style: normal; font-size: 10px; color: var(--lv-color, #c8a97e); }
.twin-stage.is-thermal .twin-canvas-el { filter: grayscale(0.86) contrast(1.42) brightness(1.06); }
.twin-vr-btn {
  padding: 5px 12px !important; min-width: 74px; height: 24px !important; line-height: 14px !important;
  font-size: 12px !important; color: #f0ece2 !important; background: rgba(16, 21, 18,  0.7) !important;
  border: 1px solid rgba(200, 169, 126, 0.3) !important; border-radius: 4px !important; cursor: pointer;
}
</style>
