<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h2>DJI 接入 · 无人机桥接</h2>
        <p>机场/飞机设备状态、事件流与媒体自动回传识别（simulator 模式）</p>
      </div>
      <el-button :loading="loading" @click="loadAll">
        <el-icon><Refresh /></el-icon><span>刷新</span>
      </el-button>
    </div>

    <el-alert v-if="error" type="warning" :closable="false" show-icon class="alert">
      {{ error }}（服务暂不可用，显示最近一次状态）
    </el-alert>

    <div class="stat-grid">
      <div class="stat-card">
        <span class="stat-label">桥接服务</span>
        <b :class="health.status === 'UP' ? 'ok' : 'warn'">{{ health.status || '—' }}</b>
        <small>{{ health.service || 'dji-bridge' }} · {{ health.version || '—' }}</small>
      </div>
      <div class="stat-card">
        <span class="stat-label">运行模式</span>
        <b class="ok">{{ mode || health.mode || '—' }}</b>
        <small>simulator 为模拟；cloud-api 为真实上云</small>
      </div>
      <div class="stat-card">
        <span class="stat-label">MQTT</span>
        <b class="url">{{ mqtt.broker || '—' }}</b>
        <small>topic {{ mqtt.topicPrefix || 'thing/product' }}</small>
      </div>
      <div class="stat-card">
        <span class="stat-label">DJI 应用配置</span>
        <b :class="appConfigured ? 'ok' : 'warn'">{{ appConfigured ? '已配置' : '未配置' }}</b>
        <small>AppID / AppKey 仅真实上云需要</small>
      </div>
    </div>

    <div class="two-col">
      <div class="panel">
        <div class="panel-head">
          <h3>设备列表</h3>
          <span class="muted">共 {{ devices.length }} 台</span>
        </div>
        <el-table :data="devices" size="small" class="dark-table">
          <el-table-column prop="deviceSn" label="设备 SN" min-width="150" />
          <el-table-column prop="type" label="类型" width="95" />
          <el-table-column prop="model" label="型号" min-width="120" />
          <el-table-column label="状态" width="95">
            <template #default="{ row }">
              <el-tag size="small" :type="row.status === 'ONLINE' ? 'success' : 'info'">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="lastSeen" label="最后在线" min-width="150" />
        </el-table>
      </div>

      <div class="panel">
        <div class="panel-head">
          <h3>事件流</h3>
          <span class="muted">最近 {{ events.length }} 条</span>
        </div>
        <div class="event-list">
          <div v-for="(e, i) in events" :key="e.eventId || i" class="event-item">
            <div class="event-dot" :class="{ on: e.handled }"></div>
            <div class="event-body">
              <div class="event-title">
                <b>{{ e.event }}</b>
                <span class="muted">{{ e.deviceSn }}</span>
              </div>
              <div class="event-meta">{{ e.tsText || e.ts }} · {{ e.handled ? '已处理' : '仅记录' }}</div>
            </div>
          </div>
          <el-empty v-if="!events.length" :image-size="42" description="暂无事件" />
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>模拟接入测试</h3>
        <span class="muted">链路：设备上线 → 媒体上传 → 平台建任务/影像 → AI 识别</span>
      </div>
      <div class="actions">
        <el-button size="small" @click="simulateOnline" :loading="onlineLoading">模拟设备上线</el-button>
        <el-button size="small" type="primary" @click="simulateMedia" :loading="mediaLoading">模拟媒体上传并识别</el-button>
        <span class="muted">使用示例影像 crack_test.jpg</span>
      </div>

      <div v-if="mediaResult" class="result">
        <div class="result-head">
          <b>媒体接入完成</b>
          <el-tag size="small" :type="mediaResult.status === 'SUCCESS' ? 'success' : 'warning'">{{ mediaResult.status || '—' }}</el-tag>
        </div>
        <div class="result-grid">
          <div><span>任务 ID</span><b>{{ mediaResult.taskId }}</b></div>
          <div><span>媒体任务</span><b>{{ mediaResult.mediaJobId }}</b></div>
          <div><span>识别 Job</span><b>{{ mediaResult.recognize && mediaResult.recognize.jobId }}</b></div>
          <div><span>检出病害</span><b>{{ mediaResult.recognize && mediaResult.recognize.defectCount }}</b></div>
        </div>
        <el-collapse class="raw">
          <el-collapse-item title="原始响应 JSON" name="raw">
            <pre class="json">{{ mediaRaw }}</pre>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>

    <div class="foot-note">
      说明：当前桥接服务处于 simulator 模式，支持设备上线、媒体上传与 AI 识别闭环；接入真实机场时需配置 AppID / AppKey 与 MQTT。
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { fetchDjiStatus, fetchDjiEvents, postDjiEvent, postDjiMedia } from '@/api/integration'

