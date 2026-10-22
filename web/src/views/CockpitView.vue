<template>
  <div class="cp">
    <!-- 全屏三维舞台 -->
    <div class="cp-map">
      <iframe
        ref="frameRef"
        :key="activeStage + '-' + mapKey"
        :src="activeStageMeta.src"
        class="cp-map-frame"
        :title="activeStageMeta.label"
        allow="fullscreen; xr-spatial-tracking"
        @load="syncLayers"
      ></iframe>
      <div class="cp-map-wash"></div>
      <div class="cp-map-vignette"></div>
    </div>

    <!-- 顶部：居中标题 + 右上后台入口 -->
    <header class="cp-head">
      <div class="cp-title">
        <span class="cp-title-rule"></span>
        <h1>青岚水库数字孪生大屏</h1>
        <span class="cp-title-rule"></span>
      </div>
      <button class="cp-admin" type="button" @click="go('/inspection')">后台管理 <span>↗</span></button>
    </header>

    <!-- 左侧总览 -->
    <aside class="cp-rail cp-left" aria-label="工程运行总览">
      <section class="cp-panel">
        <div class="cp-panel-head"><div><h2>工程运行</h2><span>水雨情 · 实时监测</span></div><i class="cp-live"><b></b>实时</i></div>
        <div class="cp-kpis">
          <div v-for="card in kpiCards" :key="card.label" class="cp-kpi">
            <b>{{ card.value }}<small>{{ card.unit }}</small></b>
            <span>{{ card.label }}</span>
            <em>{{ card.note }}</em>
          </div>
        </div>
      </section>

      <section class="cp-panel cp-patrol">
        <div class="cp-panel-head"><div><h2>巡查任务</h2><span>本月计划执行</span></div><button type="button" @click="go('/inspection')">查看 →</button></div>
        <div class="cp-progress"><b>{{ patrolPercent }}<small>%</small></b><span>已完成 {{ doneTasks }} / {{ stats.taskTotal }} 项</span></div>
        <div class="cp-track"><i :style="{ width: patrolPercent + '%' }"></i></div>
        <div class="cp-tasks">
          <button v-for="(task, index) in tasks.slice(0, 3)" :key="task.id" type="button" @click="go('/inspection')">
            <i>{{ String(index + 1).padStart(2, '0') }}</i><span>{{ task.name }}</span><em>{{ task.progress }}%</em>
          </button>
          <div v-if="!tasks.length" class="cp-empty">暂无巡查任务</div>
        </div>
      </section>

      <section class="cp-panel cp-parts">
        <div class="cp-panel-head"><div><h2>病害分布</h2><span>按工程部位统计</span></div><i class="cp-count">{{ partRank.length }} 个部位</i></div>
        <div class="cp-part-list">
          <div v-for="(item, index) in partRank" :key="item.name" class="cp-part">
            <i>{{ String(index + 1).padStart(2, '0') }}</i><span>{{ item.name }}</span>
            <div class="cp-part-bar"><b :style="{ width: item.pct + '%' }"></b></div><em>{{ item.value }}</em>
          </div>
          <div v-if="!partRank.length" class="cp-empty">暂无病害点位</div>
        </div>
      </section>
    </aside>

    <!-- 右侧总览 -->
    <aside class="cp-rail cp-right" aria-label="病害与告警总览">
      <section class="cp-panel cp-disease">
        <div class="cp-panel-head"><div><h2>病害统计</h2><span>当前处置状态</span></div><button type="button" @click="go('/defects')">查看 →</button></div>
        <div class="cp-disease-total"><b>{{ String(stats.defectTotal || 0).padStart(2, '0') }}</b><span>处<br><small>累计病害</small></span></div>
        <div class="cp-disease-metrics">
          <div><b>{{ stats.pendingReview || 0 }}</b><span>待复核</span></div>
          <div><b>{{ stats.closedRate || 0 }}<small>%</small></b><span>闭环率</span></div>
          <div><b>{{ stats.alarmUnread || 0 }}</b><span>未读告警</span></div>
        </div>
      </section>

      <section class="cp-panel cp-risk">
        <div class="cp-panel-head"><div><h2>风险分级</h2><span>按病害等级构成</span></div><i class="cp-count">共 {{ levelTotal }} 处</i></div>
        <div class="cp-levels">
          <div v-for="lv in levelStats" :key="lv.level" class="cp-level">
            <i>{{ lv.level }}</i><div class="cp-level-track"><b :class="'lv' + lv.level" :style="{ width: lv.pct + '%' }"></b></div><em>{{ String(lv.value).padStart(2, '0') }}</em>
          </div>
        </div>
        <div class="cp-level-legend"><span>Ⅰ 轻微</span><span>Ⅱ 一般</span><span>Ⅲ 较重</span><span>Ⅳ 严重</span></div>
      </section>

      <section class="cp-panel cp-alerts">
        <div class="cp-panel-head"><div><h2>监测告警</h2><span>未处理与已确认</span></div><button type="button" @click="go('/monitor')">全部 →</button></div>
        <div class="cp-alert-list">
          <button v-for="alarm in alarms.slice(0, 3)" :key="alarm.id" type="button" class="cp-alert" @click="go('/monitor')">
            <i :class="alarm.level">{{ levelText(alarm.level) }}</i>
            <span><b>{{ alarm.title }}</b><small>{{ alarm.time }}</small></span>
            <em :class="{ unread: alarm.status !== 'ACKED' }"></em>
          </button>
          <div v-if="!alarms.length" class="cp-empty">暂无实时告警</div>
        </div>
      </section>
    </aside>

    <!-- 底部：图例 / 三模式切换 / 地图控制 -->
    <div class="cp-bottom">
      <div class="cp-legend">
        <span class="cp-legend-title">病害等级</span>
        <span class="cp-legend-item"><i class="lv1"></i>Ⅰ</span>
        <span class="cp-legend-item"><i class="lv2"></i>Ⅱ</span>
        <span class="cp-legend-item"><i class="lv3"></i>Ⅲ</span>
        <span class="cp-legend-item"><i class="lv4"></i>Ⅳ</span>
        <span class="cp-legend-sep"></span>
        <span class="cp-legend-item"><i class="dot-jade"></i>在线</span>
      </div>

      <div class="cp-mode" role="tablist" aria-label="场景切换">
        <button v-for="stage in stages" :key="stage.key" type="button" role="tab" :aria-selected="activeStage === stage.key" :class="{ active: activeStage === stage.key }" @click="switchStage(stage.key)">{{ stage.label }}</button>
      </div>

      <div class="cp-tools">
        <button v-if="activeStage === 'twin'" type="button" class="cp-tool" title="图层控制" @click="layerPanel = !layerPanel"><el-icon><Grid /></el-icon><span>图层</span></button>
        <button type="button" class="cp-tool" title="复位视角" @click="resetMap"><el-icon><Refresh /></el-icon><span>复位</span></button>
        <button type="button" class="cp-tool" title="全屏" @click="toggleFullscreen"><el-icon><FullScreen /></el-icon><span>{{ isFullscreen ? '退出' : '全屏' }}</span></button>
      </div>
    </div>

    <section class="cp-scene" :class="['is-' + activeStage, { collapsed: !sceneOpen }]" aria-label="数字孪生场景控制">
      <div class="cp-scene-head">
        <div class="cp-scene-title">
          <i class="cp-scene-dot"></i>
          <span>数字孪生场景</span>
          <em>{{ activeStageMeta.label }}</em>
        </div>
        <button type="button" class="cp-scene-toggle" @click="sceneOpen = !sceneOpen">{{ sceneOpen ? '收起' : '展开' }} <span>{{ sceneOpen ? '⌄' : '⌃' }}</span></button>
      </div>
      <div v-if="sceneOpen" class="cp-scene-body">
        <div class="cp-scene-props">
          <div v-for="item in sceneProps" :key="item.label"><b>{{ item.value }}</b><span>{{ item.label }}</span></div>
        </div>
        <div class="cp-scene-actions">
          <button v-for="action in sceneActions" :key="action.key" type="button" :class="{ active: action.active }" @click="runSceneAction(action.key)">
            <el-icon><component :is="action.icon" /></el-icon><span>{{ action.label }}</span>
          </button>
        </div>
      </div>
    </section>

    <div v-if="layerPanel && activeStage === 'twin'" class="cp-layer-panel">
      <div class="cp-layer-title">图层控制</div>
      <button v-for="opt in layerOptions" :key="opt.key" type="button" class="cp-layer-row" @click="toggleLayer(opt.key)">
        <i :class="{ on: layers[opt.key] }"><b></b></i><span>{{ opt.label }}</span>
      </button>
    </div>

    <div v-if="!stageLoaded" class="cp-loading"><span></span>正在载入 {{ activeStageMeta.label }}</div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Aim, FullScreen, Grid, Location, Picture, Position, Refresh, Sunny, SwitchButton, VideoPlay, View } from '@element-plus/icons-vue'
