<template>
  <div class="hc-page hc-fade-in">
    <div class="hc-page-head">
      <div>
        <div class="hc-title">数字孪生大屏</div>
        <div class="hc-sub">青岚水库 · 2026 年汛后巡检专题 · 数据每 30 秒可刷新</div>
      </div>
      <div class="hc-spacer"></div>
      <el-button text :loading="loading" @click="loadData">
        <el-icon><Refresh /></el-icon>
        <span>刷新数据</span>
      </el-button>
    </div>

    <!-- KPI -->
    <div class="kpi-grid" v-loading="loading">
      <div v-for="card in kpiCards" :key="card.label" class="el-card kpi-card">
        <div class="kpi-top">
          <div class="kpi-icon" :class="card.color">
            <el-icon><component :is="card.icon" /></el-icon>
          </div>
          <span class="kpi-label">{{ card.label }}</span>
        </div>
        <div class="kpi-value">
          {{ card.value }}<small v-if="card.unit">{{ card.unit }}</small>
        </div>
        <div class="kpi-sub">{{ card.sub }}</div>
      </div>
    </div>

    <!-- 主区：水雨情 / 图表 / 告警 -->
    <div class="dash-main">
      <el-card shadow="never" class="dash-water">
        <template #header>
          <div class="hc-card-title">水雨情与工程概况</div>
        </template>
        <div class="water-head">
          <div>
            <div class="w-lab">当前水位</div>
            <div class="w-val">{{ water.level }}<small>m</small></div>
          </div>
          <el-tag type="warning" effect="dark" round>汛限 {{ project.normalLevel }} m</el-tag>
        </div>
        <div class="water-grid">
          <div class="water-cell">
            <span class="wc-lab">库容</span>
            <span class="wc-val">{{ water.capacity }}<small>亿 m³</small></span>
          </div>
          <div class="water-cell">
            <span class="wc-lab">今日降雨</span>
            <span class="wc-val">{{ water.rainfall }}<small>mm</small></span>
          </div>
          <div class="water-cell">
            <span class="wc-lab">入库流量</span>
            <span class="wc-val">{{ water.inflow }}<small>m³/s</small></span>
          </div>
          <div class="water-cell">
            <span class="wc-lab">出库流量</span>
            <span class="wc-val">{{ water.outflow }}<small>m³/s</small></span>
          </div>
        </div>
        <div class="water-divider"></div>
        <div class="proj-rows">
          <div class="proj-row"><span>工程类型</span><b>{{ project.type }}</b></div>
          <div class="proj-row"><span>总库容</span><b>{{ project.totalCapacity }} 亿 m³</b></div>
          <div class="proj-row"><span>坝高 / 坝长</span><b>{{ project.damHeight }} m / {{ project.damLength }} m</b></div>
          <div class="proj-row"><span>正常蓄水位</span><b>{{ project.normalLevel }} m</b></div>
        </div>
        <div class="online-line">
          <span>设备在线率</span>
          <div class="online-bar">
            <div class="online-bar-inner" :style="{ width: overview.onlineRate + '%' }"></div>
          </div>
          <b>{{ overview.onlineRate }}%</b>
        </div>
      </el-card>

      <div class="dash-charts">
        <el-card shadow="never">
          <template #header>
            <div class="chart-head">
              <div class="hc-card-title">病害类别分布</div>
              <span class="hc-card-extra">共 {{ overview.stats.defectTotal }} 处</span>
            </div>
          </template>
          <div ref="barRef" class="chart-box"></div>
        </el-card>
        <el-card shadow="never">
          <template #header>
            <div class="chart-head">
              <div class="hc-card-title">巡检任务趋势（近 7 日）</div>
              <span class="hc-card-extra">完成 / 计划</span>
            </div>
          </template>
          <div ref="lineRef" class="chart-box"></div>
        </el-card>
      </div>

      <el-card shadow="never" class="dash-alarms">
        <template #header>
          <div class="chart-head">
            <div class="hc-card-title">实时告警</div>
            <el-tag type="danger" size="small" effect="dark">{{ alarmList.length }} 条</el-tag>
            <div class="hc-spacer"></div>
            <el-button text size="small" @click="goMonitor">查看全部</el-button>
          </div>
        </template>
        <div class="alarm-list">
          <div v-for="alarm in alarmList" :key="alarm.id" class="alarm-item">
            <el-tag :type="alarmTag(alarm.level)" size="small" effect="dark">{{ alarmLabel(alarm.level) }}</el-tag>
            <div class="alarm-main">
              <div class="alarm-title">{{ alarm.title }}</div>
              <div class="alarm-time">{{ alarm.time }}</div>
            </div>
            <span class="alarm-status" :class="{ unread: alarm.status === 'UNREAD' }">
              {{ alarm.status === 'UNREAD' ? '未处理' : '已确认' }}
            </span>
          </div>
          <el-empty v-if="!alarmList.length" description="暂无告警" :image-size="60" />
        </div>
        <div class="alarm-foot">
          <span>告警三维定位时延 ≤ 1s</span>
          <span>IoT 数据延迟 ≤ 5s</span>
        </div>
      </el-card>
    </div>

    <!-- 最近病害 -->
    <el-card shadow="never">
      <template #header>
        <div class="chart-head">
          <div class="hc-card-title">最近病害</div>
          <div class="hc-spacer"></div>
          <el-button text size="small" @click="goDefects">进入病害管理</el-button>
        </div>
      </template>
      <el-table :data="recentDefects" size="default" :show-overflow-tooltip="true" @row-click="openDefect">
        <el-table-column prop="code" label="病害编号" width="176" show-overflow-tooltip />
        <el-table-column label="类别" width="120">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">{{ formatCategory(row.category) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="part" label="部位" width="120" />
        <el-table-column prop="station" label="桩号" width="100" />
        <el-table-column label="等级" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="levelTag(row.level)" effect="dark">{{ formatLevel(row.level) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="置信度" width="100">
          <template #default="{ row }">
            <span class="hc-mono hc-cyan">{{ formatConfidence(row.confidence) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag(row.status)" effect="plain">{{ formatDefectStatus(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="foundTime" label="发现时间" min-width="160" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { Bell, Camera, CircleCheck, Connection, Refresh, Search, Warning } from '@element-plus/icons-vue'
import { fetchDashboardOverview, fetchDefects } from '@/api'
import {
  ALARM_LEVEL_MAP,
  ALARM_LEVEL_TAG,
  DEFECT_STATUS_TAG,
  LEVEL_TAG,
  formatCategory,
  formatConfidence,
  formatDefectStatus,
  formatLevel
} from '@/utils/dict'

const router = useRouter()
const loading = ref(false)
const overview = ref({
  project: { name: '青岚水库', type: '中型水库', totalCapacity: 1.28, damHeight: 46.8, damLength: 520, normalLevel: 132.6, currentLevel: 132.42 },
  water: { level: 132.42, capacity: 1.19, rainfall: 12.6, inflow: 38.5, outflow: 20.2 },
  onlineRate: 96.4,
  stats: { defectTotal: 0, pendingReview: 0, taskTotal: 0, alarmUnread: 0, closedRate: 0 },
  defectCategories: [],
  taskTrend: [],
  alarms: []
})
const recentDefects = ref([])
const barRef = ref(null)
const lineRef = ref(null)
let barChart = null
let lineChart = null

const project = computed(() => overview.value.project)
const water = computed(() => overview.value.water)
const alarmList = computed(() => overview.value.alarms || [])

const kpiCards = computed(() => [
  { label: '病害总数', value: overview.value.stats.defectTotal, unit: '处', icon: Warning, color: 'cyan', sub: '累计识别并入库' },
  { label: '待复核', value: overview.value.stats.pendingReview, unit: '处', icon: Search, color: 'orange', sub: '需人工确认后流转' },
  { label: '任务总数', value: overview.value.stats.taskTotal, unit: '项', icon: Camera, color: 'cyan', sub: '含历史巡检任务' },
  { label: '告警未读', value: overview.value.stats.alarmUnread, unit: '条', icon: Bell, color: 'red', sub: '监测预警待处置' },
  { label: '处置闭环率', value: overview.value.stats.closedRate, unit: '%', icon: CircleCheck, color: 'green', sub: '目标 ≥ 90%' },
  { label: '设备在线率', value: overview.value.onlineRate, unit: '%', icon: Connection, color: 'cyan', sub: '监测与视频设备' }
])

function alarmTag(level) {
  return ALARM_LEVEL_TAG[level] || 'info'
}
function alarmLabel(level) {
  return ALARM_LEVEL_MAP[level] || level
}
function levelTag(level) {
  return LEVEL_TAG[level] || 'info'
}
function statusTag(status) {
  return DEFECT_STATUS_TAG[status] || 'info'
}

function initCharts() {
  const categoryData = overview.value.defectCategories || []
  if (barRef.value) {
    barChart = barChart || echarts.init(barRef.value)
    barChart.setOption({
      grid: { left: 42, right: 16, top: 24, bottom: 28 },
      tooltip: { trigger: 'axis', backgroundColor: '#171d18', borderColor: 'rgba(200, 169, 126, .3)', textStyle: { color: '#ece7da' } },
      xAxis: {
        type: 'category',
        data: categoryData.map((item) => item.name),
        axisLine: { lineStyle: { color: 'rgba(200, 169, 126, .25)' } },
        axisLabel: { color: '#9a9a8e', fontSize: 11 }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: 'rgba(200, 169, 126, .08)' } },
        axisLabel: { color: '#9a9a8e', fontSize: 11 }
      },
      series: [
        {
          type: 'bar',
          data: categoryData.map((item) => item.value),
          barWidth: 22,
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#c8a97e' },
              { offset: 1, color: 'rgba(200, 169, 126, .18)' }
            ])
          },
          label: { show: true, position: 'top', color: '#9fe7f5', fontSize: 11 }
        }
      ]
    })
  }
  const trend = overview.value.taskTrend || []
  if (lineRef.value) {
    lineChart = lineChart || echarts.init(lineRef.value)
    lineChart.setOption({
      grid: { left: 42, right: 16, top: 36, bottom: 28 },
      tooltip: { trigger: 'axis', backgroundColor: '#171d18', borderColor: 'rgba(200, 169, 126, .3)', textStyle: { color: '#ece7da' } },
      legend: {
        data: ['计划任务', '完成任务'],
        right: 6,
        top: 0,
        itemWidth: 12,
        itemHeight: 8,
        textStyle: { color: '#9a9a8e', fontSize: 10 }
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: trend.map((item) => item.date),
        axisLine: { lineStyle: { color: 'rgba(200, 169, 126, .25)' } },
        axisLabel: { color: '#9a9a8e', fontSize: 11 }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: 'rgba(200, 169, 126, .08)' } },
        axisLabel: { color: '#9a9a8e', fontSize: 11 }
      },
      series: [
        {
          name: '计划任务',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 5,
          data: trend.map((item) => item.total),
          lineStyle: { color: '#d4a35f', width: 2 },
          itemStyle: { color: '#d4a35f' }
        },
        {
          name: '完成任务',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 5,
          data: trend.map((item) => item.done),
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(200, 169, 126, .28)' },
              { offset: 1, color: 'rgba(200, 169, 126, 0)' }
            ])
          },
          lineStyle: { color: '#c8a97e', width: 2 },
          itemStyle: { color: '#c8a97e' }
        }
      ]
    })
  }
}

