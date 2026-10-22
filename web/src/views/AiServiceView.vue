<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h2>AI 服务 · 病害识别</h2>
        <p>真实 OpenCV 检测服务（FastAPI 8100）状态、模型注册表与在线试用</p>
      </div>
      <el-button :loading="loading" @click="load">
        <el-icon><Refresh /></el-icon><span>刷新</span>
      </el-button>
    </div>

    <el-alert v-if="error" type="warning" :closable="false" show-icon class="alert">
      {{ error }}（服务暂不可用，显示最近一次数据）
    </el-alert>

    <div class="stat-grid">
      <div class="stat-card">
        <span class="stat-label">服务状态</span>
        <b :class="health.status === 'UP' ? 'ok' : 'warn'">{{ health.status || '—' }}</b>
        <small>{{ health.service || 'hydro-ai' }} · {{ health.version || '—' }}</small>
      </div>
      <div class="stat-card">
        <span class="stat-label">当前模型</span>
        <b class="ok">{{ active || '—' }}</b>
        <small>模型注册表 {{ models.length }} 项</small>
      </div>
      <div class="stat-card">
        <span class="stat-label">检测器</span>
        <b>{{ inferMeta.detector || 'opencv-cv' }}</b>
        <small>单次推理 {{ inferMeta.inferenceMs || '—' }} ms</small>
      </div>
      <div class="stat-card">
        <span class="stat-label">服务地址</span>
        <b class="url">{{ baseUrl || 'http://127.0.0.1:8100' }}</b>
        <small>接口文档 /docs</small>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>模型注册表</h3>
        <span class="muted">运行中 / 回退模型 / 规划</span>
      </div>
      <el-table :data="models" size="small" class="dark-table">
        <el-table-column prop="name" label="模型" min-width="150" />
        <el-table-column prop="version" label="版本" width="150" />
        <el-table-column prop="framework" label="框架" min-width="210" show-overflow-tooltip />
        <el-table-column prop="engine" label="引擎" width="110" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'ACTIVE' ? 'success' : row.status === 'FALLBACK' ? 'warning' : 'info'">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>在线识别测试</h3>
        <span class="muted">真实 JPG 走 OpenCV；不支持格式自动回退</span>
      </div>
      <div class="test-row">
        <el-radio-group v-model="sample" size="small">
          <el-radio-button value="crack_test.jpg">裂缝图</el-radio-button>
          <el-radio-button value="blank_test.jpg">空白图</el-radio-button>
          <el-radio-button value="seepage_test.jpg">渗水图</el-radio-button>
        </el-radio-group>
        <el-button type="primary" size="small" :loading="inferLoading" @click="runInfer">
          开始识别
        </el-button>
        <span v-if="inferMeta.detector" class="muted">
          detector={{ inferMeta.detector }} · {{ inferMeta.imageWidth }}×{{ inferMeta.imageHeight }} · {{ inferMeta.inferenceMs }}ms
        </span>
      </div>

      <div v-if="defects.length" class="defect-grid">
        <div v-for="d in defects" :key="d.bbox ? d.bbox.join('-') : d.category + d.confidence" class="defect-card">
          <div class="defect-head">
            <el-tag size="small" :type="d.level === 'Ⅰ' ? 'danger' : d.level === 'Ⅱ' ? 'warning' : 'info'">{{ d.level }} 级</el-tag>
            <b>{{ d.category }}</b>
            <span class="conf">{{ Math.round((d.confidence || 0) * 100) }}%</span>
          </div>
          <div class="defect-row"><span>部位</span><b>{{ d.part }} {{ d.station }}</b></div>
          <div class="defect-row"><span>尺寸</span><b>{{ d.size ? (d.size.lengthMm + 'mm × ' + d.size.widthMm + 'mm') : '—' }}</b></div>
          <div class="defect-row"><span>bbox</span><b>{{ d.bbox ? d.bbox.join(', ') : '—' }}</b></div>
        </div>
      </div>
      <el-empty v-else-if="inferDone && !inferLoading" :image-size="48" description="本次未检出病害（可换裂缝图测试）" />

      <el-collapse v-if="rawInfer" class="raw">
        <el-collapse-item title="原始响应 JSON" name="raw">
          <pre class="json">{{ rawInfer }}</pre>
        </el-collapse-item>
      </el-collapse>
    </div>

    <div class="foot-note">
      说明：当前采用 OpenCV 视觉基线，支持裂缝、渗漏、剥落候选检测；GPU 模型可通过同一接口平滑替换。
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import { fetchAiStatus, runAiInfer } from '@/api/integration'

