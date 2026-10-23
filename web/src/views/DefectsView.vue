<template>
  <div class="hc-page hc-fade-in">
    <div class="hc-page-head">
      <div>
        <div class="hc-title">病害管理</div>
        <div class="hc-sub">病害台账 · 一处一档 · 人工复核 · 工单生成（复核后列表与详情同步刷新）</div>
      </div>
      <div class="hc-spacer"></div>
      <span class="hc-muted">共 {{ total }} 处病害</span>
    </div>

    <div class="page-kpi-strip">
      <div v-for="item in summaryStats" :key="item.label" class="page-kpi">
        <b>{{ item.value }}<small>{{ item.unit }}</small></b><span>{{ item.label }}</span>
      </div>
    </div>

    <el-card shadow="never">
      <div class="filter-row">
        <label class="filter-label">病害类别</label>
        <el-select v-model="filters.category" placeholder="病害类别" clearable style="width: 170px" @change="handleSearch">
          <el-option v-for="item in categoryOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <label class="filter-label">病害等级</label>
        <el-select v-model="filters.level" placeholder="病害等级" clearable style="width: 150px" @change="handleSearch">
          <el-option v-for="level in levelOptions" :key="level" :label="level + '级'" :value="level" />
        </el-select>
        <label class="filter-label">处置状态</label>
        <el-select v-model="filters.status" placeholder="处置状态" clearable style="width: 150px" @change="handleSearch">
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-button type="primary" @click="handleSearch">
          <el-icon><Search /></el-icon>
          <span>查询</span>
        </el-button>
        <el-button @click="handleReset">重置</el-button>
        <div class="hc-spacer"></div>
        <el-button text :loading="loading" @click="loadDefects">
          <el-icon><Refresh /></el-icon>
          <span>刷新</span>
        </el-button>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-table v-loading="loading" :data="list" @row-click="openDetail">
        <el-table-column prop="code" label="病害编号" width="182" show-overflow-tooltip />
        <el-table-column label="类别" width="130">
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
            <span class="hc-cyan hc-mono">{{ formatConfidence(row.confidence) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag(row.status)" effect="plain">{{ formatDefectStatus(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="foundTime" label="发现时间" min-width="160" />
        <el-table-column label="操作" width="110" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click.stop="openDetail(row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="table-footer">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="size"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="loadDefects"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <!-- 一处一档 -->
    <el-drawer v-model="drawerVisible" title="病害详情 · 一处一档" size="58%" @closed="onDrawerClosed">
      <div v-loading="detailLoading" class="drawer-body">
        <template v-if="detail">
          <div class="detail-top">
            <div class="detail-title">
              <span class="mono">{{ detail.code }}</span>
              <el-tag size="small" :type="levelTag(detail.level)" effect="dark">{{ formatLevel(detail.level) }}</el-tag>
              <el-tag size="small" :type="statusTag(detail.status)" effect="plain">{{ formatDefectStatus(detail.status) }}</el-tag>
            </div>
            <el-image
              class="detail-image"
              :src="detailImage"
              :preview-src-list="[detailImage]"
              fit="cover"
            />
          </div>

          <el-divider content-position="left">基础信息</el-divider>
          <el-descriptions :column="3" border size="small">
            <el-descriptions-item label="类别">{{ formatCategory(detail.category) }}</el-descriptions-item>
            <el-descriptions-item label="等级">{{ formatLevel(detail.level) }}</el-descriptions-item>
            <el-descriptions-item label="状态">{{ formatDefectStatus(detail.status) }}</el-descriptions-item>
            <el-descriptions-item label="部位">{{ detail.part }}</el-descriptions-item>
            <el-descriptions-item label="桩号">{{ detail.station }}</el-descriptions-item>
            <el-descriptions-item label="发现时间">{{ detail.foundTime }}</el-descriptions-item>
            <el-descriptions-item label="置信度">
              <span class="hc-cyan hc-mono">{{ formatConfidence(detail.confidence) }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="量化尺寸">{{ formatSize(detail.size) }}</el-descriptions-item>
            <el-descriptions-item label="关联地标">{{ detail.landmarkId }}</el-descriptions-item>
          </el-descriptions>

          <el-divider content-position="left">三维落点（CGCS2000 / 1985 国家高程基准）</el-divider>
          <el-descriptions :column="3" border size="small">
            <el-descriptions-item label="经度">{{ detail.geo.lon }}</el-descriptions-item>
            <el-descriptions-item label="纬度">{{ detail.geo.lat }}</el-descriptions-item>
            <el-descriptions-item label="高程">{{ detail.geo.elev }} m</el-descriptions-item>
            <el-descriptions-item label="ENU 坐标">
              {{ detail.geo.enu ? detail.geo.enu.join(', ') : '—' }}
            </el-descriptions-item>
            <el-descriptions-item label="法线">
              {{ detail.geo.normal ? detail.geo.normal.join(', ') : '—' }}
            </el-descriptions-item>
            <el-descriptions-item label="贴花参数">
              {{ detail.geo.decal ? detail.geo.decal.width + ' × ' + detail.geo.decal.height + ' m / ' + detail.geo.decal.rotation + ' rad' : '—' }}
            </el-descriptions-item>
          </el-descriptions>

          <div class="ai-advice">
            <el-icon><InfoFilled /></el-icon>
            <span>AI 处置建议：{{ detail.aiAdvice }}</span>
          </div>

          <div class="drawer-actions">
            <template v-if="canReview || canWorkorder">
              <el-button v-if="canReview" type="success" :loading="reviewLoading" @click="handleReview('CONFIRM')">
                <el-icon><Check /></el-icon>
                <span>复核确认</span>
              </el-button>
              <el-button v-if="canReview" type="danger" plain :loading="reviewLoading" @click="handleReview('REJECT')">
                <el-icon><Close /></el-icon>
                <span>复核驳回</span>
              </el-button>
              <el-button v-if="canWorkorder" type="primary" @click="openWorkorder">
                <el-icon><DocumentAdd /></el-icon>
                <span>生成工单</span>
              </el-button>
            </template>
            <el-tag v-else type="info" effect="plain">
              只读角色 · 仅可查看病害详情（复核与工单由工程管理员操作）
            </el-tag>
          </div>
        </template>
      </div>
    </el-drawer>

    <!-- 生成工单 -->
    <HuDialog v-model="workorderVisible" title="生成处置工单" width="480px">
      <el-form ref="workorderFormRef" :model="workorderForm" :rules="workorderRules" label-width="88px">
        <el-form-item label="关联病害">
          <span class="hc-cyan">{{ detail ? detail.code : '—' }}</span>
        </el-form-item>
        <el-form-item label="处置人" prop="assignee">
          <el-input v-model="workorderForm.assignee" placeholder="请输入处置人姓名" maxlength="20" />
        </el-form-item>
        <el-form-item label="完成时限" prop="deadline">
          <el-date-picker
            v-model="workorderForm.deadline"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择完成时限"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="workorderVisible = false">取消</el-button>
        <el-button type="primary" :loading="orderSubmitting" @click="submitWorkorder">确认生成</el-button>
      </template>
    </HuDialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Check, Close, DocumentAdd, InfoFilled, Refresh, Search } from '@element-plus/icons-vue'
import { createWorkorder, fetchDefectDetail, fetchDefects, reviewDefect } from '@/api'
import { getDefectShowcase } from '@/data/defectShowcase'
import { useUserStore } from '@/stores/user'
import { can, PERMISSIONS } from '@/utils/permission'
import {
  CATEGORY_OPTIONS,
  DEFECT_STATUS_OPTIONS,
  DEFECT_STATUS_TAG,
  LEVEL_OPTIONS,
  LEVEL_TAG,
  formatCategory,
  formatConfidence,
  formatDefectStatus,
  formatLevel,
  formatSize
} from '@/utils/dict'

const route = useRoute()
const userStore = useUserStore()
// 复核确认/驳回、生成工单：仅超级管理员与工程管理员
const canReview = computed(() => can(userStore.user, PERMISSIONS.DEFECT_REVIEW))
const canWorkorder = computed(() => can(userStore.user, PERMISSIONS.DEFECT_WORKORDER))
const categoryOptions = CATEGORY_OPTIONS
const levelOptions = LEVEL_OPTIONS
const statusOptions = DEFECT_STATUS_OPTIONS

const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const size = ref(10)
const filters = reactive({ category: '', level: '', status: '' })
const summaryStats = computed(() => [
  { label: '病害总数', value: total.value, unit: '处' },
  { label: '当前结果', value: list.value.length, unit: '处' },
  { label: '待复核', value: list.value.filter((d) => d.status === 'PENDING_REVIEW').length, unit: '处' },
  { label: '待派单', value: list.value.filter((d) => d.status === 'TODO').length, unit: '处' },
  { label: '处理中', value: list.value.filter((d) => d.status === 'PROCESSING').length, unit: '处' },
  { label: '已闭环', value: list.value.filter((d) => d.status === 'CLOSED').length, unit: '处' }
])

const drawerVisible = ref(false)
const detailLoading = ref(false)
const detail = ref(null)
const detailImage = computed(() => (detail.value && (getDefectShowcase(detail.value.id || detail.value.code) || {}).image) || (detail.value && detail.value.imageUrl) || '')
const reviewLoading = ref(false)

const workorderVisible = ref(false)
const workorderFormRef = ref(null)
const orderSubmitting = ref(false)
const workorderForm = reactive({ assignee: '', deadline: '' })
const workorderRules = {
  assignee: [{ required: true, message: '请输入处置人', trigger: 'blur' }],
  deadline: [{ required: true, message: '请选择完成时限', trigger: 'change' }]
}

function levelTag(level) {
  return LEVEL_TAG[level] || 'info'
}
function statusTag(status) {
  return DEFECT_STATUS_TAG[status] || 'info'
}

async function loadDefects() {
  loading.value = true
  try {
    const data = await fetchDefects({
      status: filters.status || undefined,
      category: filters.category || undefined,
      level: filters.level || undefined,
      page: page.value,
      size: size.value
    })
    list.value = data.list || []
    total.value = data.total || 0
  } catch (error) {
    ElMessage.error(error.message || '病害列表加载失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  loadDefects()
}
function handleReset() {
  filters.category = ''
  filters.level = ''
  filters.status = ''
  page.value = 1
  loadDefects()
}
function handleSizeChange() {
  page.value = 1
  loadDefects()
}

async function loadDetail(id) {
  detailLoading.value = true
  try {
    detail.value = await fetchDefectDetail(id)
  } catch (error) {
    ElMessage.error(error.message || '病害详情加载失败')
  } finally {
    detailLoading.value = false
  }
}

async function openDetail(row) {
  drawerVisible.value = true
  await loadDetail(row.id)
}

function onDrawerClosed() {
  detail.value = null
}

async function handleReview(action) {
  if (!canReview.value) {
    ElMessage.warning('当前角色无复核权限（仅超级管理员与工程管理员可复核）')
    return
  }
  if (!detail.value) return
  if (action === 'REJECT') {
    try {
      await ElMessageBox.confirm('驳回后该病害将标记为已闭环（误报/重复），是否继续？', '复核驳回', {
        confirmButtonText: '确认驳回',
        cancelButtonText: '取消',
        type: 'warning'
      })
    } catch (e) {
      return
    }
  }
  reviewLoading.value = true
  try {
    const updated = await reviewDefect(detail.value.id, { action })
    detail.value = updated
    ElMessage.success(action === 'CONFIRM' ? '复核确认成功，病害已进入待派单' : '已驳回该病害')
    await loadDefects()
  } catch (error) {
    ElMessage.error(error.message || '复核操作失败')
  } finally {
    reviewLoading.value = false
  }
}

function openWorkorder() {
  if (!canWorkorder.value) {
    ElMessage.warning('当前角色无生成工单权限（仅超级管理员与工程管理员可操作）')
    return
  }
  workorderForm.assignee = ''
  workorderForm.deadline = ''
  workorderVisible.value = true
}

async function submitWorkorder() {
  const valid = await workorderFormRef.value.validate().catch(() => false)
  if (!valid) return
  if (!detail.value) return
  orderSubmitting.value = true
  try {
    const order = await createWorkorder({
      defectId: detail.value.id,
      assignee: workorderForm.assignee,
      deadline: workorderForm.deadline
    })
    ElMessage.success('处置工单已生成：' + order.code)
    workorderVisible.value = false
    await loadDefects()
  } catch (error) {
    ElMessage.error(error.message || '工单生成失败')
  } finally {
    orderSubmitting.value = false
  }
}

onMounted(async () => {
  await loadDefects()
  const id = route.query.id
  if (id) {
    drawerVisible.value = true
    await loadDetail(id)
  }
})
</script>

<style scoped>
.filter-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.table-footer {
  margin-top: 12px;
}
.drawer-body {
  padding: 2px 2px 18px;
}
.detail-top {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 14px;
  align-items: start;
}
.detail-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  font-size: 14px;
  color: #ece7da;
}
.detail-title .mono {
  font-size: 15px;
  font-weight: 600;
  color: #9fe7f5;
  font-variant-numeric: tabular-nums;
}
.detail-image {
  width: 100%;
  height: 168px;
  border-radius: 8px;
  border: 1px solid rgba(200, 169, 126, 0.18);
  background: #0a0d0b;
}
.ai-advice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 14px;
  padding: 10px 12px;
  border: 1px solid rgba(200, 169, 126, 0.2);
  border-radius: 8px;
  background: rgba(200, 169, 126, 0.05);
  font-size: 12px;
  line-height: 1.7;
  color: #c9c4b8;
}
.ai-advice .el-icon {
  color: #c8a97e;
  margin-top: 2px;
}
.drawer-actions {
  display: flex;
  gap: 10px;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid rgba(200, 169, 126, 0.12);
}
</style>
