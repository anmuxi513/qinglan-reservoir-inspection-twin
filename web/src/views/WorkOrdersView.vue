<template>
  <div class="hc-page hc-fade-in">
    <div class="hc-page-head">
      <div>
        <div class="hc-title">工单管理</div>
        <div class="hc-sub">病害处置工单 · 派发 · 跟踪 · 督办 · 闭环（前端原型演示）</div>
      </div>
      <div class="hc-spacer"></div>
      <el-button text @click="refreshDemo"><el-icon><Refresh /></el-icon><span>刷新</span></el-button>
      <el-button type="primary" @click="createVisible = true"><el-icon><Plus /></el-icon><span>新建工单</span></el-button>
    </div>

    <div class="wo-stats">
      <div v-for="item in statCards" :key="item.label" class="wo-stat" :class="item.tone">
        <div class="wo-stat-icon"><el-icon><component :is="item.icon" /></el-icon></div>
        <div class="wo-stat-main"><span>{{ item.label }}</span><b>{{ item.value }}<small>{{ item.unit }}</small></b></div>
        <div class="wo-stat-note">{{ item.note }}</div>
      </div>
    </div>

    <el-card shadow="never" class="wo-filter-card">
      <div class="filter-row">
        <label class="filter-label">工单状态</label>
        <el-select v-model="filters.status" placeholder="全部状态" clearable style="width: 150px">
          <el-option v-for="(label, value) in statusMap" :key="value" :label="label" :value="value" />
        </el-select>
        <label class="filter-label">病害等级</label>
        <el-select v-model="filters.level" placeholder="全部等级" clearable style="width: 140px">
          <el-option v-for="level in ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ']" :key="level" :label="level + ' 级'" :value="level" />
        </el-select>
        <label class="filter-label">处置人</label>
        <el-select v-model="filters.assignee" placeholder="全部处置人" clearable style="width: 150px">
          <el-option v-for="name in assignees" :key="name" :label="name" :value="name" />
        </el-select>
        <el-input v-model="filters.keyword" placeholder="搜索工单号 / 病害编号" clearable style="width: 240px">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-button type="primary" @click="applyFilter">查询</el-button>
        <el-button @click="resetFilter">重置</el-button>
        <div class="hc-spacer"></div>
        <span class="hc-muted">共 {{ filteredOrders.length }} 条工单 · 超期自动标红</span>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-table :data="filteredOrders" row-key="id" @row-dblclick="openDetail">
        <el-table-column prop="code" label="工单编号" width="168" show-overflow-tooltip />
        <el-table-column prop="defectCode" label="关联病害" width="168" show-overflow-tooltip />
        <el-table-column label="病害类别" width="116">
          <template #default="{ row }"><el-tag size="small" effect="plain">{{ row.category }}</el-tag></template>
        </el-table-column>
        <el-table-column label="等级" width="62">
          <template #default="{ row }"><el-tag size="small" :type="levelTag(row.level)" effect="dark">{{ row.level }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="part" label="处置部位" min-width="138" show-overflow-tooltip />
        <el-table-column prop="assignee" label="处置人" width="88" />
        <el-table-column prop="deadline" label="整改期限" width="108" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }"><el-tag size="small" :type="statusTag(row.status)" effect="plain">{{ statusMap[row.status] }}</el-tag></template>
        </el-table-column>
        <el-table-column label="进度" width="128">
          <template #default="{ row }">
            <div class="wo-progress"><div class="wo-progress-bar"><i :style="{ width: row.progress + '%' }"></i></div><span>{{ row.progress }}%</span></div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click.stop="openDetail(row)">详情</el-button>
            <el-button text size="small" @click.stop="remind(row)">督办</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-drawer v-model="detailVisible" title="工单详情" size="48%" @closed="detail = null">
      <div v-if="detail" class="wo-detail">
        <div class="wo-detail-head">
          <div><b>{{ detail.code }}</b><span>{{ detail.defectCode }}</span></div>
          <el-tag :type="statusTag(detail.status)" effect="dark">{{ statusMap[detail.status] }}</el-tag>
        </div>
        <div class="wo-detail-grid">
          <div><span>关联病害</span><b>{{ detail.defectCode }}</b></div>
          <div><span>病害类别</span><b>{{ detail.category }}</b></div>
          <div><span>风险等级</span><b>{{ detail.level }} 级</b></div>
          <div><span>处置部位</span><b>{{ detail.part }}</b></div>
          <div><span>处置人</span><b>{{ detail.assignee }}</b></div>
          <div><span>整改期限</span><b>{{ detail.deadline }}</b></div>
          <div><span>来源</span><b>{{ detail.source }}</b></div>
          <div><span>当前进度</span><b>{{ detail.progress }}%</b></div>
        </div>
        <div class="wo-section-title">处置要求</div>
        <p class="wo-text">{{ detail.requirement }}</p>
        <div class="wo-section-title">流转记录</div>
        <div class="wo-timeline">
          <div v-for="(item, index) in detail.timeline" :key="index" class="wo-timeline-item">
            <i></i><div><b>{{ item.title }}</b><p>{{ item.desc }}</p><em>{{ item.time }} · {{ item.operator }}</em></div>
          </div>
        </div>
        <div class="wo-detail-actions">
          <el-button @click="detailVisible = false">关闭</el-button>
          <el-button type="primary" @click="remind(detail)">发送督办提醒</el-button>
        </div>
      </div>
    </el-drawer>

    <HuDialog v-model="createVisible" title="新建处置工单" width="520px">
      <el-form label-width="88px">
        <el-form-item label="关联病害"><el-input placeholder="请选择病害编号（原型演示）" /></el-form-item>
        <el-form-item label="处置人"><el-input placeholder="请输入处置人" /></el-form-item>
        <el-form-item label="整改期限"><el-date-picker type="date" placeholder="选择日期" style="width:100%" /></el-form-item>
        <el-form-item label="处置要求"><el-input type="textarea" :rows="3" placeholder="填写处置要求" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" @click="createDemo">创建工单</el-button>
      </template>
    </HuDialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { CircleCheck, Clock, Plus, Refresh, Search, Tickets, Warning } from '@element-plus/icons-vue'
