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

    <!-- 头部：居中标题 + 右上后台入口 -->
    <header class="cp-head">
      <div class="cp-title">
        <span class="cp-title-rule"></span>
        <h1>青岚水库数字孪生大屏</h1>
        <span class="cp-title-rule"></span>
      </div>
      <button class="cp-admin" type="button" @click="go('/inspection')">后台管理 <span>↗</span></button>
    </header>

    <!-- 头部下方：时间范围查询 -->
    <div class="cp-time" role="search" aria-label="时间范围查询">
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        value-format="YYYY-MM-DD"
        range-separator="—"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        popper-class="cp-date-popper"
        :clearable="true"
        @change="onRangeChange"
      />
      <button class="cp-time-btn" type="button" title="查询" @click="applyRange"><el-icon><Search /></el-icon></button>
    </div>

    <!-- 左侧：工程 / 巡查 / 病害分布 -->
    <aside class="cp-rail cp-left" aria-label="工程运行与巡检总览">
      <section class="cp-panel cp-operation">
        <div class="cp-card-head">
          <h2>工程运行</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: cardTabs.operation === 'hydro' }" @click="cardTabs.operation = 'hydro'">水雨情</button>
              <button type="button" :class="{ active: cardTabs.operation === 'project' }" @click="cardTabs.operation = 'project'">工情</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/monitor')">详情</button>
          </div>
        </div>
        <div v-if="cardTabs.operation === 'hydro'" class="cp-operation-grid">
          <div v-for="item in operationKpis" :key="item.label" class="cp-operation-item">
            <b>{{ item.value }}<small>{{ item.unit }}</small></b>
            <span>{{ item.label }}</span>
            <em>{{ item.note }}</em>
          </div>
        </div>
        <div v-else class="cp-operation-grid">
          <div v-for="item in projectSpecs" :key="item.label" class="cp-operation-item">
            <b>{{ item.value }}<small>{{ item.unit }}</small></b>
            <span>{{ item.label }}</span>
            <em>{{ item.note }}</em>
          </div>
        </div>
        <div class="cp-card-foot">
          <span>设备在线 {{ overview.onlineRate || 0 }}%</span><i class="cp-foot-dot"></i><span>监测正常</span>
        </div>
      </section>

      <section class="cp-panel cp-patrol">
        <div class="cp-card-head">
          <h2>巡查任务</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: cardTabs.patrol === 'tasks' }" @click="cardTabs.patrol = 'tasks'">任务</button>
              <button type="button" :class="{ active: cardTabs.patrol === 'progress' }" @click="cardTabs.patrol = 'progress'">进度</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/inspection')">详情</button>
          </div>
        </div>
        <div v-if="cardTabs.patrol === 'tasks'" class="cp-task-list">
          <button v-for="(task, index) in rangeTasks.slice(0, 3)" :key="task.id" type="button" class="cp-task-row" @click="go('/inspection')">
            <i>{{ String(index + 1).padStart(2, '0') }}</i>
            <span>{{ task.name }}</span>
            <em>{{ task.progress || 0 }}%</em>
            <b :class="'st-' + (task.status || '').toLowerCase()">{{ taskStatusText(task.status) }}</b>
          </button>
          <div v-if="!rangeTasks.length" class="cp-empty">当前范围暂无任务</div>
        </div>
        <div v-else class="cp-progress-wrap">
          <div class="cp-progress-big"><b>{{ patrolPercent }}<small>%</small></b><span>已完成 {{ doneTasks }} / {{ rangeTasks.length }} 项</span></div>
          <div class="cp-track"><i :style="{ width: patrolPercent + '%' }"></i></div>
          <div class="cp-task-stats">
            <div v-for="item in taskStatusStats" :key="item.label"><b>{{ item.value }}</b><span>{{ item.label }}</span></div>
          </div>
        </div>
        <div class="cp-card-foot"><span>计划 {{ rangeTasks.length }} 项</span><i class="cp-foot-dot"></i><span>完成 {{ doneTasks }} 项</span></div>
      </section>

      <section class="cp-panel cp-parts">
        <div class="cp-card-head">
          <h2>病害分布</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: cardTabs.parts === 'part' }" @click="cardTabs.parts = 'part'">部位</button>
              <button type="button" :class="{ active: cardTabs.parts === 'level' }" @click="cardTabs.parts = 'level'">等级</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/defects')">详情</button>
          </div>
        </div>
        <div v-if="cardTabs.parts === 'part'" class="cp-part-list">
          <div v-for="(item, index) in partRank" :key="item.name" class="cp-part">
            <i>{{ String(index + 1).padStart(2, '0') }}</i><span>{{ item.name }}</span>
            <div class="cp-part-bar"><b :style="{ width: item.pct + '%' }"></b></div><em>{{ item.value }}</em>
          </div>
          <div v-if="!partRank.length" class="cp-empty">当前范围暂无病害</div>
        </div>
        <div v-else class="cp-levels">
          <div v-for="lv in levelStats" :key="lv.level" class="cp-level">
            <i>{{ lv.level }}</i><div class="cp-level-track"><b :class="'lv' + lv.level" :style="{ width: lv.pct + '%' }"></b></div><em>{{ String(lv.value).padStart(2, '0') }}</em>
          </div>
          <div class="cp-level-legend"><span>Ⅰ 轻微</span><span>Ⅱ 一般</span><span>Ⅲ 较重</span><span>Ⅳ 严重</span></div>
        </div>
        <div class="cp-card-foot"><span>共 {{ levelTotal }} 处</span><i class="cp-foot-dot"></i><span>{{ partRank.length }} 个部位</span></div>
      </section>
    </aside>

    <!-- 右侧：病害统计 / 风险 / 告警 -->
    <aside class="cp-rail cp-right" aria-label="病害风险与监测告警">
      <section class="cp-panel cp-disease">
        <div class="cp-card-head">
          <h2>病害统计</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: cardTabs.disease === 'status' }" @click="cardTabs.disease = 'status'">状态</button>
              <button type="button" :class="{ active: cardTabs.disease === 'category' }" @click="cardTabs.disease = 'category'">类别</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/defects')">详情</button>
          </div>
        </div>
        <template v-if="cardTabs.disease === 'status'">
          <div class="cp-disease-total"><b>{{ String(stats.defectTotal || 0).padStart(2, '0') }}</b><span>处<br><small>累计病害</small></span></div>
          <div class="cp-disease-metrics">
            <div v-for="item in defectStatusStats" :key="item.label"><b>{{ item.value }}</b><span>{{ item.label }}</span></div>
          </div>
        </template>
        <div v-else class="cp-category-list">
          <div v-for="item in categoryStats" :key="item.name" class="cp-category-row">
            <span>{{ item.name }}</span><div class="cp-category-bar"><b :style="{ width: item.pct + '%' }"></b></div><em>{{ item.value }}</em>
          </div>
          <div v-if="!categoryStats.length" class="cp-empty">当前范围暂无病害</div>
        </div>
        <div class="cp-card-foot"><span>闭环率 {{ stats.closedRate || 0 }}%</span><i class="cp-foot-dot"></i><span>待复核 {{ stats.pendingReview || 0 }} 处</span></div>
      </section>

      <section class="cp-panel cp-risk">
        <div class="cp-card-head">
          <h2>风险分级</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: cardTabs.risk === 'level' }" @click="cardTabs.risk = 'level'">等级</button>
              <button type="button" :class="{ active: cardTabs.risk === 'part' }" @click="cardTabs.risk = 'part'">部位</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/defects')">详情</button>
          </div>
        </div>
        <template v-if="cardTabs.risk === 'level'">
          <div class="cp-levels">
            <div v-for="lv in levelStats" :key="lv.level" class="cp-level">
              <i>{{ lv.level }}</i><div class="cp-level-track"><b :class="'lv' + lv.level" :style="{ width: lv.pct + '%' }"></b></div><em>{{ String(lv.value).padStart(2, '0') }}</em>
            </div>
            <div class="cp-level-legend"><span>Ⅰ 轻微</span><span>Ⅱ 一般</span><span>Ⅲ 较重</span><span>Ⅳ 严重</span></div>
          </div>
        </template>
        <div v-else class="cp-risk-list">
          <div v-for="(item, index) in riskParts" :key="item.name" class="cp-risk-row">
            <i>{{ String(index + 1).padStart(2, '0') }}</i><span>{{ item.name }}</span><div class="cp-risk-bar"><b :style="{ width: item.pct + '%' }"></b></div><em>{{ item.score }}</em>
          </div>
          <div v-if="!riskParts.length" class="cp-empty">当前范围暂无风险数据</div>
        </div>
        <div class="cp-card-foot"><span>最高风险 {{ highestRiskLevel }}</span><i class="cp-foot-dot"></i><span>风险点 {{ levelTotal }} 处</span></div>
      </section>

      <section class="cp-panel cp-alerts">
        <div class="cp-card-head">
          <h2>监测告警</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: cardTabs.alarm === 'list' }" @click="cardTabs.alarm = 'list'">告警</button>
              <button type="button" :class="{ active: cardTabs.alarm === 'status' }" @click="cardTabs.alarm = 'status'">状态</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/monitor')">详情</button>
          </div>
        </div>
        <div v-if="cardTabs.alarm === 'list'" class="cp-alert-list">
          <button v-for="alarm in rangeAlarms.slice(0, 3)" :key="alarm.id" type="button" class="cp-alert" @click="go('/monitor')">
            <i :class="alarm.level">{{ levelText(alarm.level) }}</i>
            <span><b>{{ alarm.title }}</b><small>{{ alarm.time }}</small></span>
            <em :class="{ unread: alarm.status !== 'ACKED' }"></em>
          </button>
          <div v-if="!rangeAlarms.length" class="cp-empty">当前范围暂无告警</div>
        </div>
        <div v-else class="cp-alarm-stats">
          <div class="cp-alarm-summary"><b>{{ alarmStatusStats.active }}</b><span>未处理</span><b>{{ alarmStatusStats.acked }}</b><span>已确认</span></div>
          <div class="cp-alarm-bars">
            <div v-for="item in alarmLevelStats" :key="item.label"><span>{{ item.label }}</span><div class="cp-alarm-bar"><b :style="{ width: item.pct + '%' }"></b></div><em>{{ item.value }}</em></div>
          </div>
        </div>
        <div class="cp-card-foot"><span>未处理 {{ alarmStatusStats.active }}</span><i class="cp-foot-dot"></i><span>已确认 {{ alarmStatusStats.acked }}</span></div>
      </section>
    </aside>

    <!-- 底部：图例贴左卡片右侧，模式居中，控件贴右卡片左侧 -->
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

    <div class="cp-controls" role="toolbar" aria-label="场景与地图控制">
      <button v-for="action in sceneActions" :key="action.key" type="button" class="cp-control" :class="{ active: action.active }" :data-tip="action.label" @click="runSceneAction(action.key)">
        <el-icon><component :is="action.icon" /></el-icon>
      </button>
      <span class="cp-controls-sep"></span>
      <button type="button" class="cp-control" data-tip="复位场景" @click="resetMap"><el-icon><Refresh /></el-icon></button>
      <button type="button" class="cp-control" data-tip="全屏" @click="toggleFullscreen"><el-icon><FullScreen /></el-icon></button>
    </div>

    <div v-if="layerPanel && activeStage === 'twin'" class="cp-layer-panel">
      <div class="cp-layer-title">图层控制</div>
      <button v-for="opt in layerOptions" :key="opt.key" type="button" class="cp-layer-row" @click="toggleLayer(opt.key)">
        <i :class="{ on: layers[opt.key] }"><b></b></i><span>{{ opt.label }}</span>
      </button>
    </div>

    <!-- 三维标记悬浮信息 -->
    <div v-if="hoverMarker" class="cp-marker-tip" :style="markerTipStyle">
      <div class="cp-marker-tip-head"><b>{{ hoverMarker.code || '病害点位' }}</b><i :class="'lv-' + (hoverMarker.level || '')">{{ hoverMarker.level || '—' }}</i></div>
      <div class="cp-marker-tip-row"><span>{{ hoverMarker.categoryName || hoverMarker.category || '病害' }}</span><em>{{ hoverMarker.part || '—' }} {{ hoverMarker.station || '' }}</em></div>
      <div class="cp-marker-tip-foot"><span>{{ hoverMarker.status || '待复核' }}</span><span v-if="hoverMarker.confidence">置信度 {{ formatConfidence(hoverMarker.confidence) }}</span></div>
    </div>

    <!-- 标记点详情弹窗 -->
    <transition name="cp-modal">
      <div v-if="defectModalVisible" class="cp-modal-mask" @click.self="closeDefectModal">
        <div class="cp-defect-modal">
          <div class="cp-defect-head">
            <div><span class="cp-defect-kicker">病害档案</span><b>{{ detailData ? detailData.code : loadingDetail ? '正在读取…' : '病害详情' }}</b></div>
            <button type="button" @click="closeDefectModal">×</button>
          </div>
          <div v-if="loadingDetail" class="cp-defect-loading"><span></span>正在加载病害详情</div>
          <div v-else-if="detailData" class="cp-defect-body">
            <div class="cp-defect-media">
              <img v-if="detailData.imageUrl" :src="detailData.imageUrl" alt="" @error="$event.target.style.display='none'" />
              <div v-else class="cp-defect-noimg">暂无现场影像</div>
              <span class="cp-defect-level">{{ formatLevel(detailData.level) }}</span>
            </div>
            <div class="cp-defect-info">
              <div class="cp-defect-title"><b>{{ formatCategory(detailData.category) }}</b><span>{{ detailData.part || '—' }} · {{ detailData.station || '—' }}</span></div>
              <div class="cp-defect-grid">
                <div><span>状态</span><b>{{ formatDefectStatus(detailData.status) }}</b></div>
                <div><span>置信度</span><b>{{ formatConfidence(detailData.confidence) }}</b></div>
                <div><span>发现时间</span><b>{{ detailData.foundTime || '—' }}</b></div>
                <div><span>量化尺寸</span><b>{{ formatSize(detailData.size) }}</b></div>
              </div>
              <div class="cp-defect-advice"><span>AI 处置建议</span><p>{{ detailData.aiAdvice || '暂无处置建议' }}</p></div>
            </div>
          </div>
          <div v-else class="cp-defect-loading">当前点位暂无详细档案</div>
        </div>
      </div>
    </transition>

    <div v-if="!stageLoaded" class="cp-loading"><span></span>正在载入 {{ activeStageMeta.label }}</div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { FullScreen, Grid, Location, Picture, Position, Refresh, Search, Sunny, SwitchButton, VideoPlay, View } from '@element-plus/icons-vue'