const loading = ref(false)
const onlineLoading = ref(false)
const mediaLoading = ref(false)
const error = ref('')
const baseUrl = ref('')
const health = reactive({})
const devices = ref([])
const events = ref([])
const mode = ref('')
const mqtt = reactive({})
const mediaResult = ref(null)
const mediaRaw = ref('')

const appConfigured = computed(() => Boolean(health.djiCloudApi && health.djiCloudApi.appIdConfigured))

const DEMO_DEVICES = [
  { deviceSn: 'DOCK-2-SN-001', type: 'DOCK', model: 'DJI Dock 2', status: 'OFFLINE', lastSeen: '—' },
  { deviceSn: 'M3D-SN-001', type: 'AIRCRAFT', model: 'Matrice 3D', status: 'OFFLINE', lastSeen: '—' },
  { deviceSn: 'M350-SN-001', type: 'AIRCRAFT', model: 'Matrice 350 RTK', status: 'OFFLINE', lastSeen: '—' },
]
const DEMO_EVENTS = [
  { event: 'device_online', deviceSn: 'DOCK-2-SN-001', handled: true, tsText: '缓存数据' },
  { event: 'media_upload', deviceSn: 'M3D-SN-001', handled: false, tsText: '缓存数据' },
]

function unwrap(res) {
  const list = [res, res && res.data, res && res.data && res.data.data, res && res.data && res.data.data && res.data.data.data]
  return list.find((x) => x && (x.mediaJobId || x.devices || x.events || x.taskId)) || {}
}

async function loadAll() {
  loading.value = true
  error.value = ''
  try {
    const status = await fetchDjiStatus()
    Object.assign(health, status.health || {})
    const devicesPayload = (status.devices && status.devices.data) || status.devices || {}
    devices.value = devicesPayload.devices || []
    mode.value = devicesPayload.mode || health.mode || ''
    Object.assign(mqtt, health.mqtt || {})
    baseUrl.value = status.baseUrl || ''
    try {
      const ev = await fetchDjiEvents()
      const evPayload = (ev && ev.data) || ev || {}
      events.value = evPayload.events || []
    } catch (e) {
      events.value = DEMO_EVENTS
    }
  } catch (e) {
    error.value = 'DJI 桥接接口不可用：' + (e.message || e)
    devices.value = DEMO_DEVICES
    events.value = DEMO_EVENTS
  } finally {
    loading.value = false
  }
}

async function simulateOnline() {
  onlineLoading.value = true
  try {
    await postDjiEvent({ event: 'device_online', deviceSn: 'DOCK-2-SN-001', data: { model: 'DJI Dock 2' } })
    ElMessage.success('模拟设备上线事件已上报')
    await loadAll()
  } catch (e) {
    ElMessage.error('事件上报失败：' + (e.message || e))
  } finally {
    onlineLoading.value = false
  }
}

async function simulateMedia() {
  mediaLoading.value = true
  mediaResult.value = null
  mediaRaw.value = ''
  try {
    const res = await postDjiMedia({
      imageUrl: '/uploads/crack_test.jpg',
      deviceSn: 'DOCK-2-SN-001',
      fileName: 'crack_test.jpg',
      triggerRecognize: true,
      createTaskIfMissing: true,
    })
    const payload = unwrap(res)
    mediaResult.value = payload
    mediaRaw.value = JSON.stringify(res, null, 2)
    ElMessage.success('媒体接入完成，识别结果已返回')
    await loadAll()
  } catch (e) {
    ElMessage.error('媒体接入失败：' + (e.message || e))
  } finally {
    mediaLoading.value = false
  }
}

onMounted(loadAll)
</script>