import { fetchDashboardOverview, fetchTasks, fetchDefects, fetchAlarms } from '@/api'

const router = useRouter()
const frameRef = ref(null)
const mapKey = ref(0)
const stageLoaded = ref(false)
const isFullscreen = ref(false)
const layerPanel = ref(false)
const layers = reactive({ defect: true, landmark: true, monitor: true, water: true })
const sceneOpen = ref(true)
const scanning = ref(false)
const thermal = ref(false)
const cesiumDefects = ref(true)
const cesiumWater = ref(true)
const autoRotate = ref(true)
const stereo = ref(false)
const vrScene = ref('坝顶')
const layerOptions = [
  { key: 'defect', label: '病害点位' },
  { key: 'landmark', label: '地标标记' },
  { key: 'monitor', label: '监测点' },
  { key: 'water', label: '水面' }
]
const stages = [
  { key: 'twin', label: '三维孪生', src: '/embed/twin?embed=1' },
  { key: 'cesium', label: 'Cesium 实景', src: '/embed/cesium?embed=1' },
  { key: 'vr', label: '720° 全景', src: '/embed/vr?embed=1' }
]
const activeStage = ref('twin')
const activeStageMeta = computed(() => stages.find((s) => s.key === activeStage.value) || stages[0])

const tasks = ref([])
const defects = ref([])
const alarms = ref([])
const overview = ref({
  onlineRate: 98.6,
  water: { level: 132.42, rainfall: 12.6, inflow: 8.4 },
  project: { normalLevel: 132.6 },
  stats: { defectTotal: 8, pendingReview: 3, taskTotal: 3, alarmUnread: 2, closedRate: 25 },
  alarms: []
})