import HuDialog from '@/components/HuDialog.vue'

const statusMap = { PENDING: '待派单', PROCESSING: '处理中', OVERDUE: '已逾期', DONE: '待复核', CLOSED: '已闭环' }
const levelTag = (level) => ({ 'Ⅰ': 'danger', 'Ⅱ': 'warning', 'Ⅲ': 'primary', 'Ⅳ': 'info' }[level] || 'info')
const statusTag = (status) => ({ PENDING: 'warning', PROCESSING: 'primary', OVERDUE: 'danger', DONE: 'success', CLOSED: 'info' }[status] || 'info')
const assignees = ['陈工', '张巡检', '李工', '王工', '赵班长']
const filters = reactive({ status: '', level: '', assignee: '', keyword: '' })
const applied = reactive({ status: '', level: '', assignee: '', keyword: '' })
const createVisible = ref(false)
const detailVisible = ref(false)
const detail = ref(null)

const orders = ref([
  { id: 1, code: 'WO-WK-2026-0018', defectCode: 'WKSK-SL-2026-9009', category: '护坡塌陷/冲沟', level: 'Ⅱ', part: '库岸护坡 WK0+020', assignee: '陈工', deadline: '2026-11-18', status: 'PROCESSING', progress: 65, source: '病害复核', requirement: '清理护坡冲刷松散体，按反滤层要求回填并恢复坡面，完成后提交处理前后对比照片。', timeline: [{ title: '工单创建', desc: '由病害复核确认后自动生成', time: '2026-11-11 10:20', operator: '系统' }, { title: '已派单', desc: '指派陈工负责现场处置', time: '2026-11-11 10:32', operator: '王超管' }, { title: '处置中', desc: '已完成坡面清理，正在回填', time: '2026-11-12 16:10', operator: '陈工' }] },
  { id: 2, code: 'WO-WK-2026-0017', defectCode: 'WKSK-SL-2026-9010', category: '护坡塌陷/冲沟', level: 'Ⅱ', part: '坝后坡脚 WK0+160', assignee: '张巡检', deadline: '2026-11-20', status: 'PENDING', progress: 0, source: '病害复核', requirement: '核查坝后坡脚砌体与排水沟破损范围，清理排水通道并修补砂浆。', timeline: [{ title: '工单创建', desc: '待派单，等待工程管理员确认处置人', time: '2026-11-12 09:15', operator: '系统' }] },
  { id: 3, code: 'WO-WK-2026-0016', defectCode: 'WKSK-BI-2026-9011', category: '生物侵害', level: 'Ⅰ', part: '库岸 WK0+240', assignee: '李工', deadline: '2026-11-15', status: 'OVERDUE', progress: 35, source: '巡检上报', requirement: '清理近岸藻类及漂浮物，取样检测水质，连续三天记录水面变化。', timeline: [{ title: '工单创建', desc: '现场巡检发现近岸漂浮物聚集', time: '2026-11-09 11:40', operator: '张巡检' }, { title: '已派单', desc: '指派李工负责清理与取样', time: '2026-11-09 14:00', operator: '王超管' }, { title: '超期提醒', desc: '整改期限已过，系统自动标记逾期', time: '2026-11-16 00:00', operator: '系统' }] },
  { id: 4, code: 'WO-WK-2026-0015', defectCode: 'WKSK-BI-2026-9012', category: '生物侵害', level: 'Ⅰ', part: '巡查道路 WK0+300', assignee: '赵班长', deadline: '2026-11-22', status: 'PROCESSING', progress: 40, source: '巡检上报', requirement: '清理巡查道路两侧侵入植被，恢复通行宽度并保留巡查通道标识。', timeline: [{ title: '工单创建', desc: '巡查道路植被侵入上报', time: '2026-11-12 08:50', operator: '张巡检' }, { title: '处置中', desc: '已完成道路东侧清理', time: '2026-11-13 09:10', operator: '赵班长' }] },
  { id: 5, code: 'WO-WK-2026-0014', defectCode: 'WKSK-SL-2026-9013', category: '护坡塌陷/冲沟', level: 'Ⅱ', part: '库岸 WK0+380', assignee: '陈工', deadline: '2026-11-25', status: 'PROCESSING', progress: 50, source: '病害复核', requirement: '核查库岸土体冲刷范围，设置临时警示并制定护岸处理方案。', timeline: [{ title: '工单创建', desc: '库岸冲刷复核确认', time: '2026-11-12 15:20', operator: '系统' }, { title: '处置中', desc: '已设置警示带，方案编制中', time: '2026-11-13 10:05', operator: '陈工' }] },
  { id: 6, code: 'WO-WK-2026-0013', defectCode: 'WKSK-SL-2026-9014', category: '护坡塌陷/冲沟', level: 'Ⅱ', part: '坝后护坡 WK0+440', assignee: '李工', deadline: '2026-11-19', status: 'DONE', progress: 100, source: '病害复核', requirement: '修复护坡面板局部破损，检查结构缝和栏杆连接，提交复检记录。', timeline: [{ title: '工单创建', desc: '病害复核确认后生成', time: '2026-11-10 09:30', operator: '系统' }, { title: '处置完成', desc: '面板修补完成，等待复核', time: '2026-11-12 17:30', operator: '李工' }] },
  { id: 7, code: 'WO-QLSK-2026-0012', defectCode: 'QLSK-SP-2026-9002', category: '渗漏/渗水', level: 'Ⅰ', part: '下游坝坡 K0+300', assignee: '王工', deadline: '2026-11-10', status: 'CLOSED', progress: 100, source: '监测告警', requirement: '完成渗水点核查与渗流量复测，形成闭环记录。', timeline: [{ title: '工单创建', desc: '渗流量告警触发工单', time: '2026-11-06 09:42', operator: '系统' }, { title: '处置完成', desc: '渗流量稳定，已提交闭环资料', time: '2026-11-09 16:20', operator: '王工' }, { title: '已闭环', desc: '工程管理员复核通过', time: '2026-11-10 09:00', operator: '王超管' }] },
  { id: 8, code: 'WO-QLSK-2026-0011', defectCode: 'QLSK-SL-2026-9004', category: '护坡塌陷/冲沟', level: 'Ⅱ', part: '上游坝坡 K0+180', assignee: '陈工', deadline: '2026-11-12', status: 'CLOSED', progress: 100, source: '病害复核', requirement: '清理松动块石并回填压实，恢复护坡。', timeline: [{ title: '工单创建', desc: '护坡冲沟复核确认', time: '2026-11-04 10:15', operator: '系统' }, { title: '已闭环', desc: '现场复查通过，工单关闭', time: '2026-11-11 15:40', operator: '王超管' }] }
])

