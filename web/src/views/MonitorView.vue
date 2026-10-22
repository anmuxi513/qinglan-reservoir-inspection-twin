<template>
  <div class="hc-page hc-fade-in">
    <div class="hc-page-head">
      <div>
        <div class="hc-title">监测预警</div>
        <div class="hc-sub">告警分级 · 值班处置 · 确认留痕（IoT 数据延迟 ≤ 5s，告警定位 ≤ 1s）</div>
      </div>
      <div class="hc-spacer"></div>
      <el-button text :loading="loading" @click="loadAlarms">
        <el-icon><Refresh /></el-icon>
        <span>刷新</span>
      </el-button>
    </div>

    <div class="monitor-stats">
      <div v-for="item in statCards" :key="item.label" class="el-card monitor-stat">
        <div class="ms-label">{{ item.label }}</div>
        <div class="ms-value" :class="item.color">{{ item.value }}<small>{{ item.unit }}</small></div>
        <div class="ms-sub">{{ item.sub }}</div>
      </div>
    </div>

    <el-card shadow="never">
      <div class="filter-row">
        <label class="filter-label">告警级别</label>
        <el-select v-model="filters.level" placeholder="告警级别" clearable style="width: 150px" @change="applyFilter">
          <el-option v-for="(label, value) in levelMap" :key="value" :label="label" :value="value" />
        </el-select>
        <label class="filter-label">处理状态</label>
        <el-select v-model="filters.status" placeholder="处理状态" clearable style="width: 150px" @change="applyFilter">
          <el-option label="未处理" value="UNREAD" />
          <el-option label="已确认" value="ACKED" />
        </el-select>
        <el-button type="primary" @click="loadAlarms">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
        <div class="hc-spacer"></div>
        <span class="hc-muted">告警确认后进入处置中，超时自动升级</span>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-table v-loading="loading" :data="filteredAlarms">
        <el-table-column label="级别" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="alarmTag(row.level)" effect="dark">{{ alarmLabel(row.level) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="告警标题" width="230" show-overflow-tooltip />
        <el-table-column prop="content" label="告警内容" min-width="300" show-overflow-tooltip />
        <el-table-column prop="sensor" label="关联测点" width="150" />
        <el-table-column prop="time" label="告警时间" width="170" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'UNREAD' ? 'danger' : 'success'" effect="plain">
              {{ row.status === 'UNREAD' ? '未处理' : '已确认' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="130" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="canAck && row.status === 'UNREAD'"
              text
              type="primary"
              size="small"
              :loading="ackingId === row.id"
              @click="handleAck(row)"
            >
              确认告警
            </el-button>
            <span v-else-if="!canAck" class="hc-muted" style="font-size: 11px">只读角色</span>
            <span v-else class="hc-muted" style="font-size: 11px">已处置</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { ackAlarm, fetchAlarms } from '@/api'
import { ALARM_LEVEL_MAP, ALARM_LEVEL_TAG } from '@/utils/dict'
import { useUserStore } from '@/stores/user'
import { can, PERMISSIONS } from '@/utils/permission'

const userStore = useUserStore()
const loading = ref(false)
const alarms = ref([])
const ackingId = ref(null)
// 确认告警：超级管理员、值班调度员（工程管理员保留）
const canAck = computed(() => can(userStore.user, PERMISSIONS.ALARM_ACK))
const levelMap = ALARM_LEVEL_MAP
const filters = reactive({ level: '', status: '' })

const filteredAlarms = computed(() =>
  alarms.value.filter((alarm) => {
    if (filters.level && alarm.level !== filters.level) return false
    if (filters.status && alarm.status !== filters.status) return false
    return true
  })
)

const statCards = computed(() => {
  const list = alarms.value
  const unread = list.filter((item) => item.status === 'UNREAD').length
  const acked = list.filter((item) => item.status === 'ACKED').length
  const urgent = list.filter((item) => item.level === 'RED' || item.level === 'ORANGE').length
  return [
    { label: '未处理告警', value: unread, unit: '条', color: 'hc-red', sub: '需值班人员确认' },
    { label: '已确认', value: acked, unit: '条', color: 'hc-green', sub: '进入处置流程' },
    { label: '重要及以上', value: urgent, unit: '条', color: 'hc-orange', sub: '橙色 / 红色告警' },
    { label: '告警总数', value: list.length, unit: '条', color: 'hc-cyan', sub: '本次查询范围' }
  ]
})

function alarmTag(level) {
  return ALARM_LEVEL_TAG[level] || 'info'
}
function alarmLabel(level) {
  return ALARM_LEVEL_MAP[level] || level
}

async function loadAlarms() {
  loading.value = true
  try {
    const data = await fetchAlarms()
    alarms.value = Array.isArray(data) ? data : data.list || []
  } catch (error) {
    ElMessage.error(error.message || '告警列表加载失败')
  } finally {
    loading.value = false
  }
}

function applyFilter() {
  // 前端即时过滤
}
function handleReset() {
  filters.level = ''
  filters.status = ''
  loadAlarms()
}

async function handleAck(row) {
  if (!canAck.value) {
    ElMessage.warning('当前角色无告警确认权限（仅超级管理员、值班调度员可确认）')
    return
  }
  ackingId.value = row.id
  try {
    const updated = await ackAlarm(row.id)
    const index = alarms.value.findIndex((item) => item.id === row.id)
    if (index >= 0) {
      alarms.value[index] = Object.assign({}, alarms.value[index], updated, { status: 'ACKED' })
    }
    ElMessage.success('告警已确认：' + row.title)
  } catch (error) {
    ElMessage.error(error.message || '告警确认失败')
  } finally {
    ackingId.value = null
  }
}

onMounted(() => {
  loadAlarms()
})
</script>

<style scoped>
.monitor-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.monitor-stat {
  padding: 14px 16px;
}
.ms-label {
  font-size: 11.5px;
  color: #9a9a8e;
}
.ms-value {
  margin-top: 6px;
  font-size: 26px;
  font-weight: 600;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}
.ms-value small {
  margin-left: 3px;
  font-size: 11px;
  font-weight: 400;
  color: #9a9a8e;
}
.ms-sub {
  margin-top: 4px;
  font-size: 10px;
  color: #6f7168;
}
.filter-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
</style>
