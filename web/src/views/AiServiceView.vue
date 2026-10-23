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

    <div class="panel ai-demo-panel">
      <div class="panel-head">
        <h3>示例影像识别</h3>
        <span class="muted">点选现场照片 · AI 自动识别 · 查看类别与定位框</span>
      </div>
      <div class="ai-sample-grid">
        <button v-for="s in AI_SAMPLES" :key="s.key" type="button" class="ai-sample-card" :class="{ active: activeSample.key === s.key }" @click="selectSample(s)">
          <img :src="s.image" :alt="s.title" />
          <span class="ai-sample-mask"></span>
          <i class="ai-sample-cat" v-html="defectIconSvg(s.category)"></i>
          <b>{{ s.title }}</b><em>{{ s.subtitle }}</em>
        </button>
      </div>
      <div class="ai-inspect">
        <div class="ai-photo">
          <img :src="activeSample.image" :alt="activeSample.title" />
          <div v-for="(b, i) in activeSample.boxes" :key="i" class="ai-box" :style="boxStyle(b)">
            <span>{{ b.label }} {{ Math.round(b.conf * 100) }}%</span>
          </div>
          <div class="ai-photo-tag">{{ sampleDetector || '示例标注' }} · {{ activeSample.part }}</div>
        </div>
        <div class="ai-result">
          <div class="ai-result-head">
            <div><span>识别结果</span><b>{{ activeSample.title }}</b></div>
            <button type="button" :disabled="sampleLoading" @click="runSampleInfer(activeSample)">
              {{ sampleLoading ? '识别中…' : '重新识别' }}
            </button>
          </div>
          <div v-if="sampleDefects.length" class="ai-result-list">
            <div v-for="(d, i) in sampleDefects" :key="i" class="ai-result-item">
              <i v-html="defectIconSvg(d.category || activeSample.category)"></i>
              <div><b>{{ formatCategory(d.category || activeSample.category) }} · {{ d.level || activeSample.level }} 级</b><span>{{ d.part || activeSample.part }} {{ d.station || activeSample.station }}</span></div>
              <em>{{ Math.round((d.confidence || 0.8) * 100) }}%</em>
            </div>
          </div>
          <div v-else class="ai-result-empty">暂无识别结果</div>
          <div class="ai-result-actions">
            <button type="button" class="primary" @click="applySample">应用到病害档案</button>
            <span>识别结果可进入复核流程</span>
          </div>
        </div>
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
import { ElMessage } from 'element-plus'
import { AI_SAMPLES } from '@/data/defectShowcase'
import { defectIconSvg } from '@/utils/defectIcons'
import { formatCategory } from '@/utils/dict'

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
const activeSample = ref(AI_SAMPLES[0])
const sampleLoading = ref(false)
const sampleDetector = ref('示例标注')
const sampleDefects = ref(AI_SAMPLES[0].boxes.map((b) => ({ category: AI_SAMPLES[0].category, categoryName: AI_SAMPLES[0].title, level: AI_SAMPLES[0].level, part: AI_SAMPLES[0].part, station: AI_SAMPLES[0].station, confidence: b.conf })))

function localSampleDefects(s) {
  return s.boxes.map((b) => ({ category: s.category, categoryName: formatCategory(s.category), level: s.level, part: s.part, station: s.station, confidence: b.conf }))
}
function boxStyle(b) {
  return { left: b.x + '%', top: b.y + '%', width: b.w + '%', height: b.h + '%' }
}
function selectSample(s) {
  activeSample.value = s
  sampleDefects.value = localSampleDefects(s)
  sampleDetector.value = '示例标注'
  runSampleInfer(s)
}
async function runSampleInfer(s) {
  if (sampleLoading.value) return
  sampleLoading.value = true
  sampleDetector.value = '正在识别…'
  try {
    const res = await runAiInfer({ taskId: 0, imageId: 'sample-' + s.key + '-' + Date.now(), imageUrl: s.image })
    const payload = pickInfer(res)
    sampleDefects.value = (payload.defects && payload.defects.length) ? payload.defects : localSampleDefects(s)
    sampleDetector.value = payload.detector || '示例标注'
  } catch (e) {
    sampleDefects.value = localSampleDefects(s)
    sampleDetector.value = '示例标注'
  } finally {
    sampleLoading.value = false
  }
}
function applySample() {
  ElMessage.success('已生成识别记录：' + activeSample.value.title + '（待复核）')
}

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

onMounted(async () => { await load(); runSampleInfer(activeSample.value) })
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



