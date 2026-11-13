<template>
  <div class="hc-page hc-fade-in">
    <div class="hc-page-head">
      <div>
        <div class="hc-title">租户管理</div>
        <div class="hc-sub">多单位 / 多水库独立租户 · 用户归属 · 项目授权 · 数据隔离（前端原型演示）</div>
      </div>
      <div class="hc-spacer"></div>
      <el-button text @click="refreshDemo"><el-icon><Refresh /></el-icon><span>刷新</span></el-button>
      <el-button type="primary" @click="createVisible = true"><el-icon><Plus /></el-icon><span>新建租户</span></el-button>
    </div>

    <div class="tn-stats">
      <div v-for="item in statCards" :key="item.label" class="tn-stat">
        <div class="tn-stat-label">{{ item.label }}</div>
        <div class="tn-stat-value">{{ item.value }}<small>{{ item.unit }}</small></div>
        <div class="tn-stat-note">{{ item.note }}</div>
      </div>
    </div>

    <el-card shadow="never">
      <div class="filter-row">
        <label class="filter-label">租户状态</label>
        <el-select v-model="filters.status" placeholder="全部状态" clearable style="width: 140px">
          <el-option label="启用" value="ACTIVE" /><el-option label="停用" value="DISABLED" />
        </el-select>
        <el-input v-model="filters.keyword" placeholder="搜索租户名称 / 编码 / 管理员" clearable style="width: 260px">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-button type="primary" @click="applyFilter">查询</el-button>
        <el-button @click="resetFilter">重置</el-button>
        <div class="hc-spacer"></div>
        <span class="hc-muted">当前共 {{ filteredTenants.length }} 个租户 · 数据隔离按租户编码生效</span>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-table :data="filteredTenants" row-key="id" @row-dblclick="openDetail">
        <el-table-column label="租户名称" min-width="220">
          <template #default="{ row }">
            <div class="tn-name"><span class="tn-avatar">{{ row.name.slice(0, 1) }}</span><div><b>{{ row.name }}</b><em>{{ row.code }}</em></div></div>
          </template>
        </el-table-column>
        <el-table-column prop="admin" label="租户管理员" width="130" />
        <el-table-column prop="contact" label="联系方式" width="150" />
        <el-table-column label="用户数" width="90" align="right"><template #default="{ row }">{{ row.users }} 人</template></el-table-column>
        <el-table-column label="项目 / 水库" width="120" align="right"><template #default="{ row }">{{ row.projects }} 个</template></el-table-column>
        <el-table-column label="存储使用" width="190">
          <template #default="{ row }">
            <div class="tn-storage"><div class="tn-storage-bar"><i :style="{ width: Math.min(100, row.storage / row.quota * 100) + '%' }"></i></div><span>{{ row.storage }} / {{ row.quota }} GB</span></div>
          </template>
        </el-table-column>
        <el-table-column prop="expireAt" label="到期时间" width="120" />
        <el-table-column label="状态" width="90"><template #default="{ row }"><el-tag size="small" :type="row.status === 'ACTIVE' ? 'success' : 'info'" effect="plain">{{ row.status === 'ACTIVE' ? '启用' : '停用' }}</el-tag></template></el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click.stop="openDetail(row)">详情</el-button>
            <el-button text size="small" @click.stop="toggleTenant(row)">{{ row.status === 'ACTIVE' ? '停用' : '启用' }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-drawer v-model="detailVisible" title="租户详情" size="44%" @closed="detail = null">
      <div v-if="detail" class="tn-detail">
        <div class="tn-detail-head">
          <div class="tn-avatar large">{{ detail.name.slice(0, 1) }}</div>
          <div><b>{{ detail.name }}</b><span>{{ detail.code }} · 租户管理员 {{ detail.admin }}</span></div>
          <el-tag :type="detail.status === 'ACTIVE' ? 'success' : 'info'" effect="dark">{{ detail.status === 'ACTIVE' ? '启用中' : '已停用' }}</el-tag>
        </div>
        <div class="tn-detail-grid">
          <div><span>联系人</span><b>{{ detail.contact }}</b></div>
          <div><span>创建时间</span><b>{{ detail.createdAt }}</b></div>
          <div><span>到期时间</span><b>{{ detail.expireAt }}</b></div>
          <div><span>存储配额</span><b>{{ detail.quota }} GB</b></div>
          <div><span>用户数量</span><b>{{ detail.users }} 人</b></div>
          <div><span>项目数量</span><b>{{ detail.projects }} 个</b></div>
        </div>
        <div class="tn-section-title">资源使用</div>
        <div class="tn-resource"><div><span>存储空间</span><b>{{ detail.storage }} / {{ detail.quota }} GB</b></div><div class="tn-storage-bar big"><i :style="{ width: Math.min(100, detail.storage / detail.quota * 100) + '%' }"></i></div></div>
        <div class="tn-section-title">关联项目 / 水库</div>
        <div class="tn-project-list"><div v-for="project in detail.projectList" :key="project.name" class="tn-project"><i>{{ project.type }}</i><b>{{ project.name }}</b><span>{{ project.status }}</span></div></div>
        <div class="tn-section-title">租户用户</div>
        <div class="tn-user-list"><span v-for="user in detail.userList" :key="user">{{ user }}</span></div>
        <div class="tn-detail-actions"><el-button @click="detailVisible = false">关闭</el-button><el-button type="primary" @click="saveDemo">保存配置</el-button></div>
      </div>
    </el-drawer>

    <HuDialog v-model="createVisible" title="新建租户" width="520px">
      <el-form label-width="92px">
        <el-form-item label="租户名称"><el-input placeholder="如：尾坑水库管理所" /></el-form-item>
        <el-form-item label="租户编码"><el-input placeholder="如：WKSK" /></el-form-item>
        <el-form-item label="租户管理员"><el-input placeholder="请输入管理员姓名" /></el-form-item>
        <el-form-item label="存储配额"><el-input placeholder="如：50" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="createVisible = false">取消</el-button><el-button type="primary" @click="createDemo">创建租户</el-button></template>
    </HuDialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Refresh, Search } from '@element-plus/icons-vue'