import { fetchDashboardOverview, fetchTasks, fetchDefects, fetchAlarms, fetchDefectDetail } from '@/api'
import { formatCategory, formatConfidence, formatDefectStatus, formatLevel, formatSize } from '@/utils/dict'

const router = useRouter()
const frameRef = ref(null)
const mapKey = ref(0)
const stageLoaded = ref(false)
const isFullscreen = ref(false)
const layerPanel = ref(false)
const layers = reactive({ defect: true, landmark: true, monitor: true, water: true })
const scanning = ref(false)
const thermal = ref(false)
const cesiumDefects = ref(true)
const cesiumWater = ref(true)
const autoRotate = ref(true)
const stereo = ref(false)
const vrScene = ref('坝顶')
const dateRange = ref([])
const cardTabs = reactive({ operation: 'hydro', patrol: 'tasks', parts: 'part', disease: 'status', risk: 'level', alarm: 'list' })
const hoverMarker = ref(null)
const hoverMarkerPos = reactive({ x: 0, y: 0 })
const markerTipStyle = computed(() => ({
  left: Math.min(Math.max(14, hoverMarkerPos.x + 16), window.innerWidth - 320) + 'px',
  top: Math.min(Math.max(14, hoverMarkerPos.y + 16), window.innerHeight - 130) + 'px'
}))
const defectModalVisible = ref(false)
const loadingDetail = ref(false)
const detailData = ref(null)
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