const stats = computed(() => overview.value.stats || {})
const water = computed(() => overview.value.water || {})
const project = computed(() => overview.value.project || {})
const kpiCards = computed(() => [
  { label: '库水位', value: water.value.level ?? '—', unit: 'm', note: '汛限 ' + (project.value.normalLevel ?? 132.6) + ' m' },
  { label: '今日降雨', value: water.value.rainfall ?? '—', unit: 'mm', note: '近 24 小时' },
  { label: '入库流量', value: water.value.inflow ?? '—', unit: 'm³/s', note: '实时监测' },
  { label: '病害总数', value: stats.value.defectTotal || 0, unit: '处', note: '累计台账' },
  { label: '待复核', value: stats.value.pendingReview || 0, unit: '处', note: '需人工确认' },
  { label: '设备在线率', value: overview.value.onlineRate || 0, unit: '%', note: '监测设备' }
])
const doneTasks = computed(() => tasks.value.filter((t) => t.status === 'DONE').length)
const patrolPercent = computed(() => {
  if (!tasks.value.length) return 0
  return Math.round(tasks.value.reduce((sum, t) => sum + (t.progress || 0), 0) / tasks.value.length)
})
const partRank = computed(() => {
  const map = {}
  defects.value.forEach((d) => { const key = d.part || '其他'; map[key] = (map[key] || 0) + 1 })
  const list = Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5)
  const max = Math.max(1, ...list.map((i) => i.value))
  return list.map((i) => ({ ...i, pct: Math.round((i.value / max) * 100) }))
})
const levelTotal = computed(() => defects.value.length)
const levelStats = computed(() => ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'].map((level) => {
  const value = defects.value.filter((d) => d.level === level).length
  return { level, value, pct: Math.round((value / Math.max(1, defects.value.length)) * 100) }
}))

const sceneProps = computed(() => {
  if (activeStage.value === 'twin') {
    return [
      { label: '病害点位', value: defects.value.length || stats.value.defectTotal || 0 },
      { label: '待复核', value: stats.value.pendingReview || 0 },
      { label: '三维地标', value: 12 },
      { label: '场景状态', value: scanning.value ? '扫描中' : thermal.value ? '热红外' : '常态' }
    ]
  }
  if (activeStage.value === 'cesium') {
    return [
      { label: '瓦片状态', value: '3D Tiles' },
      { label: '病害点位', value: defects.value.length || stats.value.defectTotal || 0 },
      { label: '水面', value: cesiumWater.value ? '显示' : '隐藏' },
      { label: '视角', value: '坝区' }
    ]
  }
  return [
    { label: '全景热点', value: defects.value.length || stats.value.defectTotal || 0 },
    { label: '场景片段', value: 4 },
    { label: '自动旋转', value: autoRotate.value ? '开启' : '关闭' },
    { label: 'VR 分屏', value: stereo.value ? '开启' : '关闭' }
  ]
})

const sceneActions = computed(() => {
  if (activeStage.value === 'twin') {
    return [
      { key: 'twin-scan', label: scanning.value ? '停止扫描' : '扫描巡检', icon: VideoPlay, active: scanning.value },
      { key: 'twin-thermal', label: thermal.value ? '退出热红外' : '热红外', icon: Sunny, active: thermal.value },
      { key: 'twin-layer', label: '图层控制', icon: Grid, active: layerPanel.value },
      { key: 'twin-reset', label: '复位视角', icon: Refresh, active: false }
    ]
  }
  if (activeStage.value === 'cesium') {
    return [
      { key: 'cesium-globe', label: '全球视角', icon: Position, active: false },
      { key: 'cesium-dam', label: '定位坝区', icon: Aim, active: false },
      { key: 'cesium-defects', label: cesiumDefects.value ? '隐藏病害' : '显示病害', icon: Grid, active: cesiumDefects.value },
      { key: 'cesium-water', label: cesiumWater.value ? '隐藏水面' : '显示水面', icon: View, active: cesiumWater.value }
    ]
  }
  return [
    { key: 'vr-rotate', label: autoRotate.value ? '停止旋转' : '自动旋转', icon: Refresh, active: autoRotate.value },
    { key: 'vr-stereo', label: stereo.value ? '退出分屏' : 'VR 分屏', icon: FullScreen, active: stereo.value },
    { key: 'vr-scene-坝顶', label: '坝顶', icon: Location, active: vrScene.value === '坝顶' },
    { key: 'vr-scene-下游坡', label: '下游坡', icon: Picture, active: vrScene.value === '下游坡' },
    { key: 'vr-scene-库区水面', label: '库区', icon: View, active: vrScene.value === '库区水面' },
    { key: 'vr-scene-溢洪道', label: '溢洪道', icon: SwitchButton, active: vrScene.value === '溢洪道' }
  ]
})