import HuDialog from '@/components/HuDialog.vue'

const createVisible = ref(false)
const detailVisible = ref(false)
const detail = ref(null)
const filters = reactive({ status: '', keyword: '' })
const applied = reactive({ status: '', keyword: '' })
const tenants = ref([
  { id: 1, name: '青岚水库管理处', code: 'QLSK', admin: '王超管', contact: '138****1201', users: 8, projects: 1, storage: 23.4, quota: 50, expireAt: '2027-10-31', status: 'ACTIVE', createdAt: '2025-11-01', projectList: [{ name: '青岚水库运行管理项目', type: '水库', status: '运行中' }], userList: ['王超管', '陈工', '张巡检', '李值班', '赵主任', '孙专家'] },
  { id: 2, name: '尾坑水库管理所', code: 'WKSK', admin: '陈工', contact: '139****5308', users: 6, projects: 1, storage: 18.7, quota: 50, expireAt: '2027-11-30', status: 'ACTIVE', createdAt: '2026-10-15', projectList: [{ name: '尾坑水库实景三维巡检项目', type: '水库', status: '运行中' }], userList: ['陈工', '张巡检', '李工', '赵班长'] },
  { id: 3, name: '市水利局测试租户', code: 'SLJ-TEST', admin: '刘管理员', contact: '137****8820', users: 4, projects: 2, storage: 5.2, quota: 20, expireAt: '2026-12-31', status: 'DISABLED', createdAt: '2026-06-20', projectList: [{ name: '水利工程巡检试点', type: '试点', status: '已停用' }, { name: '水库安全监测测试', type: '测试', status: '已停用' }], userList: ['刘管理员', '测试用户A', '测试用户B'] },
  { id: 4, name: '第三方运维单位', code: 'OPS-PARTNER', admin: '周工', contact: '136****6612', users: 3, projects: 1, storage: 2.1, quota: 10, expireAt: '2027-03-31', status: 'ACTIVE', createdAt: '2026-08-01', projectList: [{ name: '巡检设备运维协作项目', type: '运维', status: '运行中' }], userList: ['周工', '运维A', '运维B'] }
])

const statCards = computed(() => [
  { label: '租户总数', value: tenants.value.length, unit: '个', note: '平台当前接入租户' },
  { label: '启用租户', value: tenants.value.filter((t) => t.status === 'ACTIVE').length, unit: '个', note: '正常使用中的租户' },
  { label: '平台用户', value: tenants.value.reduce((sum, t) => sum + t.users, 0), unit: '人', note: '跨租户用户合计' },
  { label: '项目 / 水库', value: tenants.value.reduce((sum, t) => sum + t.projects, 0), unit: '个', note: '租户下关联项目' }
])