const statCards = computed(() => [
  { label: '待派单', value: orders.value.filter((o) => o.status === 'PENDING').length, unit: '单', note: '需工程管理员确认处置人', icon: Tickets, tone: 'amber' },
  { label: '处理中', value: orders.value.filter((o) => o.status === 'PROCESSING').length, unit: '单', note: '现场处置进行中', icon: Clock, tone: 'blue' },
  { label: '已逾期', value: orders.value.filter((o) => o.status === 'OVERDUE').length, unit: '单', note: '超过整改期限，需督办', icon: Warning, tone: 'red' },
  { label: '已闭环', value: orders.value.filter((o) => o.status === 'CLOSED').length, unit: '单', note: '本月累计闭环工单', icon: CircleCheck, tone: 'green' }
])

const filteredOrders = computed(() => orders.value.filter((row) => {
  if (applied.status && row.status !== applied.status) return false
  if (applied.level && row.level !== applied.level) return false
  if (applied.assignee && row.assignee !== applied.assignee) return false
  const keyword = applied.keyword.trim()
  if (keyword && !(row.code + row.defectCode + row.part).includes(keyword)) return false
  return true
}))

function applyFilter() { Object.assign(applied, filters) }
function resetFilter() { Object.assign(filters, { status: '', level: '', assignee: '', keyword: '' }); Object.assign(applied, filters) }
function refreshDemo() { ElMessage.success('原型数据已刷新') }
function openDetail(row) { detail.value = row; detailVisible.value = true }
function remind(row) { ElMessage.success('已向 ' + row.assignee + ' 发送督办提醒（原型演示）') }
function createDemo() { createVisible.value = false; ElMessage.success('工单创建成功（前端原型演示）') }
</script>