const loading = ref(false)
const inferLoading = ref(false)
const error = ref('')
const baseUrl = ref('')
const health = reactive({})
const models = ref([])
const active = ref('')
const sample = ref('crack_test.jpg')
const defects = ref([])
const rawInfer = ref('')
const inferDone = ref(false)
const inferMeta = reactive({ detector: '', inferenceMs: '', imageWidth: '', imageHeight: '' })

function pickModels(payload) {
  const p = payload && payload.data ? payload.data : payload
  return {
    models: (p && p.models) || [],
    active: (p && p.active) || '',
  }
}

function pickInfer(res) {
  const list = [res, res && res.data, res && res.data && res.data.data, res && res.data && res.data.data && res.data.data.data]
  return list.find((x) => x && (Array.isArray(x.defects) || x.detector || x.inferenceMs)) || {}
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetchAiStatus()
    const healthData = res.health || {}
    Object.assign(health, healthData)
    const parsed = pickModels(res.models || {})
    models.value = parsed.models
    active.value = parsed.active
    baseUrl.value = res.baseUrl || ''
  } catch (e) {
    error.value = 'AI 服务接口不可用：' + (e.message || e)
  } finally {
    loading.value = false
  }
}

async function runInfer() {
  inferLoading.value = true
  inferDone.value = false
  defects.value = []
  rawInfer.value = ''
  try {
    const res = await runAiInfer({
      taskId: 0,
      imageId: 'ai-service-demo-' + Date.now(),
      imageUrl: '/uploads/' + sample.value,
    })
    const payload = pickInfer(res)
    defects.value = Array.isArray(payload.defects) ? payload.defects : []
    inferMeta.detector = payload.detector || ''
    inferMeta.inferenceMs = payload.inferenceMs || ''
    inferMeta.imageWidth = payload.imageWidth || ''
    inferMeta.imageHeight = payload.imageHeight || ''
    rawInfer.value = JSON.stringify(res, null, 2)
    inferDone.value = true
  } catch (e) {
    error.value = '识别失败：' + (e.message || e)
  } finally {
    inferLoading.value = false
  }
}

onMounted(load)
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
.panel { background: rgba(16, 21, 18,  0.82); border: 1px solid rgba(200, 169, 126, 0.18); border-radius: 12px; padding: 14px 16px; margin-bottom: 14px; }
.panel-head { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px solid var(--line-soft); }
.panel-head h3 { margin: 0; font-family: var(--font-serif); font-size: 18px; font-weight: 500; letter-spacing: .04em; color: var(--ivory); }
.muted { color: var(--stone-2); font-size: 10px; letter-spacing: .04em; }
.test-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.defect-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.defect-card { border: 1px solid var(--line-soft); background: rgba(16, 21, 18, .5); padding: 14px 16px; }
.defect-head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.defect-head b { flex: 1; font-size: 13px; }
.defect-head .conf { color: #7fae9b; font-size: 13px; }
.defect-row { display: flex; justify-content: space-between; font-size: 11px; color: #a8a59a; padding: 3px 0; border-top: 1px dashed rgba(240, 236, 226,  0.16); }
.defect-row b { color: #f0ece2; font-weight: 500; }
.raw { margin-top: 10px; }
.json { max-height: 260px; overflow: auto; background: #080b09; border: 1px solid var(--line-soft); padding: 12px; font-size: 11px; color: var(--stone); }
.foot-note { color: var(--stone-2); font-size: 11px; line-height: 1.8; letter-spacing: .02em; }
:deep(.dark-table) { --el-table-bg-color: transparent; --el-table-tr-bg-color: transparent; --el-table-header-bg-color: rgba(16, 21, 18,  0.8); --el-table-text-color: #dcd5c6; --el-table-header-text-color: #a8a59a; --el-table-border-color: rgba(200, 169, 126, 0.12); }
@media (max-width: 1100px) { .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .defect-grid { grid-template-columns: 1fr; } }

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