const filteredTenants = computed(() => tenants.value.filter((row) => {
  if (applied.status && row.status !== applied.status) return false
  const keyword = applied.keyword.trim()
  if (keyword && !(row.name + row.code + row.admin).includes(keyword)) return false
  return true
}))
function applyFilter() { Object.assign(applied, filters) }
function resetFilter() { Object.assign(filters, { status: '', keyword: '' }); Object.assign(applied, filters) }
function refreshDemo() { ElMessage.success('原型数据已刷新') }
function openDetail(row) { detail.value = row; detailVisible.value = true }
function toggleTenant(row) { row.status = row.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE'; ElMessage.success('租户状态已切换（原型演示）') }
function saveDemo() { ElMessage.success('租户配置已保存（前端原型演示）') }
function createDemo() { createVisible.value = false; ElMessage.success('租户已创建（前端原型演示）') }
</script>

<style scoped>
.tn-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.tn-stat { min-height: 88px; padding: 15px 18px; border-radius: 10px; background: var(--el-bg-color); border: 1px solid var(--el-border-color-lighter); box-shadow: 0 2px 10px rgba(20,40,70,.04); }
.tn-stat-label { color: var(--el-text-color-secondary); font-size: 12px; }
.tn-stat-value { margin-top: 2px; color: var(--el-text-color-primary); font-size: 27px; line-height: 1.2; font-weight: 500; }
.tn-stat-value small { margin-left: 3px; color: var(--el-text-color-secondary); font-size: 12px; font-weight: 400; }
.tn-stat-note { margin-top: 1px; color: var(--el-text-color-placeholder); font-size: 11px; }
.el-card + .el-card { margin-top: 14px; }
.tn-name { display: flex; align-items: center; gap: 10px; min-width: 0; }
.tn-avatar { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; background: var(--el-color-primary-light-9); color: var(--el-color-primary); font-size: 14px; font-weight: 600; }
.tn-avatar.large { width: 42px; height: 42px; border-radius: 10px; font-size: 17px; }
.tn-name > div { min-width: 0; }
.tn-name b { display: block; color: var(--el-text-color-primary); font-size: 13px; font-weight: 500; }
.tn-name em { display: block; margin-top: 2px; color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; }
.tn-storage { display: flex; flex-direction: column; gap: 4px; }
.tn-storage-bar { width: 100%; height: 5px; overflow: hidden; border-radius: 99px; background: var(--el-fill-color); }
.tn-storage-bar i { display: block; height: 100%; border-radius: inherit; background: #3d7fe8; }
.tn-storage-bar.big { height: 7px; margin-top: 7px; }
.tn-storage span { color: var(--el-text-color-secondary); font-size: 10px; }
.tn-detail { padding: 0 4px 20px; }
.tn-detail-head { display: flex; align-items: center; gap: 12px; padding-bottom: 14px; border-bottom: 1px solid var(--el-border-color-lighter); }
.tn-detail-head > div:nth-child(2) { min-width: 0; flex: 1; }
.tn-detail-head b { display: block; color: var(--el-text-color-primary); font-size: 17px; font-weight: 600; }
.tn-detail-head span { display: block; margin-top: 3px; color: var(--el-text-color-secondary); font-size: 11px; }
.tn-detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 20px; margin-top: 12px; }
.tn-detail-grid div { display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; border-bottom: 1px dashed var(--el-border-color-lighter); }
.tn-detail-grid span { color: var(--el-text-color-secondary); font-size: 12px; }
.tn-detail-grid b { color: var(--el-text-color-primary); font-size: 12px; font-weight: 500; text-align: right; }
.tn-section-title { margin: 20px 0 8px; color: var(--el-text-color-primary); font-size: 13px; font-weight: 600; }
.tn-resource { padding: 10px 12px; border-radius: 6px; background: var(--el-fill-color-lighter); }
.tn-resource > div:first-child { display: flex; justify-content: space-between; color: var(--el-text-color-secondary); font-size: 12px; }
.tn-resource b { color: var(--el-text-color-primary); font-weight: 500; }
.tn-project-list { display: flex; flex-direction: column; gap: 7px; }
.tn-project { display: flex; align-items: center; gap: 8px; padding: 9px 10px; border-radius: 6px; background: var(--el-fill-color-lighter); }
.tn-project i { flex: none; padding: 2px 5px; border-radius: 3px; background: var(--el-color-primary-light-9); color: var(--el-color-primary); font-size: 10px; font-style: normal; }
.tn-project b { flex: 1; color: var(--el-text-color-primary); font-size: 12px; font-weight: 500; }
.tn-project span { color: var(--el-text-color-placeholder); font-size: 10px; }
.tn-user-list { display: flex; flex-wrap: wrap; gap: 7px; }
.tn-user-list span { padding: 4px 9px; border-radius: 99px; background: var(--el-fill-color-lighter); color: var(--el-text-color-regular); font-size: 11px; }
.tn-detail-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 22px; }
@media (max-width: 1200px) { .tn-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } .tn-detail-grid { grid-template-columns: 1fr; } }
@media (max-width: 760px) { .tn-stats { grid-template-columns: 1fr; } }
</style>