<style scoped>
.wo-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.wo-stat { display: flex; align-items: center; gap: 12px; min-height: 94px; padding: 16px 18px; border-radius: 10px; background: var(--el-bg-color); border: 1px solid var(--el-border-color-lighter); box-shadow: 0 2px 10px rgba(20,40,70,.04); }
.wo-stat-icon { flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 10px; font-size: 20px; }
.wo-stat.amber .wo-stat-icon { color: #b88230; background: #fdf3e3; }
.wo-stat.blue .wo-stat-icon { color: #2e6bd6; background: #eaf1ff; }
.wo-stat.red .wo-stat-icon { color: #c95454; background: #fdeeee; }
.wo-stat.green .wo-stat-icon { color: #2f8a67; background: #e9f7f1; }
.wo-stat-main { min-width: 0; }
.wo-stat-main span { display: block; color: var(--el-text-color-secondary); font-size: 12px; }
.wo-stat-main b { display: block; margin-top: 2px; color: var(--el-text-color-primary); font-family: var(--font-num, inherit); font-size: 27px; line-height: 1.15; font-weight: 500; }
.wo-stat-main small { margin-left: 3px; font-size: 12px; color: var(--el-text-color-secondary); font-weight: 400; }
.wo-stat-note { margin-left: auto; max-width: 95px; color: var(--el-text-color-placeholder); font-size: 11px; line-height: 1.5; text-align: right; }
.wo-filter-card { margin-top: 14px; }
.wo-filter-card + .el-card { margin-top: 14px; }
.wo-progress { display: flex; align-items: center; gap: 7px; }
.wo-progress-bar { flex: 1; height: 5px; overflow: hidden; border-radius: 99px; background: var(--el-fill-color); }
.wo-progress-bar i { display: block; height: 100%; border-radius: inherit; background: #3d7fe8; }
.wo-progress span { width: 34px; color: var(--el-text-color-secondary); font-size: 11px; text-align: right; }
.wo-detail { padding: 0 4px 20px; }
.wo-detail-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding-bottom: 14px; border-bottom: 1px solid var(--el-border-color-lighter); }
.wo-detail-head b { display: block; color: var(--el-text-color-primary); font-size: 18px; font-weight: 600; }
.wo-detail-head span { display: block; margin-top: 4px; color: var(--el-text-color-secondary); font-size: 12px; }
.wo-detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 20px; margin-top: 14px; }
.wo-detail-grid div { display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; border-bottom: 1px dashed var(--el-border-color-lighter); }
.wo-detail-grid span { color: var(--el-text-color-secondary); font-size: 12px; }
.wo-detail-grid b { color: var(--el-text-color-primary); font-size: 12px; font-weight: 500; text-align: right; }
.wo-section-title { margin: 20px 0 8px; color: var(--el-text-color-primary); font-size: 13px; font-weight: 600; }
.wo-text { margin: 0; padding: 10px 12px; border-radius: 6px; background: var(--el-fill-color-lighter); color: var(--el-text-color-regular); font-size: 12px; line-height: 1.8; }
.wo-timeline { display: flex; flex-direction: column; gap: 0; padding-left: 5px; }
.wo-timeline-item { position: relative; display: flex; gap: 12px; padding: 0 0 16px 15px; }
.wo-timeline-item::before { content: ''; position: absolute; left: 3px; top: 5px; bottom: -1px; width: 1px; background: var(--el-border-color); }
.wo-timeline-item:last-child::before { display: none; }
.wo-timeline-item > i { position: absolute; left: 0; top: 4px; width: 7px; height: 7px; border-radius: 50%; background: #3d7fe8; box-shadow: 0 0 0 3px var(--el-color-primary-light-9); }
.wo-timeline-item b { color: var(--el-text-color-primary); font-size: 12px; font-weight: 600; }
.wo-timeline-item p { margin: 3px 0; color: var(--el-text-color-regular); font-size: 12px; }
.wo-timeline-item em { color: var(--el-text-color-placeholder); font-size: 11px; font-style: normal; }
.wo-detail-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 18px; }
@media (max-width: 1200px) { .wo-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } .wo-detail-grid { grid-template-columns: 1fr; } }
@media (max-width: 760px) { .wo-stats { grid-template-columns: 1fr; } }
</style>