function go(path) { router.push(path) }
function levelText(level) {
  return ({ 'Ⅰ': 'Ⅰ', 'Ⅱ': 'Ⅱ', 'Ⅲ': 'Ⅲ', 'Ⅳ': 'Ⅳ', BLUE: '蓝', YELLOW: '黄', ORANGE: '橙', RED: '红', LEVEL_1: 'Ⅰ', LEVEL_2: 'Ⅱ', LEVEL_3: 'Ⅲ', LEVEL_4: 'Ⅳ' })[level] || '告警'
}
function postToFrame(msg) { frameRef.value?.contentWindow?.postMessage(msg, '*') }
function syncLayers() {
  stageLoaded.value = true
  if (activeStage.value === 'twin') {
    layerOptions.forEach((opt) => postToFrame({ type: 'twin-layer', key: opt.key, visible: layers[opt.key] }))
    return
  }
  if (activeStage.value === 'cesium') {
    postToFrame({ type: 'cesium-defects', visible: cesiumDefects.value })
    postToFrame({ type: 'cesium-water', visible: cesiumWater.value })
    return
  }
  postToFrame({ type: 'vr-rotate', autoRotate: autoRotate.value })
  postToFrame({ type: 'vr-stereo', stereo: stereo.value })
  postToFrame({ type: 'vr-scene', label: vrScene.value })
}
function switchStage(key) {
  if (activeStage.value === key) return
  activeStage.value = key
  stageLoaded.value = false
  layerPanel.value = false
  scanning.value = false
  thermal.value = false
  cesiumDefects.value = true
  cesiumWater.value = true
  autoRotate.value = true
  stereo.value = false
  vrScene.value = '坝顶'
  mapKey.value += 1
}
function toggleLayer(key) {
  layers[key] = !layers[key]
  postToFrame({ type: 'twin-layer', key, visible: layers[key] })
}
function runSceneAction(key) {
  if (key === 'twin-scan') {
    scanning.value = !scanning.value
    postToFrame({ type: 'twin-scan', active: scanning.value })
    return
  }
  if (key === 'twin-thermal') {
    thermal.value = !thermal.value
    postToFrame({ type: 'twin-thermal', active: thermal.value })
    return
  }
  if (key === 'twin-layer') { layerPanel.value = !layerPanel.value; return }
  if (key === 'twin-reset') { postToFrame({ type: 'twin-reset' }); return }
  if (key === 'cesium-globe') { postToFrame({ type: 'cesium-globe' }); return }
  if (key === 'cesium-dam') { postToFrame({ type: 'cesium-reset' }); return }
  if (key === 'cesium-defects') {
    cesiumDefects.value = !cesiumDefects.value
    postToFrame({ type: 'cesium-defects', visible: cesiumDefects.value })
    return
  }
  if (key === 'cesium-water') {
    cesiumWater.value = !cesiumWater.value
    postToFrame({ type: 'cesium-water', visible: cesiumWater.value })
    return
  }
  if (key === 'vr-rotate') {
    autoRotate.value = !autoRotate.value
    postToFrame({ type: 'vr-rotate', autoRotate: autoRotate.value })
    return
  }
  if (key === 'vr-stereo') {
    stereo.value = !stereo.value
    postToFrame({ type: 'vr-stereo', stereo: stereo.value })
    return
  }
  if (key.startsWith('vr-scene-')) {
    vrScene.value = key.slice(9)
    postToFrame({ type: 'vr-scene', label: vrScene.value })
  }
}

function resetMap() {
  if (activeStage.value === 'twin') postToFrame({ type: 'twin-reset' })
  else if (activeStage.value === 'cesium') postToFrame({ type: 'cesium-reset' })
  else { mapKey.value += 1; stageLoaded.value = false }
}
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen()
}
function onFullscreenChange() { isFullscreen.value = !!document.fullscreenElement }

async function load() {
  try { const data = await fetchDashboardOverview(); if (data) overview.value = data } catch (e) { /* keep seed */ }
  try { const data = await fetchTasks(); tasks.value = Array.isArray(data) ? data : [] } catch (e) { tasks.value = [] }
  try { const data = await fetchDefects({ page: 1, size: 100 }); defects.value = (data && data.list) || [] } catch (e) { defects.value = [] }
  try { const data = await fetchAlarms(); alarms.value = Array.isArray(data) ? data : (data && data.list) || [] } catch (e) { alarms.value = overview.value.alarms || [] }
  if (!alarms.value.length) alarms.value = overview.value.alarms || []
}

let timer = null
onMounted(async () => {
  await load()
  document.addEventListener('fullscreenchange', onFullscreenChange)
  timer = setInterval(load, 30000)
})
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})
</script>

<style scoped>
.cp {
  position: fixed; inset: 0; overflow: hidden; color: #f4efe4;
  background: #070b09; font-family: var(--font-sans); user-select: none;
  --glass-line: rgba(255,255,255,.10);
  --glass-text: #f4efe4;
  --glass-muted: rgba(244,239,228,.58);
  --glass-faint: rgba(244,239,228,.56);
  --glass-gold: #d5b98c;
  --glass-jade: #97c6b0;
}
button { font-family: inherit; cursor: pointer; }

/* 三维底图 */
.cp-map { position: absolute; inset: 0; background: #070b09; }
.cp-map-frame { width: 100%; height: 100%; border: 0; display: block; filter: brightness(1.5) saturate(.86) contrast(.96); }
.cp-map-wash { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(80% 70% at 20% 10%, rgba(202,220,210,.12), transparent 55%), radial-gradient(70% 60% at 90% 90%, rgba(200,169,126,.08), transparent 60%); }
.cp-map-vignette { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, rgba(5,8,6,.30), transparent 7%, transparent 91%, rgba(5,8,6,.34)), linear-gradient(90deg, rgba(5,8,6,.24), transparent 8%, transparent 92%, rgba(5,8,6,.24)); }