<style scoped>
.page { padding: 28px 32px 36px; max-width: 1680px; margin: 0 auto; width: 100%; color: var(--ivory); }
.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid var(--line-soft); }
.page-head h2 { margin: 0; font-family: var(--font-serif); font-size: 27px; font-weight: 500; letter-spacing: .02em; }
.page-head p { margin: 7px 0 0; color: var(--stone); font-size: 12px; letter-spacing: .02em; }
.alert { margin-bottom: 12px; }
.stat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-bottom: 14px; }
.stat-card { background: rgba(16, 21, 18,  0.82); border: 1px solid rgba(200, 169, 126, 0.2); border-radius: 10px; padding: 12px 14px; min-height: 76px; }
.stat-label { display: block; font-size: 12px; color: #a8a59a; margin-bottom: 6px; }
.stat-card b { display: block; font-family: var(--font-num); font-size: 30px; font-weight: 400; color: var(--ivory); line-height: 1.1; }
.stat-card b.ok { color: #7fae9b; }
.stat-card b.warn { color: #d9b877; }
.stat-card b.url { font-size: 14px; font-family: var(--font-sans); color: var(--brass); }
.stat-card small { display: block; margin-top: 5px; color: #7d7f75; font-size: 11px; }
.two-col { display: grid; grid-template-columns: 1.4fr 1fr; gap: 14px; }
.panel { background: rgba(16, 21, 18,  0.82); border: 1px solid rgba(200, 169, 126, 0.18); border-radius: 12px; padding: 14px 16px; margin-bottom: 14px; }
.panel-head { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px solid var(--line-soft); }
.panel-head h3 { margin: 0; font-family: var(--font-serif); font-size: 18px; font-weight: 500; letter-spacing: .04em; color: var(--ivory); }
.muted { color: var(--stone-2); font-size: 10px; letter-spacing: .04em; }
.event-list { max-height: 260px; overflow: auto; }
.event-item { display: flex; gap: 10px; padding: 8px 2px; border-bottom: 1px dashed rgba(240, 236, 226,  0.14); }
.event-dot { width: 8px; height: 8px; margin-top: 5px; border-radius: 50%; background: #64748b; flex: none; }
.event-dot.on { background: #7fae9b; box-shadow: 0 0 8px #7fae9b; }
.event-body { flex: 1; min-width: 0; }
.event-title { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; }
.event-title b { color: #f0ece2; }
.event-meta { margin-top: 3px; color: #7d7f75; font-size: 11px; }
.actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.result { margin-top: 12px; border: 1px solid rgba(127, 174, 155, 0.3); background: rgba(6, 48, 42, 0.42); border-radius: 10px; padding: 12px 14px; }
.result-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.result-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.result-grid div { background: rgba(4, 24, 36, 0.6); border-radius: 6px; padding: 8px 10px; }
.result-grid span { display: block; color: #7d7f75; font-size: 11px; margin-bottom: 3px; }
.result-grid b { color: #f0ece2; font-size: 14px; word-break: break-all; }
.raw { margin-top: 8px; }
.json { max-height: 260px; overflow: auto; background: #080b09; border: 1px solid var(--line-soft); padding: 12px; font-size: 11px; color: var(--stone); }
.foot-note { color: var(--stone-2); font-size: 11px; line-height: 1.8; letter-spacing: .02em; }
:deep(.dark-table) { --el-table-bg-color: transparent; --el-table-tr-bg-color: transparent; --el-table-header-bg-color: rgba(16, 21, 18,  0.8); --el-table-text-color: #dcd5c6; --el-table-header-text-color: #a8a59a; --el-table-border-color: rgba(200, 169, 126, 0.12); }
@media (max-width: 1100px) { .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .two-col { grid-template-columns: 1fr; } .result-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

/* ---- 亮色后台覆盖（对齐 sass-patrol） ---- */
.page { margin: 16px 20px; padding: 20px 22px 24px; width: auto; max-width: none; min-height: calc(100% - 32px); background: #fff; border: 1px solid #ebeef5; border-radius: 4px; color: #303133; }
.page-head { border-bottom: 1px solid #ebeef5; margin-bottom: 16px; padding-bottom: 14px; }
.page-head h2 { font-family: var(--font-sans); font-size: 20px; font-weight: 600; color: #303133; }
.page-head p { color: #909399; }
.stat-card { background: #fff !important; border: 1px solid #ebeef5 !important; border-radius: 4px !important; box-shadow: none !important; padding: 16px 18px; min-height: 96px; }
.stat-label { color: #909399; font-size: 12px; letter-spacing: 0; text-transform: none; margin-bottom: 8px; }
.stat-card b { color: #303133; font-family: var(--font-sans); font-size: 22px; font-weight: 600; }
.stat-card b.ok { color: #30b08f; }
.stat-card b.warn { color: #e6a23c; }
.stat-card b.url { color: #175bfa; font-size: 14px; font-family: var(--font-sans); }
.stat-card small { color: #909399; font-size: 12px; margin-top: 6px; }
.panel { background: #fff !important; border: 1px solid #ebeef5 !important; border-radius: 4px !important; padding: 16px 18px; box-shadow: none !important; margin-bottom: 16px; }
.panel-head { border-bottom: 1px solid #ebeef5; margin-bottom: 12px; padding-bottom: 10px; }
.panel-head h3 { font-family: var(--font-sans); font-size: 15px; font-weight: 600; color: #303133; }
.muted { color: #909399; font-size: 12px; letter-spacing: 0; }
.defect-card { border: 1px solid #ebeef5 !important; background: #fafcff !important; border-radius: 4px !important; }
.defect-card .defect-head b { color: #303133; }
.defect-row { color: #909399; border-top-color: #f0f2f5; }
.defect-row b { color: #303133; }
.json { background: #f5f7fa !important; border: 1px solid #ebeef5 !important; color: #606266 !important; }
.foot-note { color: #909399 !important; }
.test-row .el-radio-button__inner { border-color: #dcdfe6 !important; color: #606266 !important; background: #fff !important; }
:deep(.dark-table) { --el-table-bg-color: #fff; --el-table-tr-bg-color: #fff; --el-table-header-bg-color: #f5f7fa; --el-table-text-color: #606266; --el-table-header-text-color: #606266; --el-table-border-color: #ebeef5; }

</style>
