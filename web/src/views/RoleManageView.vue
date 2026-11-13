<template>
  <div class="hc-page hc-fade-in">
    <div class="hc-page-head">
      <div>
        <div class="hc-title">角色管理</div>
        <div class="hc-sub">角色定义 · 权限矩阵 · 成员归属 · 数据范围（前端原型演示）</div>
      </div>
      <div class="hc-spacer"></div>
      <el-button text @click="refreshDemo"><el-icon><Refresh /></el-icon><span>刷新</span></el-button>
      <el-button type="primary" @click="createVisible = true"><el-icon><Plus /></el-icon><span>新建角色</span></el-button>
    </div>

    <div class="rl-stats">
      <div v-for="item in statCards" :key="item.label" class="rl-stat">
        <div class="rl-stat-icon"><el-icon><component :is="item.icon" /></el-icon></div>
        <div><span>{{ item.label }}</span><b>{{ item.value }}<small>{{ item.unit }}</small></b><em>{{ item.note }}</em></div>
      </div>
    </div>

    <el-card shadow="never">
      <div class="filter-row">
        <label class="filter-label">角色类型</label>
        <el-select v-model="filters.type" placeholder="全部类型" clearable style="width: 140px">
          <el-option label="系统角色" value="SYSTEM" /><el-option label="自定义角色" value="CUSTOM" />
        </el-select>
        <el-input v-model="filters.keyword" placeholder="搜索角色名称 / 编码" clearable style="width: 240px">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-button type="primary" @click="applyFilter">查询</el-button>
        <el-button @click="resetFilter">重置</el-button>
        <div class="hc-spacer"></div>
        <span class="hc-muted">共 {{ filteredRoles.length }} 个角色 · 系统角色不可删除</span>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-table :data="filteredRoles" row-key="id" @row-dblclick="openRole">
        <el-table-column label="角色名称" min-width="190">
          <template #default="{ row }">
            <div class="rl-name"><span class="rl-badge" :style="{ color: row.color, background: row.bg }">{{ row.name.slice(0, 1) }}</span><div><b>{{ row.name }}</b><em>{{ row.code }}</em></div></div>
          </template>
        </el-table-column>
        <el-table-column label="角色类型" width="115"><template #default="{ row }"><el-tag size="small" :type="row.type === 'SYSTEM' ? 'primary' : 'success'" effect="plain">{{ row.type === 'SYSTEM' ? '系统角色' : '自定义角色' }}</el-tag></template></el-table-column>
        <el-table-column prop="desc" label="角色说明" min-width="240" show-overflow-tooltip />
        <el-table-column label="成员数" width="90" align="right"><template #default="{ row }">{{ row.members }} 人</template></el-table-column>
        <el-table-column label="权限范围" min-width="220"><template #default="{ row }"><span class="rl-scope">{{ row.scope }}</span></template></el-table-column>
        <el-table-column label="状态" width="85"><template #default="{ row }"><el-tag size="small" :type="row.status === 'ACTIVE' ? 'success' : 'info'" effect="plain">{{ row.status === 'ACTIVE' ? '启用' : '停用' }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }"><el-button text type="primary" size="small" @click.stop="openRole(row)">权限</el-button><el-button text size="small" @click.stop="editRole(row)">编辑</el-button></template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-drawer v-model="roleVisible" title="角色权限" size="54%" @closed="currentRole = null">
      <div v-if="currentRole" class="rl-detail">
        <div class="rl-detail-head"><span class="rl-badge large" :style="{ color: currentRole.color, background: currentRole.bg }">{{ currentRole.name.slice(0, 1) }}</span><div><b>{{ currentRole.name }}</b><span>{{ currentRole.code }} · {{ currentRole.members }} 名成员</span></div><el-tag :type="currentRole.type === 'SYSTEM' ? 'primary' : 'success'" effect="plain">{{ currentRole.type === 'SYSTEM' ? '系统角色' : '自定义角色' }}</el-tag></div>
        <p class="rl-desc">{{ currentRole.desc }}</p>
        <div class="rl-section-title">权限矩阵</div>
        <div class="rl-matrix">
          <div class="rl-matrix-head"><span>功能模块</span><span>查看</span><span>新增</span><span>编辑</span><span>删除</span><span>导出</span></div>
          <div v-for="row in permissionRows" :key="row.module" class="rl-matrix-row"><span>{{ row.module }}</span><span v-for="(value, index) in row.actions" :key="index"><el-checkbox :model-value="value" disabled /></span></div>
        </div>
        <div class="rl-section-title">角色成员</div>
        <div class="rl-members"><span v-for="member in currentRole.userList" :key="member">{{ member }}</span></div>
        <div class="rl-section-title">数据范围</div>
        <div class="rl-scope-box"><span>{{ currentRole.dataScope }}</span><em>角色权限变更后，对应用户下次登录生效。</em></div>
        <div class="rl-detail-actions"><el-button @click="roleVisible = false">关闭</el-button><el-button type="primary" @click="saveDemo">保存权限</el-button></div>
      </div>
    </el-drawer>

    <HuDialog v-model="createVisible" title="新建角色" width="480px">
      <el-form label-width="88px"><el-form-item label="角色名称"><el-input placeholder="请输入角色名称" /></el-form-item><el-form-item label="角色编码"><el-input placeholder="如：SAFETY_OFFICER" /></el-form-item><el-form-item label="角色说明"><el-input type="textarea" :rows="3" placeholder="描述该角色的职责" /></el-form-item></el-form>
      <template #footer><el-button @click="createVisible = false">取消</el-button><el-button type="primary" @click="createDemo">创建角色</el-button></template>
    </HuDialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Key, Lock, Plus, Refresh, Search, UserFilled } from '@element-plus/icons-vue'
