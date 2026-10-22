<template>
  <div class="hc-page hc-fade-in">
    <div class="hc-page-head">
      <div>
        <div class="hc-title">智能巡检</div>
        <div class="hc-sub">任务计划 · 影像采集 · AI 识别 · 结果入库（识别完成后自动刷新任务与病害结果）</div>
      </div>
      <div class="hc-spacer"></div>
      <el-button text :loading="loading" @click="loadTasks">
        <el-icon><Refresh /></el-icon>
        <span>刷新</span>
      </el-button>
      <el-button v-if="canEdit" type="primary" @click="openCreate">
        <el-icon><Plus /></el-icon>
        <span>新建任务</span>
      </el-button>
      <el-tag v-else type="info" effect="plain">只读角色 · 无新建权限</el-tag>
    </div>

    <div class="page-kpi-strip">
      <div v-for="item in summaryStats" :key="item.label" class="page-kpi">
        <b>{{ item.value }}<small>{{ item.unit }}</small></b><span>{{ item.label }}</span>
      </div>
    </div>

    <el-card shadow="never" class="filter-card">
      <div class="filter-row">
        <label class="filter-label">任务名称</label>
        <el-input v-model="filterName" placeholder="请输入任务名称" clearable style="width: 220px" />
        <label class="filter-label">任务状态</label>
        <el-select v-model="filterStatus" placeholder="全部状态" clearable style="width: 160px">
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-button type="primary">搜索</el-button>
        <el-button @click="filterName = ''; filterStatus = ''">重置</el-button>
        <div class="filter-actions"><el-button text :loading="loading" @click="loadTasks">刷新</el-button></div>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-table v-loading="loading" :data="filteredTasks" @row-dblclick="openDetail">
        <el-table-column prop="code" label="任务编号" width="140" />
        <el-table-column prop="name" label="任务名称" min-width="180" show-overflow-tooltip />
        <el-table-column label="类型" width="110">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">{{ taskTypeLabel(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="taskStatusTag(row.status)" effect="dark">{{ taskStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="进度" width="150">
          <template #default="{ row }">
            <div class="progress-cell">
              <el-progress :percentage="row.progress" :stroke-width="6" :show-text="false" />
              <span class="hc-mono">{{ row.progress }}%</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="imageCount" label="影像数" width="90" align="right" />
        <el-table-column prop="defectCount" label="病害数" width="90" align="right" />
        <el-table-column prop="assignee" label="负责人" width="100" />
        <el-table-column prop="planDate" label="计划日期" width="120" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click.stop="openDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新建任务 -->
    <HuDialog v-model="createVisible" title="新建巡检任务" width="520px" :close-on-click-modal="false">
      <el-form ref="createFormRef" :model="createForm" :rules="createRules" label-width="92px">
        <el-form-item label="任务名称" prop="name">
          <el-input v-model="createForm.name" placeholder="如：主坝坝顶月度巡检" maxlength="40" />
        </el-form-item>
        <el-form-item label="巡检类型" prop="type">
          <el-select v-model="createForm.type" style="width: 100%">
            <el-option label="无人机巡检" value="DRONE" />
            <el-option label="人工巡检" value="MANUAL" />
          </el-select>
        </el-form-item>
        <el-form-item label="负责人" prop="assignee">
          <el-input v-model="createForm.assignee" placeholder="请输入负责人姓名" maxlength="20" />
        </el-form-item>
        <el-form-item label="计划日期" prop="planDate">
          <el-date-picker
            v-model="createForm.planDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择计划日期"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitCreate">创建任务</el-button>
      </template>
    </HuDialog>

    <!-- 任务详情 -->
    <el-drawer v-model="detailVisible" title="任务详情" size="62%" @closed="onDetailClosed">
      <div v-loading="detailLoading" class="detail-body">
        <template v-if="currentTask">
          <el-descriptions :column="3" border size="small">
            <el-descriptions-item label="任务编号">{{ currentTask.code }}</el-descriptions-item>
            <el-descriptions-item label="任务名称">{{ currentTask.name }}</el-descriptions-item>
            <el-descriptions-item label="任务类型">{{ taskTypeLabel(currentTask.type) }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag size="small" :type="taskStatusTag(currentTask.status)" effect="dark">{{ taskStatusLabel(currentTask.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="负责人">{{ currentTask.assignee }}</el-descriptions-item>
            <el-descriptions-item label="计划日期">{{ currentTask.planDate }}</el-descriptions-item>
            <el-descriptions-item label="影像数">{{ detail.images.length }}</el-descriptions-item>
            <el-descriptions-item label="病害数">{{ detail.defects.length }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ currentTask.createTime }}</el-descriptions-item>
          </el-descriptions>

          <div class="detail-section">
            <div class="section-head">
              <span class="section-title">影像采集与 AI 识别</span>
              <div class="hc-spacer"></div>
              <template v-if="canEdit">
                <el-upload :http-request="handleUpload" :show-file-list="false" multiple accept="image/*">
                  <el-button size="small" :loading="uploadLoading">
                    <el-icon><Upload /></el-icon>
                    <span>上传影像</span>
                  </el-button>
                </el-upload>
                <el-button size="small" type="primary" :loading="recognizing" @click="startRecognize">
                  <el-icon><VideoPlay /></el-icon>
                  <span>开始识别</span>
                </el-button>
              </template>
              <el-tag v-else type="info" effect="plain" size="small">只读角色 · 仅查看影像与识别结果</el-tag>
            </div>

            <div v-if="job" class="job-progress">
              <div class="job-line">
                <span>AI 识别任务：{{ job.id }}（{{ job.status }}）</span>
                <span class="hc-mono">{{ job.progress }}%</span>
              </div>
              <el-progress
                :percentage="job.progress"
                :stroke-width="8"
                :status="job.status === 'FAILED' ? 'exception' : undefined"
              />
              <div class="job-sub">
                已处理 {{ job.done }} / {{ job.total }} 张影像 · 识别病害 {{ job.defectCount }} 处
              </div>
            </div>

            <div class="image-grid">
              <div v-for="img in detail.images" :key="img.id" class="image-card">
                <el-image :src="img.url" :preview-src-list="[img.url]" fit="cover" class="image-el" />
                <div class="image-name" :title="img.name">{{ img.name }}</div>
                <el-tag size="small" :type="img.status === 'RECOGNIZED' ? 'success' : 'info'" effect="plain">
                  {{ img.status === 'RECOGNIZED' ? '已识别' : '待识别' }}
                </el-tag>
              </div>
              <el-empty v-if="!detail.images.length" description="暂无影像，请先上传" :image-size="56" />
            </div>
          </div>

          <div class="detail-section">
            <div class="section-head">
              <span class="section-title">识别病害结果（{{ detail.defects.length }} 处）</span>
              <div class="hc-spacer"></div>
              <span class="hc-muted" style="font-size: 11px">识别完成后自动入库到病害管理</span>
            </div>
            <el-table :data="detail.defects" size="small">
              <el-table-column prop="code" label="病害编号" width="172" show-overflow-tooltip />
              <el-table-column label="类别" width="120">
                <template #default="{ row }">
                  <el-tag size="small" effect="plain">{{ formatCategory(row.category) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="part" label="部位" width="110" />
              <el-table-column prop="station" label="桩号" width="90" />
              <el-table-column label="等级" width="80">
                <template #default="{ row }">
                  <el-tag size="small" :type="levelTag(row.level)" effect="dark">{{ formatLevel(row.level) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="置信度" width="90">
                <template #default="{ row }">
                  <span class="hc-cyan hc-mono">{{ formatConfidence(row.confidence) }}</span>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="110">
                <template #default="{ row }">
                  <el-tag size="small" :type="defectStatusTag(row.status)" effect="plain">{{ formatDefectStatus(row.status) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="foundTime" label="发现时间" min-width="150" />
            </el-table>
          </div>
        </template>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Refresh, Search, Upload, VideoPlay } from '@element-plus/icons-vue'
import { createTask, fetchAiJob, fetchTaskDetail, fetchTasks, recognizeTask, uploadTaskImages } from '@/api'
import { useUserStore } from '@/stores/user'
import { can, PERMISSIONS } from '@/utils/permission'
import {
  DEFECT_STATUS_TAG,
  LEVEL_TAG,
  TASK_STATUS_MAP,
  TASK_STATUS_TAG,
  TASK_TYPE_MAP,
  formatCategory,
  formatConfidence,
  formatDefectStatus,
  formatLevel
} from '@/utils/dict'

const userStore = useUserStore()
const loading = ref(false)
const tasks = ref([])
const filterName = ref('')
const filterStatus = ref('')
const statusOptions = Object.entries(TASK_STATUS_MAP).map(([value, label]) => ({ value, label }))
const filteredTasks = computed(() => tasks.value.filter((task) => {
  const nameHit = !filterName.value.trim() || String(task.name || '').includes(filterName.value.trim())
  const statusHit = !filterStatus.value || task.status === filterStatus.value
  return nameHit && statusHit
}))
const summaryStats = computed(() => {
  const done = tasks.value.filter((t) => t.status === 'DONE').length
  const review = tasks.value.filter((t) => t.status === 'REVIEWING').length
  const doing = tasks.value.filter((t) => ['PROCESSING', 'REVIEWING'].includes(t.status)).length
  const images = tasks.value.reduce((sum, t) => sum + (t.imageCount || 0), 0)
  const defectCount = tasks.value.reduce((sum, t) => sum + (t.defectCount || 0), 0)
  return [
    { label: '任务总数', value: tasks.value.length, unit: '项' },
    { label: '已完成', value: done, unit: '项' },
    { label: '待复核', value: review, unit: '项' },
    { label: '进行中', value: doing, unit: '项' },
    { label: '影像总数', value: images, unit: '张' },
    { label: '病害总数', value: defectCount, unit: '处' }
  ]
})
// 新建任务 / 上传影像 / 开始识别：仅超管、工程管理员、巡检员可操作
const canEdit = computed(() => can(userStore.user, PERMISSIONS.INSPECTION_CREATE))
const createVisible = ref(false)
const submitting = ref(false)
const createFormRef = ref(null)
const createForm = reactive({ name: '', type: 'DRONE', assignee: '', planDate: '' })
const createRules = {
  name: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择巡检类型', trigger: 'change' }],
  assignee: [{ required: true, message: '请输入负责人', trigger: 'blur' }],
  planDate: [{ required: true, message: '请选择计划日期', trigger: 'change' }]
}

const detailVisible = ref(false)
const detailLoading = ref(false)
const currentTask = ref(null)
const detail = reactive({ images: [], defects: [] })
const uploading = ref(false)
const uploadLoading = ref(false)
const recognizing = ref(false)
const job = ref(null)
let pollTimer = null

function taskTypeLabel(type) {
  return TASK_TYPE_MAP[type] || type || '—'
}
function taskStatusLabel(status) {
  return TASK_STATUS_MAP[status] || status || '—'
}
function taskStatusTag(status) {
  return TASK_STATUS_TAG[status] || 'info'
}
function levelTag(level) {
  return LEVEL_TAG[level] || 'info'
}
function defectStatusTag(status) {
  return DEFECT_STATUS_TAG[status] || 'info'
}

async function loadTasks() {
  loading.value = true
  try {
    tasks.value = await fetchTasks()
  } catch (error) {
    ElMessage.error(error.message || '任务列表加载失败')
  } finally {
    loading.value = false
  }
}

function openCreate() {
  if (!canEdit.value) {
    ElMessage.warning('当前角色为只读，无新建任务权限')
    return
  }
  createForm.name = ''
  createForm.type = 'DRONE'
  createForm.assignee = ''
  createForm.planDate = ''
  createVisible.value = true
}

async function submitCreate() {
  const valid = await createFormRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    await createTask({ name: createForm.name, type: createForm.type, assignee: createForm.assignee, planDate: createForm.planDate })
    ElMessage.success('巡检任务已创建')
    createVisible.value = false
    await loadTasks()
  } catch (error) {
    ElMessage.error(error.message || '创建任务失败')
  } finally {
    submitting.value = false
  }
}

async function loadDetail(id) {
  detailLoading.value = true
  try {
    const data = await fetchTaskDetail(id)
    currentTask.value = data.task
    detail.images = data.images || []
    detail.defects = data.defects || []
  } catch (error) {
    ElMessage.error(error.message || '任务详情加载失败')
  } finally {
    detailLoading.value = false
  }
}

async function openDetail(row) {
  stopPolling()
  job.value = null
  detailVisible.value = true
  await loadDetail(row.id)
}

async function handleUpload(options) {
  const { file, onSuccess, onError } = options
  if (!canEdit.value) {
    ElMessage.warning('当前角色为只读，无影像上传权限')
    if (onError) onError(new Error('no permission'))
    return
  }
  if (!currentTask.value) return
  uploadLoading.value = true
  try {
    const uploaded = await uploadTaskImages(currentTask.value.id, [file])
    detail.images = uploaded.concat(detail.images)
    currentTask.value.imageCount = detail.images.length
    onSuccess(uploaded)
    ElMessage.success('影像上传成功：' + uploaded.length + ' 张')
    await loadTasks()
  } catch (error) {
    onError(error)
    ElMessage.error(error.message || '影像上传失败')
  } finally {
    uploadLoading.value = false
  }
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

function startPolling(jobId) {
  stopPolling()
  pollTimer = setInterval(async () => {
    try {
      const data = await fetchAiJob(jobId)
      job.value = data
      if (data.status === 'DONE') {
        stopPolling()
        ElMessage.success('AI 识别完成：识别病害 ' + data.defectCount + ' 处')
        await loadTasks()
        if (currentTask.value) await loadDetail(currentTask.value.id)
      } else if (data.status === 'FAILED') {
        stopPolling()
        ElMessage.error('AI 识别任务失败，请重试或联系算法工程师')
      }
    } catch (error) {
      stopPolling()
      ElMessage.error(error.message || '识别任务查询失败')
    }
  }, 1000)
}

async function startRecognize() {
  if (!canEdit.value) {
    ElMessage.warning('当前角色为只读，无 AI 识别操作权限')
    return
  }
  if (!currentTask.value) return
  recognizing.value = true
  try {
    const data = await recognizeTask(currentTask.value.id)
    job.value = { id: data.jobId, status: data.status || 'PROCESSING', progress: 0, total: 0, done: 0, defectCount: 0 }
    ElMessage.info('已提交 AI 识别任务：' + data.jobId)
    startPolling(data.jobId)
  } catch (error) {
    ElMessage.error(error.message || '提交识别任务失败')
  } finally {
    recognizing.value = false
  }
}

function onDetailClosed() {
  stopPolling()
  job.value = null
  currentTask.value = null
  detail.images = []
  detail.defects = []
}

onMounted(() => {
  loadTasks()
})
onBeforeUnmount(() => {
  stopPolling()
})
</script>

<style scoped>
.progress-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}
.progress-cell .el-progress {
  flex: 1;
  min-width: 70px;
}
.progress-cell span {
  width: 34px;
  font-size: 11px;
  color: #9a9a8e;
}
.detail-body {
  padding: 2px 2px 20px;
}
.detail-section {
  margin-top: 18px;
}
.section-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #f0ece2;
  display: flex;
  align-items: center;
  gap: 8px;
}
.section-title::before {
  content: "";
  width: 3px;
  height: 12px;
  border-radius: 2px;
  background: linear-gradient(180deg, #c8a97e, rgba(200, 169, 126, 0.12));
}
.job-progress {
  padding: 12px 14px;
  margin-bottom: 14px;
  border: 1px solid rgba(200, 169, 126, 0.2);
  border-radius: 8px;
  background: rgba(200, 169, 126, 0.05);
}
.job-line {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #c9c4b8;
  margin-bottom: 8px;
}
.job-sub {
  margin-top: 8px;
  font-size: 11px;
  color: #9a9a8e;
}
.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
}
.image-card {
  border: 1px solid rgba(200, 169, 126, 0.14);
  border-radius: 8px;
  background: rgba(10, 13, 11, 0.42);
  padding: 7px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.image-el {
  width: 100%;
  height: 92px;
  border-radius: 5px;
  background: #0a0d0b;
}
.image-name {
  font-size: 10px;
  color: #9a9a8e;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