function dayOf(value) { return String(value || '').slice(0, 10) }
function inRange(value) {
  if (!dateRange.value || dateRange.value.length !== 2) return true
  const day = dayOf(value)
  return day >= dateRange.value[0] && day <= dateRange.value[1]
}
const rangeTasks = computed(() => tasks.value.filter((task) => inRange(task.planDate || task.createTime)))
const rangeDefects = computed(() => defects.value.filter((defect) => inRange(defect.foundTime)))
const rangeAlarms = computed(() => alarms.value.filter((alarm) => inRange(alarm.time)))
const operationKpis = computed(() => [
  { label: '库水位', value: water.value.level ?? '—', unit: 'm', note: '汛限 ' + (project.value.normalLevel ?? 132.6) + ' m' },
  { label: '今日降雨', value: water.value.rainfall ?? '—', unit: 'mm', note: '近 24 小时' },
  { label: '入库流量', value: water.value.inflow ?? '—', unit: 'm³/s', note: '实时监测' },
  { label: '出库流量', value: water.value.outflow ?? '—', unit: 'm³/s', note: '实时下泄' }
])
const projectSpecs = computed(() => [
  { label: '工程类型', value: project.value.type || '均质土坝', unit: '', note: project.value.name || '青岚水库' },
  { label: '最大坝高', value: project.value.damHeight ?? 46.8, unit: 'm', note: '坝体高度' },
  { label: '坝轴线长', value: project.value.damLength ?? 520, unit: 'm', note: '主坝长度' },
  { label: '正常蓄水位', value: project.value.normalLevel ?? 132.6, unit: 'm', note: '设计水位' }
])
const taskStatusStats = computed(() => [
  { label: '已完成', value: rangeTasks.value.filter((t) => t.status === 'DONE').length },
  { label: '待复核', value: rangeTasks.value.filter((t) => t.status === 'REVIEWING').length },
  { label: '待执行', value: rangeTasks.value.filter((t) => t.status === 'PENDING').length }
])
const defectStatusStats = computed(() => [
  { label: '待复核', value: rangeDefects.value.filter((d) => d.status === 'PENDING_REVIEW').length },
  { label: '待派单', value: rangeDefects.value.filter((d) => d.status === 'TODO').length },
  { label: '处理中', value: rangeDefects.value.filter((d) => d.status === 'PROCESSING').length },
  { label: '已闭环', value: rangeDefects.value.filter((d) => d.status === 'CLOSED').length }
])
const categoryStats = computed(() => {
  const map = {}
  rangeDefects.value.forEach((d) => { const key = d.categoryName || d.category || '其他'; map[key] = (map[key] || 0) + 1 })
  const list = Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5)
  const max = Math.max(1, ...list.map((i) => i.value))
  return list.map((i) => ({ ...i, pct: Math.round((i.value / max) * 100) }))
})
const riskParts = computed(() => {
  const map = {}
  const weight = { 'Ⅰ': 1, 'Ⅱ': 2, 'Ⅲ': 3, 'Ⅳ': 4 }
  rangeDefects.value.forEach((d) => { const key = d.part || '其他'; map[key] = (map[key] || 0) + (weight[d.level] || 1) })
  const list = Object.entries(map).map(([name, score]) => ({ name, score })).sort((a, b) => b.score - a.score).slice(0, 5)
  const max = Math.max(1, ...list.map((i) => i.score))
  return list.map((i) => ({ ...i, pct: Math.round((i.score / max) * 100) }))
})
const alarmStatusStats = computed(() => ({
  active: rangeAlarms.value.filter((a) => a.status !== 'ACKED').length,
  acked: rangeAlarms.value.filter((a) => a.status === 'ACKED').length
}))
const alarmLevelStats = computed(() => {
  const levels = [{ key: 'RED', label: '红' }, { key: 'ORANGE', label: '橙' }, { key: 'YELLOW', label: '黄' }, { key: 'BLUE', label: '蓝' }]
  return levels.map((item) => {
    const value = rangeAlarms.value.filter((a) => a.level === item.key).length
    return { label: item.label, value, pct: Math.round((value / Math.max(1, rangeAlarms.value.length)) * 100) }
  })
})
const doneTasks = computed(() => rangeTasks.value.filter((t) => t.status === 'DONE').length)
const patrolPercent = computed(() => {
  if (!rangeTasks.value.length) return 0
  return Math.round(rangeTasks.value.reduce((sum, t) => sum + (t.progress || 0), 0) / rangeTasks.value.length)
})
const partRank = computed(() => {
  const map = {}
  rangeDefects.value.forEach((d) => { const key = d.part || '其他'; map[key] = (map[key] || 0) + 1 })
  const list = Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5)
  const max = Math.max(1, ...list.map((i) => i.value))
  return list.map((i) => ({ ...i, pct: Math.round((i.value / max) * 100) }))
})
const levelTotal = computed(() => rangeDefects.value.length)
const highestRiskLevel = computed(() => {
  const found = [...levelStats.value].reverse().find((item) => item.value > 0)
  return found ? found.level + ' 级' : '—'
})
const levelStats = computed(() => ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'].map((level) => {
  const value = rangeDefects.value.filter((d) => d.level === level).length
  return { level, value, pct: Math.round((value / Math.max(1, rangeDefects.value.length)) * 100) }
}))