import HuDialog from '@/components/HuDialog.vue'

const createVisible = ref(false)
const roleVisible = ref(false)
const currentRole = ref(null)
const filters = reactive({ type: '', keyword: '' })
const applied = reactive({ type: '', keyword: '' })
const roles = ref([
  { id: 1, name: '超级管理员', code: 'SUPER_ADMIN', type: 'SYSTEM', desc: '平台最高权限，管理所有租户、用户、角色和业务数据。', members: 1, scope: '全部租户 / 全部功能', status: 'ACTIVE', color: '#c95454', bg: '#fdeeee', dataScope: '全部租户数据', userList: ['王超管'], perms: ['all'] },
  { id: 2, name: '工程管理员', code: 'PROJECT_ADMIN', type: 'SYSTEM', desc: '负责工程巡检、病害复核、工单派发和处置闭环。', members: 2, scope: '本租户 / 巡检 + 病害 + 工单', status: 'ACTIVE', color: '#b88230', bg: '#fdf3e3', dataScope: '本租户全部项目', userList: ['陈工', '李工'], perms: ['inspection', 'defect', 'order', 'monitor'] },
  { id: 3, name: '巡检员', code: 'INSPECTOR', type: 'SYSTEM', desc: '执行巡检任务、上传现场影像并发起 AI 识别。', members: 4, scope: '本租户 / 巡检任务 + 影像', status: 'ACTIVE', color: '#2e6bd6', bg: '#eaf1ff', dataScope: '本人负责的巡检任务', userList: ['张巡检', '赵班长', '巡检A', '巡检B'], perms: ['inspection', 'defect_view'] },
  { id: 4, name: '值班调度员', code: 'DUTY_DISPATCHER', type: 'SYSTEM', desc: '负责监测告警确认、值班记录和应急调度。', members: 2, scope: '本租户 / 监测预警', status: 'ACTIVE', color: '#2f8a67', bg: '#e9f7f1', dataScope: '本租户监测数据', userList: ['李值班', '值班A'], perms: ['monitor'] },
  { id: 5, name: '单位领导', code: 'UNIT_LEADER', type: 'SYSTEM', desc: '查看工程运行、病害风险、工单闭环等汇总数据，不参与具体操作。', members: 1, scope: '本租户 / 全部只读', status: 'ACTIVE', color: '#7a5bb5', bg: '#f1edfb', dataScope: '本租户汇总数据（只读）', userList: ['赵主任'], perms: ['view'] },
  { id: 6, name: '安全监督员', code: 'SAFETY_OFFICER', type: 'CUSTOM', desc: '自定义角色，负责安全检查、隐患督办和整改资料归档。', members: 1, scope: '本租户 / 病害 + 工单只读', status: 'ACTIVE', color: '#3d7fe8', bg: '#edf3ff', dataScope: '本租户指定项目', userList: ['孙专家'], perms: ['defect_view', 'order_view'] }
])
const statCards = computed(() => [
  { label: '角色总数', value: roles.value.length, unit: '个', note: '系统角色 5 个 / 自定义 1 个', icon: Key },
  { label: '系统角色', value: roles.value.filter((r) => r.type === 'SYSTEM').length, unit: '个', note: '平台内置，不可删除', icon: Lock },
  { label: '自定义角色', value: roles.value.filter((r) => r.type === 'CUSTOM').length, unit: '个', note: '按业务需要扩展', icon: UserFilled },
  { label: '覆盖用户', value: roles.value.reduce((sum, r) => sum + r.members, 0), unit: '人', note: '已分配角色的账号', icon: UserFilled }
])
const modules = ['三维大屏', '巡检任务', '病害管理', '工单管理', '监测预警', '用户管理', '角色管理', '租户管理']
const permissionRows = computed(() => modules.map((module) => {
  const role = currentRole.value
  const all = role && role.perms.includes('all')
  const key = module === '巡检任务' ? 'inspection' : module === '病害管理' ? 'defect' : module === '工单管理' ? 'order' : module === '监测预警' ? 'monitor' : module === '三维大屏' ? 'view' : ''
  const canView = all || (key && role.perms.some((p) => p.startsWith(key))) || (role && role.perms.includes('view'))
  const canWrite = all || (key && role.perms.includes(key))
  return { module, actions: [canView, canWrite, canWrite, all, canView] }
}))
const filteredRoles = computed(() => roles.value.filter((row) => {
  if (applied.type && row.type !== applied.type) return false
  const keyword = applied.keyword.trim()
  if (keyword && !(row.name + row.code).includes(keyword)) return false
  return true
}))
function applyFilter() { Object.assign(applied, filters) }
function resetFilter() { Object.assign(filters, { type: '', keyword: '' }); Object.assign(applied, filters) }
function refreshDemo() { ElMessage.success('原型数据已刷新') }
function openRole(row) { currentRole.value = row; roleVisible.value = true }
function editRole(row) { currentRole.value = row; roleVisible.value = true; ElMessage.info('角色编辑为前端原型演示') }
function saveDemo() { ElMessage.success('权限已保存（前端原型演示）') }
function createDemo() { createVisible.value = false; ElMessage.success('角色已创建（前端原型演示）') }
</script>