/* 顶部 */
.cp-head { position: absolute; z-index: 20; left: 0; right: 0; top: 0; height: 102px; display: flex; align-items: center; justify-content: center; padding: 0 34px; pointer-events: none; background: linear-gradient(180deg, rgba(5,8,6,.34), rgba(5,8,6,.10) 76%, transparent); }
.cp-title { display: flex; align-items: center; gap: 18px; pointer-events: auto; }
.cp-title-rule { width: 58px; height: 1px; background: linear-gradient(90deg, transparent, rgba(244,239,228,.55)); }
.cp-title-rule:last-child { transform: scaleX(-1); }
.cp-title h1 { margin: 0; font-family: var(--font-serif); font-size: 26px; font-weight: 500; letter-spacing: .16em; color: #f7f2e7; text-shadow: 0 2px 22px rgba(0,0,0,.92), 0 0 12px rgba(0,0,0,.4); white-space: nowrap; }
.cp-admin { position: absolute; right: 34px; top: 30px; pointer-events: auto; display: inline-flex; align-items: center; gap: 6px; border: 0; border-radius: 999px; padding: 10px 17px; color: #f3eee3; background: rgba(18,23,19,.36); box-shadow: inset 0 0 0 1px rgba(255,255,255,.13), 0 12px 34px rgba(0,0,0,.24); backdrop-filter: blur(24px) saturate(150%); -webkit-backdrop-filter: blur(24px) saturate(150%); font-size: 11px; letter-spacing: .04em; transition: all .22s ease; }
.cp-admin span { color: var(--glass-gold); }
.cp-admin:hover { background: rgba(255,255,255,.10); box-shadow: inset 0 0 0 1px rgba(213,185,140,.45), 0 12px 34px rgba(0,0,0,.3); }

/* 左右卡片：无白边、无实底，真正的通透玻璃 */
.cp-rail { position: absolute; z-index: 15; top: 116px; bottom: 82px; width: 318px; display: flex; flex-direction: column; gap: 14px; }
.cp-left { left: 34px; }
.cp-right { right: 34px; }
.cp-panel { position: relative; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column; border-radius: 18px; padding: 18px 20px 16px; background: linear-gradient(155deg, rgba(18,24,20,.54), rgba(10,14,12,.46) 44%, rgba(6,9,7,.64)); backdrop-filter: blur(30px) saturate(145%); -webkit-backdrop-filter: blur(30px) saturate(145%); box-shadow: inset 0 0 0 1px rgba(255,255,255,.075), 0 20px 54px -22px rgba(0,0,0,.5); }
.cp-panel::before { content: ''; position: absolute; left: 12%; right: 12%; top: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.34), transparent); pointer-events: none; }
.cp-panel > * { position: relative; z-index: 1; }
.cp-panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding-bottom: 11px; margin-bottom: 12px; box-shadow: 0 1px 0 rgba(255,255,255,.075); }
.cp-panel-head h2 { margin: 0; font-family: var(--font-serif); font-size: 19px; font-weight: 500; letter-spacing: .06em; color: var(--glass-text); }
.cp-panel-head span { display: block; margin-top: 4px; color: rgba(244,239,228,.62); font-size: 8.5px; letter-spacing: .05em; }
.cp-panel-head button { border: 0; background: transparent; color: rgba(213,185,140,.82); font-size: 9px; padding: 2px 0; letter-spacing: .03em; }
.cp-panel-head button:hover { color: var(--glass-gold); }
.cp-live { display: inline-flex; align-items: center; gap: 5px; color: var(--glass-jade); font-style: normal; font-size: 8.5px; white-space: nowrap; }
.cp-live b { width: 4px; height: 4px; border-radius: 50%; background: var(--glass-jade); box-shadow: 0 0 0 3px rgba(151,198,176,.12); }
.cp-count { color: rgba(244,239,228,.58); font-style: normal; font-size: 9px; white-space: nowrap; }

.cp-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: 14px; column-gap: 8px; }
.cp-kpi { padding-left: 9px; box-shadow: inset 1px 0 0 rgba(255,255,255,.08); }
.cp-kpi:nth-child(3n + 1) { box-shadow: none; padding-left: 0; }
.cp-kpi b { display: block; font-family: var(--font-num); font-size: 27px; line-height: 1.05; font-weight: 400; color: var(--glass-text); }
.cp-kpi b small { margin-left: 1px; font-family: var(--font-sans); font-size: 8px; color: var(--glass-faint); }
.cp-kpi > span { display: block; margin-top: 4px; color: rgba(244,239,228,.68); font-size: 9px; }
.cp-kpi em { display: block; margin-top: 2px; color: rgba(244,239,228,.48); font-style: normal; font-size: 8px; }

.cp-progress { display: flex; align-items: baseline; gap: 9px; }
.cp-progress > b { font-family: var(--font-num); font-size: 50px; line-height: .9; font-weight: 400; color: var(--glass-text); }
.cp-progress > b small { font-size: 15px; color: var(--glass-gold); }
.cp-progress > span { color: var(--glass-faint); font-size: 8.5px; }
.cp-track { height: 1px; background: rgba(255,255,255,.12); margin: 12px 0 9px; }
.cp-track i { display: block; height: 1px; background: var(--glass-gold); }
.cp-tasks { display: flex; flex-direction: column; }
.cp-tasks button { display: flex; align-items: center; gap: 8px; width: 100%; border: 0; background: transparent; padding: 5px 0; box-shadow: 0 1px 0 rgba(255,255,255,.06); color: inherit; text-align: left; }
.cp-tasks button:last-child { box-shadow: none; }
.cp-tasks button:hover span { color: var(--glass-gold); }
.cp-tasks i { width: 17px; font-family: var(--font-num); font-size: 10px; color: var(--glass-faint); font-style: normal; }
.cp-tasks span { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgba(244,239,228,.82); font-size: 10px; }
.cp-tasks em { color: var(--glass-faint); font-family: var(--font-num); font-size: 10px; font-style: normal; }