const sceneActions = computed(() => {
  if (activeStage.value === 'twin') {
    return [
      { key: 'twin-scan', label: scanning.value ? '停止扫描' : '扫描巡检', icon: VideoPlay, active: scanning.value },
      { key: 'twin-thermal', label: thermal.value ? '退出热红外' : '热红外', icon: Sunny, active: thermal.value },
      { key: 'twin-layer', label: '图层控制', icon: Grid, active: layerPanel.value }
    ]
  }
  if (activeStage.value === 'cesium') {
    return [
      { key: 'cesium-globe', label: '全球视角', icon: Position, active: false },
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
function taskStatusText(status) {
  return ({ DONE: '已完成', REVIEWING: '待复核', PENDING: '待执行', RUNNING: '进行中' })[status] || status || '—'
}
function onRangeChange() { /* 点击查询后统一刷新 */ }
function applyRange() { load() }

function onFrameMessage(event) {
  if (frameRef.value && event.source !== frameRef.value.contentWindow) return
  const data = event.data || {}
  if (data.type === 'scene-marker-hover') {
    if (!data.marker) {
      hoverMarker.value = null
      return
    }
    hoverMarker.value = data.marker
    hoverMarkerPos.x = Number(data.x || 0)
    hoverMarkerPos.y = Number(data.y || 0)
    return
  }
  if (data.type === 'scene-marker-click') {
    hoverMarker.value = null
    openDefectModal(data.id, data.marker)
  }
}

function openDefectModal(id, marker) {
  if (!id) return
  defectModalVisible.value = true
  loadingDetail.value = true
  detailData.value = marker && marker.id ? marker : null
  fetchDefectDetail(id)
    .then((data) => { detailData.value = data || marker || null })
    .catch(() => { detailData.value = marker && marker.id ? marker : null })
    .finally(() => { loadingDetail.value = false })
}

function closeDefectModal() {
  defectModalVisible.value = false
  detailData.value = null
  loadingDetail.value = false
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
  hoverMarker.value = null
  closeDefectModal()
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
  const rangeParams = dateRange.value && dateRange.value.length === 2 ? { startDate: dateRange.value[0], endDate: dateRange.value[1] } : {}
  try { const data = await fetchDashboardOverview(rangeParams); if (data) overview.value = data } catch (e) { /* keep seed */ }
  try { const data = await fetchTasks(); tasks.value = Array.isArray(data) ? data : [] } catch (e) { tasks.value = [] }
  try { const data = await fetchDefects({ page: 1, size: 100 }); defects.value = (data && data.list) || [] } catch (e) { defects.value = [] }
  try { const data = await fetchAlarms(); alarms.value = Array.isArray(data) ? data : (data && data.list) || [] } catch (e) { alarms.value = overview.value.alarms || [] }
  if (!alarms.value.length) alarms.value = overview.value.alarms || []
}

let timer = null
onMounted(async () => {
  await load()
  document.addEventListener('fullscreenchange', onFullscreenChange)
  window.addEventListener('message', onFrameMessage)
  timer = setInterval(load, 30000)
})
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  window.removeEventListener('message', onFrameMessage)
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



/* ================= 大屏布局 V5：四边贴边 / 三卡占满 / 时间查询 / 场景控制 ================= */
.cp-head { height: 60px; padding: 0 20px; background: linear-gradient(180deg, rgba(5,8,6,.32), rgba(5,8,6,.08) 80%, transparent); }
.cp-title { gap: 14px; }
.cp-title-rule { width: 44px; }
.cp-title h1 { font-size: 24px; letter-spacing: .14em; }
.cp-title-rule { width: 40px; }
.cp-admin { top: 12px; right: 20px; }
.cp-time { position: absolute; z-index: 23; top: 58px; left: 50%; transform: translateX(-50%); height: 28px; display: flex; align-items: center; gap: 5px; padding: 2px 3px 2px 10px; border-radius: 999px; background: linear-gradient(155deg, rgba(18,24,20,.58), rgba(6,9,7,.66)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.09), 0 12px 28px rgba(0,0,0,.24); backdrop-filter: blur(24px) saturate(145%); color: rgba(244,239,228,.75); pointer-events: auto; }
.cp-time :deep(.el-date-editor) { width: 242px; height: 22px; background: transparent !important; box-shadow: none !important; }
.cp-time :deep(.el-range-input) { color: rgba(244,239,228,.82); font-size: 8px; background: transparent; }
.cp-time :deep(.el-range-separator) { color: rgba(244,239,228,.35); font-size: 8px; padding: 0 3px; }
.cp-time :deep(.el-input__wrapper) { background: transparent !important; box-shadow: none !important; padding: 0 !important; }
.cp-time :deep(.el-range__icon), .cp-time :deep(.el-input__icon) { color: rgba(244,239,228,.4); font-size: 11px; }
.cp-time :deep(.el-range__close-icon) { color: rgba(244,239,228,.4); }
.cp-time-btn { width: 26px; height: 26px; border: 0; border-radius: 50%; padding: 0; display: grid; place-items: center; background: rgba(213,185,140,.09); box-shadow: inset 0 0 0 1px rgba(213,185,140,.24); color: #e6cda4; font-size: 13px; cursor: pointer; white-space: nowrap; transition: all .2s; }
.cp-time-btn:hover { background: rgba(213,185,140,.2); color: #f8e7c8; box-shadow: inset 0 0 0 1px rgba(213,185,140,.48), 0 0 14px rgba(213,185,140,.16); }
.cp-time-btn .el-icon { font-size: 13px; }

.cp-rail { top: 68px; bottom: 4px; width: 356px; gap: 6px; }
.cp-left { left: 20px; }
.cp-right { right: 20px; }
.cp-panel { padding: 13px 16px 10px; border-radius: 16px; }
.cp-card-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; height: 38px; margin-bottom: 6px; box-shadow: 0 1px 0 rgba(255,255,255,.08); }
.cp-card-head h2 { margin: 0; flex: none; font-family: var(--font-serif); font-size: 20px; font-weight: 500; letter-spacing: .1em; color: #f4efe4; white-space: nowrap; }
.cp-card-actions { display: flex; align-items: center; gap: 7px; min-width: 0; margin-left: auto; }
.cp-card-tabs { display: inline-flex; align-items: center; gap: 3px; padding: 3px; border-radius: 999px; background: rgba(255,255,255,.045); }
.cp-card-tabs button { border: 0; border-radius: 999px; padding: 3px 6px; background: transparent; color: rgba(244,239,228,.48); font-size: 7px; line-height: 1; white-space: nowrap; cursor: pointer; transition: all .15s; }
.cp-card-tabs button:hover { color: rgba(244,239,228,.8); }
.cp-card-tabs button.active { background: rgba(213,185,140,.16); color: var(--glass-gold); }
.cp-card-detail { flex: none; border: 0; border-radius: 999px; padding: 5px 11px; background: rgba(255,255,255,.07); box-shadow: inset 0 0 0 1px rgba(255,255,255,.15); color: rgba(244,239,228,.9); font-size: 12px; cursor: pointer; white-space: nowrap; }
.cp-card-detail:hover { color: var(--glass-gold); background: rgba(213,185,140,.12); }
.cp-operation-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; align-content: center; gap: 8px 12px; }
.cp-operation-item { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.cp-operation-item b { font-family: var(--font-num); font-size: 24px; line-height: 1; font-weight: 400; color: #f4efe4; white-space: nowrap; }
.cp-operation-item b small { margin-left: 2px; font-family: var(--font-sans); font-size: 8px; color: rgba(244,239,228,.45); }
.cp-operation-item span { color: rgba(244,239,228,.78); font-size: 10px; }
.cp-operation-item em { color: rgba(244,239,228,.45); font-size: 8px; font-style: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cp-card-foot { flex: none; margin-top: auto; display: flex; align-items: center; gap: 7px; padding-top: 7px; border-top: 1px solid rgba(255,255,255,.07); color: rgba(244,239,228,.62); font-size: 9px; }
.cp-foot-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--glass-jade); box-shadow: 0 0 6px rgba(151,198,176,.8); }
.cp-task-list { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 3px 0; }
.cp-task-row { flex: 1; display: flex; align-items: center; gap: 7px; width: 100%; border: 0; border-bottom: 1px solid rgba(255,255,255,.06); background: transparent; padding: 7px 0; color: inherit; text-align: left; cursor: pointer; }
.cp-task-row:last-child { border-bottom: 0; }
.cp-task-row:hover span { color: var(--glass-gold); }
.cp-task-row i { width: 18px; flex: none; color: rgba(244,239,228,.42); font-family: var(--font-num); font-size: 11px; font-style: normal; }
.cp-task-row span { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgba(244,239,228,.88); font-size: 11.5px; }
.cp-task-row em { flex: none; color: rgba(244,239,228,.58); font-family: var(--font-num); font-size: 10.5px; font-style: normal; }
.cp-task-row b { flex: none; width: 34px; text-align: right; color: rgba(244,239,228,.55); font-size: 9px; font-weight: 400; }
.cp-task-row b.st-reviewing { color: var(--glass-gold); }
.cp-task-row b.st-done { color: var(--glass-jade); }
.cp-progress-wrap { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
.cp-progress-big { display: flex; align-items: baseline; gap: 8px; }
.cp-progress-big b { font-family: var(--font-num); font-size: 42px; line-height: .85; font-weight: 400; color: #f4efe4; }
.cp-progress-big b small { font-family: var(--font-sans); font-size: 10px; color: rgba(244,239,228,.4); }
.cp-progress-big span { color: rgba(244,239,228,.4); font-size: 7px; }
.cp-track { height: 1px; background: rgba(255,255,255,.12); }
.cp-track i { display: block; height: 1px; background: var(--glass-gold); opacity: .85; }
.cp-task-stats { display: flex; gap: 16px; }
.cp-task-stats div { display: flex; flex-direction: column; gap: 2px; }
.cp-task-stats b { font-family: var(--font-num); font-size: 17px; line-height: 1; font-weight: 400; color: #f4efe4; }
.cp-task-stats span { color: rgba(244,239,228,.52); font-size: 8px; }
.cp-part-list { flex: 1; min-height: 0; gap: 7px; justify-content: space-evenly; }
.cp-part { gap: 8px; font-size: 10.5px; }
.cp-part span { width: 66px; }
.cp-category-list, .cp-risk-list, .cp-alarm-bars { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly; gap: 8px; }
.cp-category-row, .cp-risk-row, .cp-alarm-bars > div { display: flex; align-items: center; gap: 8px; font-size: 10.5px; }
.cp-category-row span, .cp-risk-row span, .cp-alarm-bars span { width: 54px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgba(244,239,228,.72); }
.cp-category-bar, .cp-risk-bar, .cp-alarm-bar { flex: 1; height: 1px; background: rgba(255,255,255,.12); }
.cp-category-bar b, .cp-risk-bar b, .cp-alarm-bar b { display: block; height: 1px; background: var(--glass-gold); opacity: .82; }
.cp-category-row em, .cp-risk-row em, .cp-alarm-bars em { width: 18px; text-align: right; color: rgba(244,239,228,.75); font-family: var(--font-num); font-size: 10px; font-style: normal; }
.cp-risk-row i { width: 17px; color: rgba(244,239,228,.3); font-family: var(--font-num); font-size: 9px; font-style: normal; }
.cp-disease-total > b { font-size: 58px; }
.cp-disease-metrics { grid-template-columns: repeat(4, 1fr); margin-top: 10px; padding-top: 8px; }
.cp-disease-metrics b { font-size: 20px; }
.cp-levels { flex: 1; min-height: 0; gap: 9px; justify-content: space-evenly; }
.cp-alert-list { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly; }
.cp-alert { padding: 6px 0; }
.cp-alarm-stats { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
.cp-alarm-summary { display: flex; align-items: baseline; gap: 6px; }
.cp-alarm-summary b { font-family: var(--font-num); font-size: 26px; line-height: 1; font-weight: 400; color: #f4efe4; }
.cp-alarm-summary span { color: rgba(244,239,228,.4); font-size: 7px; margin-right: 8px; }

.cp-legend { position: absolute; z-index: 24; left: calc(20px + 356px + 10px); bottom: 10px; }
.cp-mode { position: absolute; z-index: 25; left: 50%; top: auto; bottom: 10px; transform: translateX(-50%); }
.cp-controls { position: absolute; z-index: 25; right: calc(20px + 356px + 10px); bottom: 10px; display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 5px; border-radius: 12px; background: rgba(18,23,19,.5); box-shadow: inset 0 0 0 1px rgba(255,255,255,.09), 0 14px 36px rgba(0,0,0,.28); backdrop-filter: blur(22px) saturate(150%); pointer-events: auto; }
.cp-control { position: relative; width: 34px; height: 34px; display: grid; place-items: center; border: 0; border-radius: 50%; background: transparent; color: rgba(244,239,228,.55); cursor: pointer; transition: all .2s; }
.cp-control .el-icon { font-size: 13px; }
.cp-control:hover { color: var(--glass-gold); background: rgba(255,255,255,.07); }
.cp-control.active { color: var(--glass-gold); background: rgba(213,185,140,.14); }
.cp-controls-sep { width: 16px; height: 1px; background: rgba(255,255,255,.12); margin: 2px 0; }
.cp-control::after { content: attr(data-tip); position: absolute; right: calc(100% + 10px); top: 50%; transform: translateY(-50%) translateX(5px); opacity: 0; pointer-events: none; white-space: nowrap; padding: 8px 14px; border-radius: 6px; background: linear-gradient(145deg, rgba(24,31,26,.96), rgba(9,13,10,.96)); box-shadow: inset 0 0 0 1px rgba(213,185,140,.25), 0 12px 30px rgba(0,0,0,.42); color: #f4efe4; font-size: 13px; font-weight: 600; letter-spacing: .06em; transition: opacity .08s ease, transform .08s ease; }
.cp-control:hover::after, .cp-control:focus-visible::after { opacity: 1; transform: translateY(-50%) translateX(0); }
.cp-layer-panel { right: calc(20px + 356px + 10px); bottom: 60px; }

/* 时间范围选择弹层 */
:global(.cp-date-popper .el-popper__arrow) { display: none !important; }
:global(.cp-date-popper .el-date-range-picker),
:global(.cp-date-popper .el-picker-panel),
:global(.cp-date-popper .el-picker-panel__body-wrapper),
:global(.cp-date-popper .el-picker-panel__content),
:global(.cp-date-popper .el-date-range-picker__content),
:global(.cp-date-popper .el-date-range-picker__header),
:global(.cp-date-popper .el-date-range-picker__header div) { background: transparent !important; color: rgba(244,239,228,.78) !important; }
:global(.cp-date-popper .el-date-table th) { border-bottom-color: rgba(255,255,255,.1) !important; }
:global(.cp-date-popper .el-date-range-picker__content.is-left) { border-right-color: rgba(255,255,255,.08) !important; }
:global(.cp-date-popper .el-picker-panel__footer) { background: #101713 !important; border-top-color: rgba(255,255,255,.08) !important; }
:global(.cp-date-popper .el-button) { background: #1d1e1f !important; border-color: #4c4d4f !important; color: #e5eaf3 !important; }
:global(.cp-date-popper .el-button--text) { background: transparent !important; border-color: transparent !important; }

:global(.cp-date-popper) { background: #101713 !important; border: 1px solid rgba(213,185,140,.22) !important; box-shadow: 0 18px 46px rgba(0,0,0,.45) !important; }
:global(.cp-date-popper .el-picker-panel__body), :global(.cp-date-popper .el-picker-panel__content), :global(.cp-date-popper .el-date-range-picker__content) { background: transparent !important; color: #f4efe4 !important; }
:global(.cp-date-popper .el-date-range-picker__content.is-left) { border-right: 1px solid rgba(255,255,255,.08); }
:global(.cp-date-popper .el-date-table th), :global(.cp-date-popper .el-date-table td) { color: rgba(244,239,228,.65) !important; }
:global(.cp-date-popper .el-date-table td.disabled .el-date-table-cell) { background: transparent !important; color: rgba(244,239,228,.2) !important; }
:global(.cp-date-popper .el-date-table td.today .el-date-table-cell__text) { color: var(--glass-gold) !important; }
:global(.cp-date-popper .el-date-table td.in-range .el-date-table-cell) { background: rgba(213,185,140,.1) !important; }
:global(.cp-date-popper .el-date-table td.start-date .el-date-table-cell__text), :global(.cp-date-popper .el-date-table td.end-date .el-date-table-cell__text) { background: var(--glass-gold) !important; color: #121713 !important; }
:global(.cp-date-popper .el-date-table td:hover .el-date-table-cell__text) { color: var(--glass-gold) !important; }
:global(.cp-date-popper .el-picker-panel__icon-btn), :global(.cp-date-popper .el-date-range-picker__header) { color: rgba(244,239,228,.72) !important; }
:global(.cp-date-popper .el-picker-panel__footer) { background: #101713 !important; border-top-color: rgba(255,255,255,.08) !important; }

@media (max-width: 1366px) {
  .cp-rail { width: 336px; }
  .cp-left { left: 14px; }
  .cp-right { right: 14px; }
  .cp-legend { left: calc(14px + 336px + 10px); bottom: 10px; }
  .cp-controls { right: calc(14px + 336px + 10px); bottom: 10px; }
  .cp-mode { bottom: 10px; }
  .cp-layer-panel { right: calc(14px + 336px + 10px); bottom: 58px; }
  .cp-operation-item b { font-size: 18px; }
  .cp-card-head h2 { font-size: 14px; }
  .cp-card-tabs button, .cp-card-detail { font-size: 6px; }
}



/* ================= 三维标记悬浮与详情弹窗 ================= */
.cp-marker-tip { position: fixed; z-index: 90; width: 256px; padding: 10px 12px 9px; border-radius: 10px; pointer-events: none; background: linear-gradient(150deg, rgba(16,24,19,.96), rgba(7,11,8,.97)); box-shadow: inset 0 0 0 1px rgba(213,185,140,.26), 0 14px 34px rgba(0,0,0,.46); backdrop-filter: blur(18px) saturate(145%); color: rgba(244,239,228,.82); }
.cp-marker-tip-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 7px; border-bottom: 1px solid rgba(255,255,255,.08); }
.cp-marker-tip-head b { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: #f4efe4; font-family: var(--font-num); font-size: 11px; font-weight: 500; letter-spacing: .03em; }
.cp-marker-tip-head i { flex: none; width: 20px; height: 20px; display: grid; place-items: center; border-radius: 50%; border: 1px solid rgba(213,185,140,.45); color: var(--glass-gold); font-family: var(--font-serif); font-size: 9px; font-style: normal; }
.cp-marker-tip-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 0 5px; }
.cp-marker-tip-row span { color: rgba(244,239,228,.75); font-size: 9px; }
.cp-marker-tip-row em { color: rgba(244,239,228,.45); font-size: 8px; font-style: normal; }
.cp-marker-tip-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: rgba(244,239,228,.42); font-size: 8px; }
.cp-marker-tip-foot span:last-child { color: var(--glass-gold); }
.cp-modal-mask { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 36px; background: rgba(2,7,5,.62); backdrop-filter: blur(5px); }
.cp-defect-modal { width: min(780px, calc(100vw - 72px)); max-height: calc(100vh - 80px); overflow: auto; border-radius: 18px; background: linear-gradient(150deg, rgba(20,29,23,.96), rgba(7,11,8,.98)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.1), 0 30px 90px rgba(0,0,0,.55); backdrop-filter: blur(30px) saturate(145%); color: rgba(244,239,228,.84); }
.cp-defect-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 18px 20px 14px; border-bottom: 1px solid rgba(255,255,255,.09); }
.cp-defect-head > div { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.cp-defect-kicker { color: var(--glass-gold); font-size: 8px; letter-spacing: .16em; }
.cp-defect-head b { color: #f4efe4; font-family: var(--font-num); font-size: 20px; font-weight: 500; letter-spacing: .04em; }
.cp-defect-head button { width: 28px; height: 28px; border: 0; border-radius: 50%; background: rgba(255,255,255,.06); color: rgba(244,239,228,.7); font-size: 18px; line-height: 1; cursor: pointer; }
.cp-defect-head button:hover { color: var(--glass-gold); background: rgba(213,185,140,.13); }
.cp-defect-body { display: grid; grid-template-columns: 320px 1fr; gap: 20px; padding: 20px; }
.cp-defect-media { position: relative; height: 250px; overflow: hidden; border-radius: 10px; background: #0c110e; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.cp-defect-media img { width: 100%; height: 100%; display: block; object-fit: cover; }
.cp-defect-noimg { height: 100%; display: grid; place-items: center; color: rgba(244,239,228,.35); font-size: 10px; }
.cp-defect-level { position: absolute; left: 10px; top: 10px; min-width: 34px; height: 24px; display: grid; place-items: center; padding: 0 8px; border-radius: 999px; background: rgba(7,11,8,.72); box-shadow: inset 0 0 0 1px rgba(213,185,140,.4); color: var(--glass-gold); font-family: var(--font-serif); font-size: 11px; }
.cp-defect-info { display: flex; flex-direction: column; gap: 13px; min-width: 0; }
.cp-defect-title { display: flex; flex-direction: column; gap: 4px; }
.cp-defect-title b { color: #f4efe4; font-family: var(--font-serif); font-size: 20px; font-weight: 500; letter-spacing: .08em; }
.cp-defect-title span { color: rgba(244,239,228,.45); font-size: 9px; }
.cp-defect-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1px; background: rgba(255,255,255,.07); }
.cp-defect-grid > div { display: flex; flex-direction: column; gap: 5px; padding: 10px 12px; background: rgba(12,18,14,.75); }
.cp-defect-grid span { color: rgba(244,239,228,.4); font-size: 8px; }
.cp-defect-grid b { color: rgba(244,239,228,.86); font-size: 11px; font-weight: 400; }
.cp-defect-advice { padding: 11px 12px; border-radius: 8px; background: rgba(213,185,140,.07); box-shadow: inset 0 0 0 1px rgba(213,185,140,.13); }
.cp-defect-advice span { color: var(--glass-gold); font-size: 8px; letter-spacing: .08em; }
.cp-defect-advice p { margin: 7px 0 0; color: rgba(244,239,228,.65); font-size: 10px; line-height: 1.7; }
.cp-defect-loading { display: flex; align-items: center; justify-content: center; gap: 9px; height: 190px; color: rgba(244,239,228,.5); font-size: 10px; }
.cp-defect-loading span { width: 14px; height: 14px; border: 1px solid rgba(213,185,140,.25); border-top-color: var(--glass-gold); border-radius: 50%; animation: cpSpin .9s linear infinite; }
.cp-modal-enter-active, .cp-modal-leave-active { transition: opacity .2s ease; }
.cp-modal-enter-active .cp-defect-modal, .cp-modal-leave-active .cp-defect-modal { transition: transform .2s ease, opacity .2s ease; }
.cp-modal-enter-from, .cp-modal-leave-to { opacity: 0; }
.cp-modal-enter-from .cp-defect-modal, .cp-modal-leave-to .cp-defect-modal { transform: translateY(10px) scale(.97); opacity: 0; }
@media (max-width: 760px) {
  .cp-defect-body { grid-template-columns: 1fr; }
  .cp-defect-media { height: 190px; }
}

</style>