<style scoped>
.rl-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.rl-stat { display: flex; align-items: center; gap: 12px; min-height: 92px; padding: 15px 18px; border-radius: 10px; background: var(--el-bg-color); border: 1px solid var(--el-border-color-lighter); box-shadow: 0 2px 10px rgba(20,40,70,.04); }
.rl-stat-icon { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 10px; background: var(--el-color-primary-light-9); color: var(--el-color-primary); font-size: 19px; }
.rl-stat > div:last-child { min-width: 0; }
.rl-stat span { display: block; color: var(--el-text-color-secondary); font-size: 12px; }
.rl-stat b { display: block; margin-top: 1px; color: var(--el-text-color-primary); font-size: 26px; line-height: 1.15; font-weight: 500; }
.rl-stat b small { margin-left: 3px; color: var(--el-text-color-secondary); font-size: 12px; font-weight: 400; }
.rl-stat em { display: block; margin-top: 2px; color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.el-card + .el-card { margin-top: 14px; }
.rl-name { display: flex; align-items: center; gap: 9px; min-width: 0; }
.rl-badge { flex: none; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; font-size: 13px; font-weight: 600; }
.rl-badge.large { width: 42px; height: 42px; border-radius: 11px; font-size: 17px; }
.rl-name > div { min-width: 0; }
.rl-name b { display: block; color: var(--el-text-color-primary); font-size: 13px; font-weight: 500; }
.rl-name em { display: block; margin-top: 1px; color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; }
.rl-scope { color: var(--el-text-color-regular); font-size: 11px; }
.rl-detail { padding: 0 4px 20px; }
.rl-detail-head { display: flex; align-items: center; gap: 11px; padding-bottom: 14px; border-bottom: 1px solid var(--el-border-color-lighter); }
.rl-detail-head > div:nth-child(2) { flex: 1; min-width: 0; }
.rl-detail-head b { display: block; color: var(--el-text-color-primary); font-size: 17px; font-weight: 600; }
.rl-detail-head span { display: block; margin-top: 2px; color: var(--el-text-color-secondary); font-size: 11px; }
.rl-desc { margin: 12px 0 0; color: var(--el-text-color-regular); font-size: 12px; line-height: 1.8; }
.rl-section-title { margin: 20px 0 8px; color: var(--el-text-color-primary); font-size: 13px; font-weight: 600; }
.rl-matrix { overflow: hidden; border: 1px solid var(--el-border-color-lighter); border-radius: 7px; }
.rl-matrix-head, .rl-matrix-row { display: grid; grid-template-columns: 1.6fr repeat(5, .65fr); align-items: center; }
.rl-matrix-head { background: var(--el-fill-color-lighter); color: var(--el-text-color-secondary); font-size: 11px; font-weight: 500; }
.rl-matrix-head span, .rl-matrix-row > span { padding: 7px 9px; text-align: center; }
.rl-matrix-head span:first-child, .rl-matrix-row > span:first-child { text-align: left; }
.rl-matrix-row { border-top: 1px solid var(--el-border-color-lighter); color: var(--el-text-color-regular); font-size: 12px; }
.rl-matrix-row :deep(.el-checkbox) { height: 18px; }
.rl-members { display: flex; flex-wrap: wrap; gap: 7px; }
.rl-members span { padding: 4px 9px; border-radius: 99px; background: var(--el-fill-color-lighter); color: var(--el-text-color-regular); font-size: 11px; }
.rl-scope-box { padding: 10px 12px; border-radius: 6px; background: var(--el-fill-color-lighter); }
.rl-scope-box span { display: block; color: var(--el-text-color-primary); font-size: 12px; }
.rl-scope-box em { display: block; margin-top: 4px; color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; }
.rl-detail-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 22px; }
@media (max-width: 1200px) { .rl-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } .rl-matrix-head, .rl-matrix-row { grid-template-columns: 1.4fr repeat(5, .7fr); } }
@media (max-width: 760px) { .rl-stats { grid-template-columns: 1fr; } }
</style>