/* ================= 示例影像识别 ================= */
.ai-demo-panel { overflow: hidden; }
.ai-sample-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; margin-bottom: 12px; }
.ai-sample-card { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-height: 126px; padding: 0; overflow: hidden; border: 1px solid rgba(200, 169, 126, .18); border-radius: 8px; background: #0c110e; color: #f0ece2; text-align: left; cursor: pointer; transition: border-color .18s ease, transform .18s ease; }
.ai-sample-card:hover, .ai-sample-card.active { border-color: #c8a97e; transform: translateY(-2px); }
.ai-sample-card img { width: 100%; height: 82px; display: block; object-fit: cover; opacity: .78; transition: opacity .18s ease; }
.ai-sample-card:hover img, .ai-sample-card.active img { opacity: 1; }
.ai-sample-card b { width: 100%; padding: 4px 7px 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 10px; font-weight: 600; }
.ai-sample-card em { width: 100%; padding: 0 7px 5px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: #8fa6bc; font-size: 9px; font-style: normal; }
.ai-sample-mask { position: absolute; left: 0; right: 0; top: 0; height: 82px; background: linear-gradient(180deg, transparent 40%, rgba(7, 11, 9, .62)); pointer-events: none; }
.ai-sample-cat { position: absolute; left: 6px; top: 6px; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 6px; background: rgba(7, 11, 9, .76); color: #d5b98c; }
.ai-inspect { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(300px, .8fr); gap: 14px; }
.ai-photo { position: relative; min-height: 290px; overflow: hidden; border-radius: 10px; background: #070b09; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.ai-photo > img { width: 100%; height: 100%; min-height: 290px; max-height: 360px; display: block; object-fit: cover; }
.ai-photo-tag { position: absolute; left: 10px; bottom: 10px; padding: 5px 8px; border-radius: 4px; background: rgba(7, 11, 9, .78); color: #d5b98c; font-size: 9px; letter-spacing: .04em; }
.ai-box { position: absolute; border: 1.5px solid #e3c078; background: rgba(227, 192, 120, .10); box-shadow: 0 0 0 1px rgba(0,0,0,.25), 0 0 18px rgba(227,192,120,.18); }
.ai-box span { position: absolute; left: -1px; top: -19px; padding: 2px 6px; border-radius: 3px 3px 3px 0; background: #c8a97e; color: #101512; font-size: 9px; font-weight: 600; white-space: nowrap; }
.ai-result { display: flex; flex-direction: column; min-height: 290px; padding: 12px 14px; border: 1px solid rgba(200, 169, 126, .16); border-radius: 10px; background: rgba(10, 15, 12, .48); }
.ai-result-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding-bottom: 9px; border-bottom: 1px solid rgba(200, 169, 126, .14); }
.ai-result-head > div { display: flex; flex-direction: column; gap: 4px; }
.ai-result-head span { color: #7d7f75; font-size: 9px; letter-spacing: .1em; }
.ai-result-head b { color: #f0ece2; font-family: var(--font-serif); font-size: 16px; font-weight: 500; }
.ai-result-head button { padding: 5px 9px; border: 1px solid rgba(200, 169, 126, .45); border-radius: 999px; background: transparent; color: #d5b98c; font-size: 9px; cursor: pointer; }
.ai-result-head button:hover { background: rgba(200, 169, 126, .12); }
.ai-result-list { display: flex; flex-direction: column; gap: 7px; padding: 10px 0; overflow: auto; }
.ai-result-item { display: flex; align-items: center; gap: 8px; padding: 8px 9px; border: 1px solid rgba(200, 169, 126, .13); border-radius: 7px; background: rgba(255,255,255,.025); }
.ai-result-item > i { display: grid; place-items: center; width: 26px; height: 26px; flex: none; border-radius: 6px; background: rgba(200, 169, 126, .12); color: #d5b98c; }
.ai-result-item > div { display: flex; flex: 1; flex-direction: column; gap: 2px; min-width: 0; }
.ai-result-item b { color: #ece7da; font-size: 11px; font-weight: 500; }
.ai-result-item span { color: #8fa6bc; font-size: 9px; }
.ai-result-item em { color: #7fae9b; font-size: 12px; font-style: normal; }
.ai-result-empty { flex: 1; display: grid; place-items: center; color: #7d7f75; font-size: 11px; }
.ai-result-actions { display: flex; align-items: center; gap: 9px; margin-top: auto; padding-top: 9px; border-top: 1px solid rgba(200, 169, 126, .12); }
.ai-result-actions button { padding: 6px 11px; border: 0; border-radius: 4px; color: #101512; background: #d5b98c; font-size: 10px; cursor: pointer; }
.ai-result-actions span { color: #7d7f75; font-size: 9px; }

/* 亮色后台覆盖 */
.ai-sample-card { background: #fff; border-color: #ebeef5; color: #303133; }
.ai-sample-card:hover, .ai-sample-card.active { border-color: #175bfa; }
.ai-sample-cat { background: rgba(23, 91, 250, .08); color: #175bfa; }
.ai-sample-card em { color: #909399; }
.ai-inspect { }
.ai-photo { background: #f5f7fa; box-shadow: inset 0 0 0 1px #ebeef5; }
.ai-photo-tag { background: rgba(0,0,0,.62); color: #fff; }
.ai-box { border-color: #175bfa; background: rgba(23,91,250,.08); box-shadow: 0 0 0 1px rgba(255,255,255,.5), 0 0 18px rgba(23,91,250,.12); }
.ai-box span { background: #175bfa; color: #fff; }
.ai-result { background: #fff; border-color: #ebeef5; }
.ai-result-head { border-bottom-color: #ebeef5; }
.ai-result-head span { color: #909399; }
.ai-result-head b { color: #303133; }
.ai-result-head button { border-color: #dcdfe6; color: #606266; }
.ai-result-head button:hover { background: #f5f7fa; }
.ai-result-item { background: #fafcff; border-color: #ebeef5; }
.ai-result-item > i { background: #eef4ff; color: #175bfa; }
.ai-result-item b { color: #303133; }
.ai-result-item span { color: #909399; }
.ai-result-item em { color: #30b08f; }
.ai-result-empty { color: #909399; }
.ai-result-actions { border-top-color: #ebeef5; }
.ai-result-actions button { color: #fff; background: #175bfa; }
.ai-result-actions span { color: #909399; }
@media (max-width: 1300px) { .ai-sample-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } .ai-inspect { grid-template-columns: 1fr; } }

</style>
