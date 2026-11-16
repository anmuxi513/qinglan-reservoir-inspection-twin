<template>
  <div class="hc-page hc-fade-in">
    <div class="hc-page-head">
      <div>
        <div class="hc-title">巡检任务</div>
        <div class="hc-sub">任务计划 · 影像采集 · AI 识别 · 人工复核 · 结果入库</div>
      </div>
      <div class="hc-spacer"></div>
      <el-button text :loading="loading" @click="loadTasks">
        <el-icon><Refresh /></el-icon>
        <span>刷新</span>
      </el-button>
      <el-button v-if="canEdit" plain @click="exportPlan"><el-icon><Download /></el-icon><span>导出任务</span></el-button>
      <el-button v-if="canEdit" type="primary" @click="openCreate">
        <el-icon><Plus /></el-icon>
        <span>新建任务</span>
      </el-button>
      <el-tag v-else type="info" effect="plain">只读角色 · 无新建权限</el-tag>
    </div>

    <el-card shadow="never" class="inspection-overview">
      <div class="overview-head">
        <div class="overview-title"><h2>巡检流程</h2><span>从任务计划到结果入库的完整闭环</span></div>
        <div class="overview-summary">
          <div><b>{{ tasks.length }}</b><span>任务总数</span></div>
          <div><b>{{ summaryStats[4].value }}</b><span>影像总数</span></div>
          <div><b>{{ summaryStats[5].value }}</b><span>识别病害</span></div>
          <div><b>{{ tasks.length ? Math.round(summaryStats[2].value / tasks.length * 100) : 0 }}<small>%</small></b><span>任务完成率</span></div>
        </div>
      </div>
      <div class="flow-strip">
        <button v-for="(step, index) in flowSteps" :key="step.key" type="button" class="flow-step" :class="{ active: activeFlow === step.key }" @click="selectFlow(step)">
          <i>{{ String(index + 1).padStart(2, '0') }}</i>
          <div><b>{{ step.label }}</b><span>{{ step.value }}{{ step.unit }}</span><em>{{ step.note }}</em></div>
        </button>
      </div>
    </el-card>

    <el-card shadow="never" class="task-workspace">
      <div class="task-toolbar">
        <div class="task-toolbar-head">
          <div class="task-list-title"><h3>任务列表</h3><span>共 {{ filteredTasks.length }} 项</span></div>
          <div class="quick-tabs">
            <button v-for="tab in quickTabs" :key="tab.value" type="button" :class="{ active: filterStatus === tab.value }" @click="setStatusTab(tab.value)">{{ tab.label }}<em>{{ countTab(tab.value) }}</em></button>
          </div>
          <el-button text :loading="loading" @click="loadTasks"><el-icon><Refresh /></el-icon><span>刷新</span></el-button>
        </div>
        <div class="task-toolbar-filter">
          <el-input v-model="filterName" placeholder="搜索任务名称 / 编号" clearable style="width: 220px">
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-select v-model="filterType" placeholder="全部类型" clearable style="width: 140px">
            <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <el-select v-model="filterAssignee" placeholder="全部负责人" clearable style="width: 140px">
            <el-option v-for="name in assigneeOptions" :key="name" :label="name" :value="name" />
          </el-select>
          <el-button type="primary" @click="loadTasks">查询</el-button>
          <el-button @click="resetFilters">重置</el-button>
          <div class="hc-spacer"></div>
          <span class="toolbar-hint">{{ activeFlow === 'all' ? '展示全部任务' : '当前按流程筛选' }} · 双击任务可查看详情</span>
        </div>
      </div>
      <el-table v-loading="loading" :data="filteredTasks" class="inspection-table" @row-dblclick="openDetail">
        <el-table-column prop="code" label="任务编号" width="132" />
        <el-table-column label="任务名称" min-width="245">
          <template #default="{ row }">
            <div class="task-name-cell">
              <b>{{ row.name }}</b>
              <span><i class="priority-tag" :class="metaOf(row).priorityClass">{{ metaOf(row).priority }}</i><em>{{ metaOf(row).part }}</em></span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="巡检类型" width="112">
          <template #default="{ row }"><el-tag size="small" effect="plain">{{ taskTypeLabel(row.type) }}</el-tag></template>
        </el-table-column>
        <el-table-column label="任务状态" width="98">
          <template #default="{ row }"><el-tag size="small" :type="taskStatusTag(row.status)" effect="dark">{{ taskStatusLabel(row.status) }}</el-tag></template>
        </el-table-column>
        <el-table-column label="执行流程" width="165">
          <template #default="{ row }">
            <div class="task-flow-cell">
              <el-progress :percentage="row.progress || 0" :stroke-width="5" :show-text="false" />
              <span>{{ flowStageLabel(row.status) }}</span>
              <em>{{ row.progress || 0 }}%</em>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="imageCount" label="影像" width="72" align="right" />
        <el-table-column prop="defectCount" label="病害" width="72" align="right" />
        <el-table-column prop="assignee" label="负责人" width="86" />
        <el-table-column prop="planDate" label="计划日期" width="108" />
        <el-table-column label="更新时间" width="150">
          <template #default="{ row }">{{ metaOf(row).updatedAt }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click.stop="openDetail(row)">详情</el-button>
            <el-button text size="small" @click.stop="openTaskAction(row)">处理</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新建任务 -->
    <HuDialog v-model="createVisible" title="新建巡检任务" width="620px" :close-on-click-modal="false">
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
        <el-form-item label="巡检部位" prop="part">
          <el-input v-model="createForm.part" placeholder="如：主坝坝顶 / 上游坝坡 / 溢洪道" maxlength="40" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-radio-group v-model="createForm.priority">
            <el-radio-button label="高">高</el-radio-button>
            <el-radio-button label="中">中</el-radio-button>
            <el-radio-button label="低">低</el-radio-button>
          </el-radio-group>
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
        <el-form-item label="巡检范围">
          <el-input v-model="createForm.range" placeholder="如：坝顶 0+000 ~ 0+520 / 库岸全线" maxlength="80" />
        </el-form-item>
        <el-form-item label="任务备注">
          <el-input v-model="createForm.remark" type="textarea" :rows="2" placeholder="补充巡检要求、注意事项" maxlength="120" show-word-limit />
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
          <el-descriptions :column="3" border size="small" class="task-desc">
            <el-descriptions-item label="任务编号">{{ currentTask.code }}</el-descriptions-item>
            <el-descriptions-item label="任务名称">{{ currentTask.name }}</el-descriptions-item>
            <el-descriptions-item label="任务类型">{{ taskTypeLabel(currentTask.type) }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag size="small" :type="taskStatusTag(currentTask.status)" effect="dark">{{ taskStatusLabel(currentTask.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="负责人">{{ currentTask.assignee }}</el-descriptions-item>
            <el-descriptions-item label="计划日期">{{ currentTask.planDate }}</el-descriptions-item>
            <el-descriptions-item label="巡检部位">{{ metaOf(currentTask).part }}</el-descriptions-item>
            <el-descriptions-item label="优先级"><el-tag size="small" :type="metaOf(currentTask).priority === '高' ? 'danger' : metaOf(currentTask).priority === '低' ? 'info' : 'warning'" effect="plain">{{ metaOf(currentTask).priority }}</el-tag></el-descriptions-item>
            <el-descriptions-item label="巡检范围">{{ metaOf(currentTask).range }}</el-descriptions-item>
            <el-descriptions-item label="影像数">{{ detail.images.length }}</el-descriptions-item>
            <el-descriptions-item label="病害数">{{ detail.defects.length }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ metaOf(currentTask).updatedAt }}</el-descriptions-item>
          </el-descriptions>

          <div class="detail-flow">
            <div class="detail-flow-head"><span>任务执行流程</span><em>当前阶段：{{ flowStageLabel(currentTask.status) }}</em></div>
            <el-steps :active="detailStep" finish-status="success" align-center>
              <el-step title="任务创建" description="计划与派发" />
              <el-step title="影像采集" description="上传现场影像" />
              <el-step title="AI 识别" description="自动识别病害" />
              <el-step title="人工复核" description="确认识别结果" />
              <el-step title="结果入库" description="进入病害台账" />
            </el-steps>
          </div>

          <div class="inspection-metrics">
            <div><span>影像总数</span><b>{{ detail.images.length }}<small>张</small></b><em>已上传</em></div>
            <div><span>已识别</span><b class="ok">{{ recognizedCount }}<small>张</small></b><em>AI 处理完成</em></div>
            <div><span>待识别</span><b class="gold">{{ pendingImageCount }}<small>张</small></b><em>等待处理</em></div>
            <div><span>识别病害</span><b class="warn">{{ detail.defects.length }}<small>处</small></b><em>自动入库</em></div>
          </div>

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
            <div v-if="categoryBars.length" class="category-bars"><div v-for="bar in categoryBars" :key="bar.name"><span>{{ bar.name }}</span><div><i :style="{ width: bar.pct + '%' }"></i></div><b>{{ bar.value }}</b></div></div>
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

          <div class="detail-section">
            <div class="section-head"><span class="section-title">任务操作记录</span><div class="hc-spacer"></div><span class="hc-muted" style="font-size:11px">流程留痕</span></div>
            <div class="inspection-timeline">
              <div v-for="(item, index) in detailTimeline" :key="index" class="inspection-timeline-item" :class="item.type">
                <i></i>
                <div><b>{{ item.title }}</b><p>{{ item.desc }}</p><em>{{ item.time }}</em></div>
              </div>
              <div v-if="!detailTimeline.length" class="hc-muted" style="font-size:12px">暂无操作记录</div>
            </div>
          </div>

          <div v-if="canEdit" class="drawer-actions">
            <el-button @click="mockAction('已提交人工复核（原型演示）')">提交复核</el-button>
            <el-button type="primary" @click="mockAction('任务已标记完成（原型演示）')">标记任务完成</el-button>
          </div>
        </template>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Plus, Refresh, Search, Upload, VideoPlay } from '@element-plus/icons-vue'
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
const filterType = ref('')
const filterAssignee = ref('')
const activeFlow = ref('all')
const statusOptions = Object.entries(TASK_STATUS_MAP).map(([value, label]) => ({ value, label }))
const typeOptions = computed(() => Array.from(new Set(tasks.value.map((t) => t.type).filter(Boolean))).map((value) => ({ value, label: taskTypeLabel(value) })))
const assigneeOptions = computed(() => Array.from(new Set(tasks.value.map((t) => t.assignee).filter(Boolean))))
const quickTabs = [
  { label: '全部', value: '' },
  { label: '待执行', value: 'PENDING' },
  { label: '待复核', value: 'REVIEWING' },
  { label: '已完成', value: 'DONE' }
]
function countTab(value) {
  if (!value) return tasks.value.length
  return tasks.value.filter((t) => t.status === value || (value === 'DONE' && t.status === 'COMPLETED')).length
}
function setStatusTab(value) {
  filterStatus.value = value
  activeFlow.value = 'all'
}
const filteredTasks = computed(() => tasks.value.filter((task) => {
  const keyword = filterName.value.trim()
  const nameHit = !keyword || (String(task.name || '') + String(task.code || '')).includes(keyword)
  const typeHit = !filterType.value || task.type === filterType.value
  const statusHit = !filterStatus.value || task.status === filterStatus.value || (filterStatus.value === 'DONE' && task.status === 'COMPLETED')
  const assigneeHit = !filterAssignee.value || task.assignee === filterAssignee.value
  return nameHit && typeHit && statusHit && assigneeHit && flowMatch(task)
}))
const summaryStats = computed(() => {
  const done = tasks.value.filter((t) => ['DONE', 'COMPLETED'].includes(t.status)).length
  const review = tasks.value.filter((t) => t.status === 'REVIEWING').length
  const doing = tasks.value.filter((t) => ['PROCESSING', 'REVIEWING'].includes(t.status)).length
  const images = tasks.value.reduce((sum, t) => sum + (t.imageCount || 0), 0)
  const defectCount = tasks.value.reduce((sum, t) => sum + (t.defectCount || 0), 0)
  return [
    { label: '任务总数', value: tasks.value.length, unit: '项', note: '全部巡检任务' },
    { label: '进行中', value: doing, unit: '项', note: '采集 / 识别 / 复核' },
    { label: '已完成', value: done, unit: '项', note: '已完成入库' },
    { label: '待复核', value: review, unit: '项', note: '等待人工确认' },
    { label: '影像总数', value: images, unit: '张', note: '已上传影像' },
    { label: '病害总数', value: defectCount, unit: '处', note: '识别入库病害' }
  ]
})
const TASK_META = {
  'TK-2026-004': { part: '尾坑水库库岸', priority: '高', updatedAt: '2026-11-08 10:20', range: '库岸 WK0+000 ~ WK0+520' },
  'TK-2026-003': { part: '溢洪道', priority: '中', updatedAt: '2026-10-25 09:10', range: '溢洪道全线' },
  'TK-2026-002': { part: '坝顶与下游坡', priority: '中', updatedAt: '2026-10-20 17:40', range: '坝顶 K0+000 ~ K0+520' },
  'TK-2026-001': { part: '坝体', priority: '低', updatedAt: '2026-10-18 18:00', range: '主坝坝体全范围' }
}
function metaOf(task) {
  const meta = TASK_META[task.code] || {}
  const priority = meta.priority || '中'
  return {
    part: meta.part || '坝体',
    priority,
    priorityClass: priority === '高' ? 'high' : priority === '低' ? 'low' : 'mid',
    updatedAt: meta.updatedAt || task.createTime || task.planDate || '—',
    range: meta.range || '按任务范围执行'
  }
}
function flowMatch(task) {
  if (activeFlow.value === 'all') return true
  if (activeFlow.value === 'plan') return ['PENDING', 'ASSIGNED'].includes(task.status)
  if (activeFlow.value === 'collect') return (task.imageCount || 0) > 0
  if (activeFlow.value === 'ai') return (task.imageCount || 0) > 0 && task.status !== 'PENDING'
  if (activeFlow.value === 'review') return task.status === 'REVIEWING'
  if (activeFlow.value === 'done') return ['DONE', 'COMPLETED'].includes(task.status)
  return true
}
function flowStageLabel(status) {
  if (status === 'PENDING') return '待执行'
  if (status === 'ASSIGNED') return '已派发'
  if (status === 'PROCESSING') return '影像采集中'
  if (status === 'REVIEWING') return 'AI 待复核'
  if (['DONE', 'COMPLETED'].includes(status)) return '结果已入库'
  if (status === 'CANCELED') return '已取消'
  return '执行中'
}
const flowSteps = computed(() => {
  const plan = tasks.value.filter((t) => ['PENDING', 'ASSIGNED'].includes(t.status)).length
  const images = tasks.value.reduce((sum, t) => sum + (t.imageCount || 0), 0)
  const ai = tasks.value.filter((t) => (t.imageCount || 0) > 0 && t.status !== 'PENDING').length
  const review = tasks.value.filter((t) => t.status === 'REVIEWING').length
  const done = tasks.value.filter((t) => ['DONE', 'COMPLETED'].includes(t.status)).length
  return [
    { key: 'plan', label: '任务计划', value: plan, unit: ' 项', note: '待执行 / 已派发' },
    { key: 'collect', label: '影像采集', value: images, unit: ' 张', note: '已上传影像' },
    { key: 'ai', label: 'AI 识别', value: ai, unit: ' 项', note: '已识别任务' },
    { key: 'review', label: '人工复核', value: review, unit: ' 项', note: '待复核任务' },
    { key: 'done', label: '结果入库', value: done, unit: ' 项', note: '已完成任务' }
  ]
})
function selectFlow(step) {
  activeFlow.value = activeFlow.value === step.key ? 'all' : step.key
}
function resetFilters() {
  filterName.value = ''
  filterType.value = ''
  filterStatus.value = ''
  filterAssignee.value = ''
  activeFlow.value = 'all'
  loadTasks()
}
function exportPlan() {
  ElMessage.success('巡检任务计划已导出（前端原型演示）')
}
function openTaskAction(row) {
  openDetail(row)
}
function mockAction(message) {
  ElMessage.success(message)
}

// 新建任务 / 上传影像 / 开始识别：仅超管、工程管理员、巡检员可操作
const canEdit = computed(() => can(userStore.user, PERMISSIONS.INSPECTION_CREATE))
const createVisible = ref(false)
const submitting = ref(false)
const createFormRef = ref(null)
const createForm = reactive({ name: '', type: 'DRONE', assignee: '', planDate: '', part: '', priority: '中', range: '', remark: '' })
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
const recognizedCount = computed(() => detail.images.filter((img) => img.status === 'RECOGNIZED').length)
const pendingImageCount = computed(() => detail.images.filter((img) => img.status !== 'RECOGNIZED').length)
const detailStep = computed(() => {
  if (!currentTask.value) return 0
  const status = currentTask.value.status
  if (['DONE', 'COMPLETED'].includes(status)) return 5
  if (status === 'REVIEWING') return 3
  if (status === 'PROCESSING') return detail.images.length ? 2 : 1
  if (detail.images.length) return 1
  return 0
})
const categoryBars = computed(() => {
  const map = {}
  detail.defects.forEach((d) => { const name = d.categoryName || formatCategory(d.category); map[name] = (map[name] || 0) + 1 })
  const list = Object.entries(map).map(([name, value]) => ({ name, value }))
  const max = Math.max(1, ...list.map((i) => i.value))
  return list.map((i) => ({ ...i, pct: Math.round((i.value / max) * 100) }))
})
const detailTimeline = computed(() => {
  const task = currentTask.value
  if (!task) return []
  const items = [{ title: '任务创建', desc: task.assignee + ' 创建巡检任务，计划 ' + (task.planDate || '待定'), time: task.createTime || '—', type: 'done' }]
  if (detail.images.length) items.push({ title: '影像采集', desc: '已上传 ' + detail.images.length + ' 张影像，其中 ' + recognizedCount.value + ' 张已完成识别', time: task.planDate || '—', type: 'done' })
  if (job.value) items.push({ title: 'AI 识别', desc: 'AI 识别任务 ' + job.value.id + '，已识别病害 ' + (job.value.defectCount || 0) + ' 处', time: '进行中', type: job.value.status === 'DONE' ? 'done' : 'active' })
  if (['REVIEWING', 'DONE', 'COMPLETED'].includes(task.status)) items.push({ title: '人工复核', desc: task.status === 'REVIEWING' ? '等待工程管理员复核识别结果' : '复核完成，识别结果已进入病害台账', time: task.status === 'REVIEWING' ? '待处理' : '已完成', type: task.status === 'REVIEWING' ? 'active' : 'done' })
  if (['DONE', 'COMPLETED'].includes(task.status)) items.push({ title: '结果入库', desc: '任务完成，病害结果已同步病害管理', time: task.planDate || '—', type: 'done' })
  return items
})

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
  createForm.part = ''
  createForm.priority = '中'
  createForm.range = ''
  createForm.remark = ''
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

/* ===== 巡检流程与详情增强 ===== */
.flow-card { margin-bottom: 14px; border: 1px solid var(--el-border-color-lighter); background: linear-gradient(135deg, var(--el-bg-color), var(--el-fill-color-lighter)); }
.flow-card :deep(.el-card__body) { padding: 0; }
.flow-strip { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); }
.flow-step { position: relative; display: flex; align-items: center; gap: 10px; min-height: 70px; padding: 12px 16px; border: 0; border-right: 1px solid var(--el-border-color-lighter); background: transparent; text-align: left; cursor: pointer; transition: background .18s ease; }
.flow-step:last-child { border-right: 0; }
.flow-step:hover, .flow-step.active { background: var(--el-color-primary-light-9); }
.flow-step.active::after { content: ''; position: absolute; left: 16px; right: 16px; bottom: 0; height: 2px; border-radius: 2px 2px 0 0; background: var(--el-color-primary); }
.flow-step > i { display: grid; place-items: center; flex: none; width: 26px; height: 26px; border-radius: 50%; color: var(--el-color-primary); background: var(--el-color-primary-light-8); font-size: 12px; font-style: normal; font-weight: 600; }
.flow-step.active > i { color: #fff; background: var(--el-color-primary); }
.flow-step > div { min-width: 0; }
.flow-step b { display: block; color: var(--el-text-color-primary); font-size: 13px; font-weight: 600; }
.flow-step span { display: inline-block; margin-top: 3px; color: var(--el-color-primary); font-size: 15px; font-weight: 600; }
.flow-step em { display: block; margin-top: 1px; color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.inspection-kpi .kpi-note { display: block; margin-top: 2px; color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; }
.task-name-cell { min-width: 0; }
.task-name-cell b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--el-text-color-primary); font-size: 13px; font-weight: 500; }
.task-name-cell span { display: flex; align-items: center; gap: 6px; margin-top: 3px; }
.task-name-cell em { color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; }
.priority-tag { display: inline-block; padding: 1px 5px; border-radius: 3px; font-size: 9px; font-style: normal; }
.priority-tag.high { color: #c95454; background: #fdeeee; }
.priority-tag.mid { color: #b88230; background: #fdf3e3; }
.priority-tag.low { color: #4b7b9a; background: #eef6fb; }
.task-flow-cell { display: flex; align-items: center; gap: 6px; }
.task-flow-cell .el-progress { flex: 1; min-width: 45px; }
.task-flow-cell span { flex: none; color: var(--el-text-color-secondary); font-size: 10px; white-space: nowrap; }
.task-flow-cell em { flex: none; width: 28px; color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; text-align: right; }
.detail-flow { margin-top: 18px; padding: 14px 16px 10px; border: 1px solid var(--el-border-color-lighter); border-radius: 8px; background: var(--el-fill-color-lighter); }
.detail-flow-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.detail-flow-head span { color: var(--el-text-color-primary); font-size: 13px; font-weight: 600; }
.detail-flow-head em { color: var(--el-text-color-secondary); font-size: 11px; font-style: normal; }
.detail-flow :deep(.el-step__title) { font-size: 11px; }
.detail-flow :deep(.el-step__description) { font-size: 9px; }
.inspection-metrics { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 14px; }
.inspection-metrics > div { padding: 9px 11px; border: 1px solid var(--el-border-color-lighter); border-radius: 7px; background: var(--el-bg-color); }
.inspection-metrics span { display: block; color: var(--el-text-color-secondary); font-size: 10px; }
.inspection-metrics b { display: block; margin-top: 2px; color: var(--el-text-color-primary); font-size: 19px; font-weight: 600; }
.inspection-metrics b small { margin-left: 2px; color: var(--el-text-color-placeholder); font-size: 10px; font-weight: 400; }
.inspection-metrics b.ok { color: #2f8a67; }
.inspection-metrics b.gold { color: #b88230; }
.inspection-metrics b.warn { color: #c95454; }
.inspection-metrics em { display: block; margin-top: 1px; color: var(--el-text-color-placeholder); font-size: 9px; font-style: normal; }
.category-bars { display: flex; flex-direction: column; gap: 6px; margin: 6px 0 12px; padding: 9px 11px; border-radius: 6px; background: var(--el-fill-color-lighter); }
.category-bars > div { display: flex; align-items: center; gap: 8px; }
.category-bars span { width: 105px; flex: none; color: var(--el-text-color-secondary); font-size: 10px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.category-bars > div > div { flex: 1; height: 5px; overflow: hidden; border-radius: 99px; background: var(--el-fill-color); }
.category-bars i { display: block; height: 100%; border-radius: inherit; background: #3d7fe8; }
.category-bars b { width: 20px; flex: none; color: var(--el-text-color-primary); font-size: 10px; font-weight: 500; text-align: right; }
.inspection-timeline { display: flex; flex-direction: column; padding-left: 3px; }
.inspection-timeline-item { position: relative; display: flex; gap: 10px; padding: 0 0 12px 14px; }
.inspection-timeline-item::before { content: ''; position: absolute; left: 4px; top: 5px; bottom: -1px; width: 1px; background: var(--el-border-color); }
.inspection-timeline-item:last-child::before { display: none; }
.inspection-timeline-item > i { position: absolute; left: 0; top: 4px; width: 7px; height: 7px; border-radius: 50%; background: var(--el-color-primary); box-shadow: 0 0 0 3px var(--el-color-primary-light-9); }
.inspection-timeline-item.active > i { background: #d5a13a; box-shadow: 0 0 0 3px #fdf3e3; }
.inspection-timeline-item b { color: var(--el-text-color-primary); font-size: 11px; font-weight: 600; }
.inspection-timeline-item p { margin: 2px 0; color: var(--el-text-color-regular); font-size: 11px; }
.inspection-timeline-item em { color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; }
.drawer-actions { display: flex; justify-content: flex-end; gap: 8px; padding-top: 8px; margin-top: 6px; }
@media (max-width: 1100px) { .flow-step { padding: 10px 10px; } .flow-step em { display: none; } .inspection-metrics { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 760px) { .flow-strip { grid-template-columns: 1fr; } .flow-step { border-right: 0; border-bottom: 1px solid var(--el-border-color-lighter); min-height: 58px; } .flow-step:last-child { border-bottom: 0; } }

/* ===== 巡检页面紧凑布局 ===== */
.inspection-overview { margin-bottom: 14px; overflow: hidden; border: 1px solid var(--el-border-color-lighter); background: linear-gradient(135deg, var(--el-bg-color), var(--el-fill-color-lighter)); }
.inspection-overview :deep(.el-card__body) { padding: 0; }
.overview-head { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 13px 18px 9px; }
.overview-title h2 { margin: 0; color: var(--el-text-color-primary); font-size: 15px; font-weight: 600; }
.overview-title span { display: block; margin-top: 3px; color: var(--el-text-color-placeholder); font-size: 11px; }
.overview-summary { display: flex; align-items: center; gap: 0; flex: none; }
.overview-summary > div { min-width: 92px; padding: 0 16px; border-left: 1px solid var(--el-border-color-lighter); text-align: right; }
.overview-summary b { display: block; color: var(--el-text-color-primary); font-size: 20px; line-height: 1.1; font-weight: 600; }
.overview-summary b small { margin-left: 1px; color: var(--el-text-color-secondary); font-size: 10px; }
.overview-summary span { display: block; margin-top: 3px; color: var(--el-text-color-placeholder); font-size: 10px; }
.inspection-overview .flow-strip { border-top: 1px solid var(--el-border-color-lighter); }
.inspection-overview .flow-step { min-height: 58px; padding: 9px 14px; }
.inspection-overview .flow-step > i { width: 23px; height: 23px; border-radius: 6px; font-size: 10px; }
.inspection-overview .flow-step b { font-size: 12px; }
.inspection-overview .flow-step span { margin-top: 1px; font-size: 15px; }
.inspection-overview .flow-step em { margin-top: 0; font-size: 9px; }
.task-workspace { overflow: hidden; border: 1px solid var(--el-border-color-lighter); }
.task-workspace :deep(.el-card__body) { padding: 0; }
.task-toolbar { padding: 15px 18px 10px; border-bottom: 1px solid var(--el-border-color-lighter); background: var(--el-bg-color); }
.task-toolbar-head { display: flex; align-items: center; gap: 18px; }
.task-list-title { display: flex; align-items: baseline; gap: 7px; flex: none; }
.task-list-title h3 { margin: 0; color: var(--el-text-color-primary); font-size: 15px; font-weight: 600; }
.task-list-title span { color: var(--el-text-color-placeholder); font-size: 11px; }
.quick-tabs { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 7px; background: var(--el-fill-color-lighter); }
.quick-tabs button { display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 10px; border: 0; border-radius: 5px; color: var(--el-text-color-secondary); background: transparent; font-size: 11px; cursor: pointer; transition: .15s ease; }
.quick-tabs button:hover { color: var(--el-color-primary); }
.quick-tabs button.active { color: var(--el-color-primary); background: var(--el-bg-color); box-shadow: 0 1px 3px rgba(20,40,70,.1); font-weight: 600; }
.quick-tabs button em { min-width: 14px; padding: 0 4px; border-radius: 99px; color: var(--el-text-color-placeholder); background: var(--el-fill-color); font-size: 9px; font-style: normal; text-align: center; }
.quick-tabs button.active em { color: var(--el-color-primary); background: var(--el-color-primary-light-9); }
.task-toolbar-head > .el-button { margin-left: auto; }
.task-toolbar-filter { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 11px; }
.toolbar-hint { color: var(--el-text-color-placeholder); font-size: 10px; white-space: nowrap; }
.task-workspace :deep(.el-table) { --el-table-border-color: var(--el-border-color-lighter); font-size: 12px; }
.task-workspace :deep(.el-table th.el-table__cell) { height: 40px; background: var(--el-fill-color-lighter); color: var(--el-text-color-secondary); font-size: 11px; font-weight: 500; }
.task-workspace :deep(.el-table td.el-table__cell) { padding: 9px 0; }
.task-workspace :deep(.el-table__row:hover > td.el-table__cell) { background: var(--el-color-primary-light-9); }
@media (max-width: 1150px) { .overview-summary > div { min-width: 72px; padding: 0 10px; } .task-toolbar-head { flex-wrap: wrap; gap: 10px; } .quick-tabs { order: 3; width: 100%; } .toolbar-hint { display: none; } }
@media (max-width: 760px) { .overview-head { align-items: flex-start; flex-direction: column; gap: 10px; } .overview-summary { width: 100%; } .overview-summary > div { flex: 1; padding: 0 8px; text-align: left; } .overview-summary > div:first-child { padding-left: 0; border-left: 0; } }
</style>