.cp-part-list { display: flex; flex-direction: column; gap: 9px; }
.cp-part { display: flex; align-items: center; gap: 8px; font-size: 9.5px; }
.cp-part i { width: 17px; color: var(--glass-faint); font-family: var(--font-num); font-size: 10px; font-style: normal; }
.cp-part span { width: 62px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgba(244,239,228,.78); }
.cp-part-bar { flex: 1; height: 1px; background: rgba(255,255,255,.12); }
.cp-part-bar b { display: block; height: 1px; background: var(--glass-gold); opacity: .85; }
.cp-part em { width: 15px; text-align: right; color: rgba(244,239,228,.76); font-family: var(--font-num); font-size: 10px; font-style: normal; }

.cp-disease-total { display: flex; align-items: flex-end; gap: 9px; }
.cp-disease-total > b { font-family: var(--font-num); font-size: 72px; line-height: .8; font-weight: 400; color: var(--glass-text); }
.cp-disease-total > span { color: var(--glass-faint); font-size: 10px; line-height: 1.5; padding-bottom: 5px; }
.cp-disease-total > span small { color: rgba(244,239,228,.32); font-size: 8px; }
.cp-disease-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 14px; padding-top: 10px; box-shadow: 0 -1px 0 rgba(255,255,255,.07); }
.cp-disease-metrics div { display: flex; flex-direction: column; gap: 3px; }
.cp-disease-metrics b { font-family: var(--font-num); font-size: 21px; line-height: 1; font-weight: 400; color: var(--glass-text); }
.cp-disease-metrics b small { font-size: 8px; color: var(--glass-gold); }
.cp-disease-metrics span { color: var(--glass-faint); font-size: 8.5px; }