function onResize() {
  if (barChart) barChart.resize()
  if (lineChart) lineChart.resize()
}

async function loadData() {
  loading.value = true
  try {
    const [data, defects] = await Promise.all([
      fetchDashboardOverview(),
      fetchDefects({ page: 1, size: 8 }).catch(() => ({ total: 0, list: [] }))
    ])
    overview.value = data
    recentDefects.value = defects.list || []
    await nextTick()
    initCharts()
  } catch (error) {
    ElMessage.error(error.message || '大屏数据加载失败')
  } finally {
    loading.value = false
  }
}

function openDefect(row) {
  router.push({ path: '/defects', query: { id: row.id } })
}
function goMonitor() {
  router.push('/monitor')
}
function goDefects() {
  router.push('/defects')
}

onMounted(async () => {
  await loadData()
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  if (barChart) barChart.dispose()
  if (lineChart) lineChart.dispose()
  barChart = null
  lineChart = null
})
</script>

<style scoped>
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
}
.kpi-card {
  padding: 14px 16px;
}
.kpi-top {
  display: flex;
  align-items: center;
  gap: 8px;
}
.kpi-icon {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  color: #c8a97e;
  background: rgba(200, 169, 126, 0.1);
  border: 1px solid rgba(200, 169, 126, 0.25);
}
.kpi-icon.orange {
  color: #d4a35f;
  background: rgba(212, 163, 95, 0.1);
  border-color: rgba(212, 163, 95, 0.26);
}
.kpi-icon.red {
  color: #c97b63;
  background: rgba(201, 123, 99, 0.1);
  border-color: rgba(201, 123, 99, 0.26);
}
.kpi-icon.green {
  color: #7fae9b;
  background: rgba(127, 174, 155, 0.1);
  border-color: rgba(127, 174, 155, 0.26);
}
.kpi-label {
  font-size: 11.5px;
  color: #9a9a8e;
}
.kpi-value {
  margin-top: 8px;
  font-size: 26px;
  font-weight: 600;
  color: #f2fdff;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.kpi-value small {
  margin-left: 3px;
  font-size: 11px;
  color: #9a9a8e;
  font-weight: 400;
}
.kpi-sub {
  margin-top: 5px;
  font-size: 10px;
  color: #6f7168;
}
.dash-main {
  display: grid;
  grid-template-columns: 330px minmax(0, 1fr) 330px;
  gap: 12px;
  align-items: stretch;
}
.dash-charts {
  display: grid;
  grid-template-rows: 1fr 1fr;
  gap: 12px;
  min-width: 0;
}
.chart-head {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}
.chart-box {
  width: 100%;
  height: 196px;
}
.water-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}
.w-lab {
  font-size: 11px;
  color: #9a9a8e;
}
.w-val {
  font-size: 32px;
  font-weight: 600;
  color: #f0fdff;
  line-height: 1.15;
  margin-top: 2px;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 0 24px rgba(200, 169, 126, 0.3);
}
.w-val small {
  font-size: 12px;
  color: #9a9a8e;
  margin-left: 4px;
}
.water-grid {
  margin-top: 12px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.water-cell {
  padding: 8px 10px;
  border: 1px solid rgba(200, 169, 126, 0.1);
  border-radius: 7px;
  background: rgba(10, 13, 11, 0.42);
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.wc-lab {
  font-size: 10.5px;
  color: #9a9a8e;
}
.wc-val {
  font-size: 15px;
  font-weight: 600;
  color: #eafbff;
  font-variant-numeric: tabular-nums;
}
.wc-val small {
  font-size: 10px;
  color: #9a9a8e;
  margin-left: 2px;
  font-weight: 400;
}
.water-divider {
  height: 1px;
  margin: 12px 0 8px;
  background: linear-gradient(90deg, rgba(200, 169, 126, 0.18), transparent);
}
.proj-rows {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.proj-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11.5px;
  padding: 4px 0;
  color: #9a9a8e;
}
.proj-row b {
  color: #dff4fc;
  font-weight: 500;
}
.online-line {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  font-size: 11px;
  color: #9a9a8e;
}
.online-bar {
  flex: 1;
  height: 5px;
  border-radius: 3px;
  background: rgba(200, 169, 126, 0.1);
  overflow: hidden;
}
.online-bar-inner {
  height: 100%;
  border-radius: 3px;
  background: linear-gradient(90deg, rgba(127, 174, 155, 0.5), #7fae9b);
}
.online-line b {
  color: #86efc5;
  font-weight: 500;
}
.alarm-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.alarm-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 9px 10px;
  border: 1px solid rgba(200, 169, 126, 0.1);
  border-radius: 8px;
  background: rgba(10, 13, 11, 0.42);
}
.alarm-main {
  flex: 1;
  min-width: 0;
}
.alarm-title {
  font-size: 12px;
  color: #e6f6ff;
  line-height: 1.4;
}
.alarm-time {
  margin-top: 3px;
  font-size: 10px;
  color: #6f7168;
}
.alarm-status {
  font-size: 10px;
  color: #6f7168;
  white-space: nowrap;
}
.alarm-status.unread {
  color: #fca5a5;
}
.alarm-foot {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(200, 169, 126, 0.1);
  font-size: 10px;
  color: #6f7168;
}
@media (max-width: 1500px) {
  .kpi-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .dash-main {
    grid-template-columns: 320px minmax(0, 1fr);
  }
  .dash-alarms {
    grid-column: 1 / -1;
  }
}
</style>