.cp-levels { display: flex; flex-direction: column; gap: 12px; }
.cp-level { display: flex; align-items: center; gap: 9px; }
.cp-level i { width: 14px; font-family: var(--font-serif); font-size: 11px; color: var(--glass-faint); font-style: normal; }
.cp-level-track { flex: 1; height: 1px; background: rgba(255,255,255,.12); }
.cp-level-track b { display: block; height: 1px; background: var(--glass-gold); opacity: .8; }
.cp-level-track b.lv1 { background: #d5c3a2; opacity: .55; }
.cp-level-track b.lv2 { background: #d5b98c; opacity: .72; }
.cp-level-track b.lv3 { background: #c9917b; opacity: .8; }
.cp-level-track b.lv4 { background: #bd7865; }
.cp-level em { width: 18px; text-align: right; color: rgba(244,239,228,.8); font-family: var(--font-num); font-size: 12px; font-style: normal; }
.cp-level-legend { display: flex; justify-content: space-between; gap: 4px; margin-top: 11px; padding-top: 8px; box-shadow: 0 -1px 0 rgba(255,255,255,.07); color: rgba(244,239,228,.36); font-size: 7.5px; }

.cp-alert-list { display: flex; flex-direction: column; }
.cp-alert { display: flex; align-items: flex-start; gap: 8px; width: 100%; border: 0; border-bottom: 1px solid rgba(255,255,255,.06); background: transparent; padding: 7px 0; color: inherit; text-align: left; }
.cp-alert:last-child { border-bottom: 0; }
.cp-alert:hover span b { color: var(--glass-gold); }
.cp-alert > i { flex: none; width: 18px; height: 18px; display: grid; place-items: center; border-radius: 50%; border: 1px solid rgba(201,123,99,.45); color: #df9a83; font-family: var(--font-serif); font-size: 8px; font-style: normal; }
.cp-alert > i.YELLOW { border-color: rgba(213,185,140,.45); color: var(--glass-gold); }
.cp-alert > i.BLUE { border-color: rgba(151,198,176,.45); color: var(--glass-jade); }
.cp-alert > span { flex: 1; min-width: 0; }
.cp-alert > span b { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgba(244,239,228,.84); font-size: 10px; font-weight: 400; transition: color .2s; }
.cp-alert > span small { display: block; margin-top: 3px; color: rgba(244,239,228,.32); font-family: var(--font-num); font-size: 8.5px; }
.cp-alert > em { width: 4px; height: 4px; margin-top: 5px; border-radius: 50%; background: rgba(244,239,228,.22); }
.cp-alert > em.unread { background: #d88870; box-shadow: 0 0 0 3px rgba(216,136,112,.12); }
.cp-empty { padding: 14px 0; text-align: center; color: var(--glass-faint); font-size: 9px; }

/* 底部 */
.cp-bottom { position: absolute; z-index: 22; left: 34px; right: 34px; bottom: 20px; height: 38px; display: flex; align-items: center; justify-content: space-between; gap: 16px; pointer-events: none; }
.cp-legend, .cp-mode, .cp-tools, .cp-layer-panel { pointer-events: auto; }
.cp-legend { display: flex; align-items: center; gap: 9px; height: 34px; padding: 0 13px; border-radius: 999px; background: rgba(18,23,19,.42); box-shadow: inset 0 0 0 1px rgba(255,255,255,.09); backdrop-filter: blur(22px) saturate(150%); color: rgba(244,239,228,.72); font-size: 8.5px; white-space: nowrap; }
.cp-legend-title { color: rgba(244,239,228,.42); letter-spacing: .06em; }
.cp-legend-item { display: inline-flex; align-items: center; gap: 4px; }
.cp-legend-item i { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
.cp-legend-item i.lv1 { background: #d5c3a2; }
.cp-legend-item i.lv2 { background: #d5b98c; }
.cp-legend-item i.lv3 { background: #c9917b; }
.cp-legend-item i.lv4 { background: #bd7865; }
.cp-legend-item i.dot-jade { background: #97c6b0; }
.cp-legend-sep { width: 1px; height: 11px; background: rgba(255,255,255,.12); }
.cp-mode { position: absolute; left: 50%; top: 0; transform: translateX(-50%); display: flex; align-items: center; gap: 2px; padding: 4px; border-radius: 999px; background: rgba(18,23,19,.42); box-shadow: inset 0 0 0 1px rgba(255,255,255,.09), 0 14px 36px rgba(0,0,0,.28); backdrop-filter: blur(26px) saturate(155%); -webkit-backdrop-filter: blur(26px) saturate(155%); }
.cp-mode button { border: 0; border-radius: 999px; background: transparent; color: rgba(244,239,228,.5); padding: 8px 17px; font-size: 9.5px; letter-spacing: .03em; transition: all .2s ease; white-space: nowrap; }
.cp-mode button:hover { color: rgba(244,239,228,.86); }
.cp-mode button.active { background: linear-gradient(145deg, rgba(213,185,140,.24), rgba(213,185,140,.10)); color: #e7d4b2; box-shadow: inset 0 0 0 1px rgba(213,185,140,.16); }
.cp-tools { display: flex; align-items: center; gap: 7px; }
.cp-tool { width: 34px; height: 34px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; border: 0; border-radius: 50%; background: rgba(18,23,19,.42); box-shadow: inset 0 0 0 1px rgba(255,255,255,.09); backdrop-filter: blur(22px); color: rgba(244,239,228,.65); transition: all .2s ease; }
.cp-tool .el-icon { font-size: 12px; }
.cp-tool span { font-size: 6px; letter-spacing: .02em; }
.cp-tool:hover { color: var(--glass-gold); box-shadow: inset 0 0 0 1px rgba(213,185,140,.35); }

.cp-layer-panel { position: absolute; z-index: 30; right: 34px; bottom: 64px; width: 168px; padding: 10px; border-radius: 14px; background: rgba(18,23,19,.34); box-shadow: inset 0 0 0 1px rgba(255,255,255,.1), 0 20px 44px rgba(0,0,0,.4); backdrop-filter: blur(30px) saturate(155%); }
.cp-layer-title { padding: 1px 6px 7px; color: rgba(244,239,228,.38); font-size: 8px; letter-spacing: .1em; }
.cp-layer-row { display: flex; align-items: center; gap: 8px; width: 100%; border: 0; border-radius: 8px; background: transparent; color: rgba(244,239,228,.74); padding: 7px 6px; font-size: 9.5px; text-align: left; }
.cp-layer-row:hover { background: rgba(255,255,255,.06); color: var(--glass-text); }
.cp-layer-row > i { width: 14px; height: 14px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(255,255,255,.18); display: grid; place-items: center; }
.cp-layer-row > i b { width: 6px; height: 6px; border-radius: 50%; background: transparent; }
.cp-layer-row > i.on { box-shadow: inset 0 0 0 1px rgba(213,185,140,.6); }
.cp-layer-row > i.on b { background: var(--glass-gold); }

.cp-loading { position: absolute; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; gap: 9px; background: rgba(7,11,9,.5); color: rgba(244,239,228,.65); font-size: 10px; letter-spacing: .1em; backdrop-filter: blur(4px); }
.cp-loading span { width: 13px; height: 13px; border-radius: 50%; border: 1px solid rgba(213,185,140,.25); border-top-color: var(--glass-gold); animation: cpSpin .9s linear infinite; }
@keyframes cpSpin { to { transform: rotate(360deg); } }

button:focus-visible { outline: 1px solid var(--glass-gold); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }

@media (max-width: 1560px) {
  .cp-rail { width: 288px; } .cp-left { left: 26px; } .cp-right { right: 26px; } .cp-title h1 { font-size: 23px; } .cp-admin { right: 26px; } .cp-bottom { left: 26px; right: 26px; }
  .cp-kpi b { font-size: 24px; } .cp-disease-total > b { font-size: 62px; } .cp-progress > b { font-size: 44px; } .cp-layer-panel { right: 26px; }
}
@media (max-width: 1250px) {
  .cp-rail { width: 262px; } .cp-left { left: 18px; } .cp-right { right: 18px; } .cp-title h1 { font-size: 19px; letter-spacing: .1em; } .cp-title-rule { width: 30px; } .cp-admin { right: 18px; }
  .cp-bottom { left: 18px; right: 18px; } .cp-legend { display: none; } .cp-kpi b { font-size: 21px; } .cp-disease-total > b { font-size: 54px; } .cp-layer-panel { right: 18px; }
}
@media (max-height: 820px) {
  .cp-head { height: 82px; } .cp-title h1 { font-size: 20px; } .cp-admin { top: 22px; padding: 8px 13px; }
  .cp-rail { top: 94px; bottom: 72px; gap: 10px; } .cp-panel { padding: 12px 14px 11px; border-radius: 15px; } .cp-panel-head { padding-bottom: 7px; margin-bottom: 8px; } .cp-panel-head h2 { font-size: 16px; } .cp-kpis { row-gap: 8px; } .cp-kpi b { font-size: 21px; } .cp-kpi em { display: none; } .cp-progress > b { font-size: 36px; } .cp-disease-total > b { font-size: 48px; } .cp-levels { gap: 7px; } .cp-level-legend { display: none; } .cp-alert { padding: 4px 0; } .cp-bottom { bottom: 12px; height: 32px; } .cp-mode button { padding: 7px 12px; } .cp-tool { width: 30px; height: 30px; } .cp-layer-panel { bottom: 50px; }
}
@media (max-width: 980px) { .cp-rail { display: none; } .cp-legend { display: none; } .cp-title-rule { display: none; } .cp-admin { right: 14px; } .cp-title h1 { font-size: 17px; } }


/* 数字孪生场景功能卡：迁移自后台三维 / Cesium / 720 页面 */
.cp-scene { position: absolute; z-index: 24; left: 50%; bottom: 66px; transform: translateX(-50%); width: min(620px, calc(100vw - 760px)); min-width: 470px; border-radius: 16px; overflow: hidden; pointer-events: auto; background: linear-gradient(155deg, rgba(18,24,20,.58), rgba(10,14,12,.48) 46%, rgba(6,9,7,.66)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.08), 0 20px 54px -22px rgba(0,0,0,.55); backdrop-filter: blur(30px) saturate(145%); -webkit-backdrop-filter: blur(30px) saturate(145%); color: rgba(244,239,228,.82); }
.cp-scene.collapsed { width: auto; min-width: 0; }
.cp-scene-head { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 10px 14px; border-bottom: 1px solid rgba(255,255,255,.08); }
.cp-scene.collapsed .cp-scene-head { border-bottom: 0; }
.cp-scene-title { display: flex; align-items: center; gap: 8px; min-width: 0; }
.cp-scene-dot { width: 6px; height: 6px; border-radius: 50%; background: #97c6b0; box-shadow: 0 0 10px rgba(151,198,176,.8); }
.cp-scene.is-cesium .cp-scene-dot { background: #8db6d8; box-shadow: 0 0 10px rgba(141,182,216,.8); }
.cp-scene.is-vr .cp-scene-dot { background: var(--glass-gold); box-shadow: 0 0 10px rgba(213,185,140,.8); }
.cp-scene-title span { color: #f4efe4; font-size: 11px; letter-spacing: .1em; white-space: nowrap; }
.cp-scene-title em { font-style: normal; color: rgba(244,239,228,.42); font-size: 8px; letter-spacing: .06em; padding-left: 8px; border-left: 1px solid rgba(255,255,255,.12); white-space: nowrap; }
.cp-scene-toggle { border: 0; background: transparent; color: rgba(244,239,228,.52); font-size: 8px; cursor: pointer; padding: 3px 0 3px 8px; }
.cp-scene-toggle:hover { color: var(--glass-gold); }
.cp-scene-toggle span { display: inline-block; margin-left: 3px; color: var(--glass-gold); }
.cp-scene-body { display: flex; align-items: center; gap: 18px; padding: 10px 14px 12px; }
.cp-scene-props { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 18px; min-width: 176px; }
.cp-scene-props div { display: flex; align-items: baseline; gap: 6px; white-space: nowrap; }
.cp-scene-props b { color: #f4efe4; font-family: var(--font-serif); font-size: 15px; font-weight: 500; }
.cp-scene-props span { color: rgba(244,239,228,.42); font-size: 7.5px; }
.cp-scene-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-left: auto; justify-content: flex-end; }
.cp-scene-actions button { display: inline-flex; align-items: center; gap: 5px; border: 0; border-radius: 999px; padding: 7px 10px; background: rgba(255,255,255,.06); box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); color: rgba(244,239,228,.65); font-size: 8px; white-space: nowrap; cursor: pointer; transition: all .2s ease; }
.cp-scene-actions button .el-icon { font-size: 11px; }
.cp-scene-actions button:hover { color: var(--glass-gold); box-shadow: inset 0 0 0 1px rgba(213,185,140,.38); }
.cp-scene-actions button.active { color: var(--glass-gold); background: rgba(213,185,140,.12); box-shadow: inset 0 0 0 1px rgba(213,185,140,.32); }

@media (max-width: 1500px) {
  .cp-scene { width: min(580px, calc(100vw - 700px)); min-width: 440px; }
  .cp-scene-body { gap: 10px; }
  .cp-scene-props { gap: 7px 12px; min-width: 150px; }
  .cp-scene-actions button { padding: 6px 8px; }
}
@media (max-width: 1200px) {
  .cp-scene { width: calc(100vw - 420px); min-width: 420px; }
  .cp-scene-props { display: none; }
}

</style>
