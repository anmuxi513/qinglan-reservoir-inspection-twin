<template>
  <div class="hc-page hc-fade-in">
    <div class="hc-page-head">
      <div>
        <div class="hc-title">组织管理</div>
        <div class="hc-sub">组织机构 · 部门层级 · 负责人 · 用户归属（前端原型演示）</div>
      </div>
      <div class="hc-spacer"></div>
      <el-button text @click="refreshDemo"><el-icon><Refresh /></el-icon><span>刷新</span></el-button>
      <el-button type="primary" @click="createVisible = true"><el-icon><Plus /></el-icon><span>新增组织</span></el-button>
    </div>

    <div class="og-stats">
      <div v-for="item in statCards" :key="item.label" class="og-stat"><span>{{ item.label }}</span><b>{{ item.value }}<small>{{ item.unit }}</small></b><em>{{ item.note }}</em></div>
    </div>

    <div class="og-layout">
      <el-card shadow="never" class="og-tree-card">
        <div class="og-card-head"><h3>组织架构</h3><span>{{ orgs.length }} 个组织</span></div>
        <el-tree :data="treeData" node-key="id" default-expand-all highlight-current :expand-on-click-node="false" @node-click="selectOrg">
          <template #default="{ data }">
            <div class="og-tree-node"><span class="og-node-icon" :class="data.level"><el-icon><OfficeBuilding v-if="data.level === 'org'" /><User v-else /></el-icon></span><span>{{ data.label }}</span><em v-if="data.count">{{ data.count }} 人</em></div>
          </template>
        </el-tree>
      </el-card>

      <el-card shadow="never" class="og-table-card">
        <div class="og-card-head"><h3>组织列表</h3><span>双击查看组织详情</span></div>
        <el-table :data="orgs" row-key="id" @row-dblclick="openOrg">
          <el-table-column label="组织名称" min-width="200">
            <template #default="{ row }"><div class="og-name"><span class="og-avatar">{{ row.name.slice(0, 1) }}</span><div><b>{{ row.name }}</b><em>{{ row.code }}</em></div></div></template>
          </el-table-column>
          <el-table-column prop="parent" label="上级组织" width="140" show-overflow-tooltip />
          <el-table-column prop="leader" label="负责人" width="100" />
          <el-table-column label="部门" width="75" align="right"><template #default="{ row }">{{ row.depts }} 个</template></el-table-column>
          <el-table-column label="用户" width="75" align="right"><template #default="{ row }">{{ row.users }} 人</template></el-table-column>
          <el-table-column prop="tenant" label="关联租户" width="140" show-overflow-tooltip />
          <el-table-column label="状态" width="85"><template #default="{ row }"><el-tag size="small" :type="row.status === 'ACTIVE' ? 'success' : 'info'" effect="plain">{{ row.status === 'ACTIVE' ? '启用' : '停用' }}</el-tag></template></el-table-column>
          <el-table-column label="操作" width="110" fixed="right"><template #default="{ row }"><el-button text type="primary" size="small" @click.stop="openOrg(row)">详情</el-button></template></el-table-column>
        </el-table>
      </el-card>
    </div>

    <el-drawer v-model="detailVisible" title="组织详情" size="42%" @closed="current = null">
      <div v-if="current" class="og-detail">
        <div class="og-detail-head"><span class="og-avatar large">{{ current.name.slice(0, 1) }}</span><div><b>{{ current.name }}</b><span>{{ current.code }} · {{ current.parent }}</span></div><el-tag :type="current.status === 'ACTIVE' ? 'success' : 'info'" effect="plain">{{ current.status === 'ACTIVE' ? '启用' : '停用' }}</el-tag></div>
        <div class="og-detail-grid"><div><span>负责人</span><b>{{ current.leader }}</b></div><div><span>联系电话</span><b>{{ current.phone }}</b></div><div><span>部门数量</span><b>{{ current.depts }} 个</b></div><div><span>用户数量</span><b>{{ current.users }} 人</b></div><div><span>关联租户</span><b>{{ current.tenant }}</b></div><div><span>创建时间</span><b>{{ current.createdAt }}</b></div></div>
        <div class="og-section-title">下属部门</div>
        <div class="og-depts"><div v-for="dept in current.deptList" :key="dept.name" class="og-dept"><el-icon><User /></el-icon><b>{{ dept.name }}</b><span>{{ dept.leader }}</span><em>{{ dept.users }} 人</em></div></div>
        <div class="og-section-title">组织成员</div>
        <div class="og-members"><span v-for="member in current.userList" :key="member">{{ member }}</span></div>
        <div class="og-detail-actions"><el-button @click="detailVisible = false">关闭</el-button><el-button type="primary" @click="saveDemo">保存组织配置</el-button></div>
      </div>
    </el-drawer>

    <HuDialog v-model="createVisible" title="新增组织" width="500px">
      <el-form label-width="88px"><el-form-item label="组织名称"><el-input placeholder="如：尾坑水库管理所" /></el-form-item><el-form-item label="上级组织"><el-input placeholder="选择或输入上级组织" /></el-form-item><el-form-item label="负责人"><el-input placeholder="请输入负责人姓名" /></el-form-item><el-form-item label="关联租户"><el-input placeholder="如：WKSK" /></el-form-item></el-form>
      <template #footer><el-button @click="createVisible = false">取消</el-button><el-button type="primary" @click="createDemo">创建组织</el-button></template>
    </HuDialog>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { OfficeBuilding, Plus, Refresh, User } from '@element-plus/icons-vue'
import HuDialog from '@/components/HuDialog.vue'

const createVisible = ref(false)
const detailVisible = ref(false)
const current = ref(null)
const orgs = ref([
  { id: 1, name: '青岚水库管理处', code: 'QLSK-MGT', parent: '市水利局', leader: '王超管', phone: '138****1201', depts: 3, users: 8, tenant: '青岚水库管理处', status: 'ACTIVE', createdAt: '2025-11-01', deptList: [{ name: '综合办公室', leader: '赵主任', users: 3 }, { name: '工程技术科', leader: '陈工', users: 3 }, { name: '巡检班组', leader: '张巡检', users: 2 }], userList: ['王超管', '赵主任', '陈工', '张巡检', '李工', '李值班'] },
  { id: 2, name: '尾坑水库管理所', code: 'WKSK-MGT', parent: '市水利局', leader: '陈工', phone: '139****5308', depts: 2, users: 6, tenant: '尾坑水库管理所', status: 'ACTIVE', createdAt: '2026-10-15', deptList: [{ name: '运行管理组', leader: '陈工', users: 2 }, { name: '现场巡检组', leader: '张巡检', users: 4 }], userList: ['陈工', '张巡检', '李工', '赵班长', '巡检A', '巡检B'] },
  { id: 3, name: '市水利局', code: 'SLJ', parent: '—', leader: '赵主任', phone: '137****0011', depts: 2, users: 4, tenant: '市水利局测试租户', status: 'ACTIVE', createdAt: '2025-01-01', deptList: [{ name: '建设管理科', leader: '赵主任', users: 2 }, { name: '安全监督科', leader: '孙专家', users: 2 }], userList: ['赵主任', '孙专家', '刘管理员', '测试用户A'] },
  { id: 4, name: '第三方运维单位', code: 'OPS-PARTNER', parent: '市水利局', leader: '周工', phone: '136****6612', depts: 1, users: 3, tenant: '第三方运维单位', status: 'ACTIVE', createdAt: '2026-08-01', deptList: [{ name: '设备运维组', leader: '周工', users: 3 }], userList: ['周工', '运维A', '运维B'] }
])
const treeData = computed(() => [{ id: 'root', label: '市水利局', level: 'root', count: 4, children: [{ id: 'ql', label: '青岚水库管理处', level: 'org', count: 8, children: [{ id: 'ql-1', label: '综合办公室', level: 'dept', count: 3 }, { id: 'ql-2', label: '工程技术科', level: 'dept', count: 3 }, { id: 'ql-3', label: '巡检班组', level: 'dept', count: 2 }] }, { id: 'wk', label: '尾坑水库管理所', level: 'org', count: 6, children: [{ id: 'wk-1', label: '运行管理组', level: 'dept', count: 2 }, { id: 'wk-2', label: '现场巡检组', level: 'dept', count: 4 }] }, { id: 'ops', label: '第三方运维单位', level: 'org', count: 3, children: [{ id: 'ops-1', label: '设备运维组', level: 'dept', count: 3 }] }] }])
const statCards = computed(() => [
  { label: '组织机构', value: orgs.value.length, unit: '个', note: '含管理处、管理所及运维单位' },
  { label: '下属部门', value: orgs.value.reduce((sum, o) => sum + o.depts, 0), unit: '个', note: '按组织层级划分' },
  { label: '组织成员', value: orgs.value.reduce((sum, o) => sum + o.users, 0), unit: '人', note: '已归属组织的账号' },
  { label: '关联租户', value: new Set(orgs.value.map((o) => o.tenant)).size, unit: '个', note: '组织与租户一对一关联' }
])
function selectOrg(data) { const found = orgs.value.find((org) => data.label.includes(org.name) || org.name.includes(data.label)); if (found) openOrg(found) }
function openOrg(row) { current.value = row; detailVisible.value = true }
function refreshDemo() { ElMessage.success('原型数据已刷新') }
function saveDemo() { ElMessage.success('组织配置已保存（前端原型演示）') }
function createDemo() { createVisible.value = false; ElMessage.success('组织已创建（前端原型演示）') }
</script>

<style scoped>
.og-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.og-stat { min-height: 88px; padding: 15px 18px; border-radius: 10px; background: var(--el-bg-color); border: 1px solid var(--el-border-color-lighter); box-shadow: 0 2px 10px rgba(20,40,70,.04); }
.og-stat span { display: block; color: var(--el-text-color-secondary); font-size: 12px; }
.og-stat b { display: block; margin-top: 2px; color: var(--el-text-color-primary); font-size: 27px; line-height: 1.2; font-weight: 500; }
.og-stat b small { margin-left: 3px; color: var(--el-text-color-secondary); font-size: 12px; font-weight: 400; }
.og-stat em { display: block; margin-top: 1px; color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.og-layout { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 14px; margin-top: 14px; align-items: start; }
.og-tree-card, .og-table-card { min-width: 0; }
.og-card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-bottom: 10px; border-bottom: 1px solid var(--el-border-color-lighter); }
.og-card-head h3 { margin: 0; color: var(--el-text-color-primary); font-size: 13px; font-weight: 600; }
.og-card-head span { color: var(--el-text-color-placeholder); font-size: 10px; }
.og-tree-card :deep(.el-card__body) { padding: 14px; }
.og-tree-card :deep(.el-tree) { margin-top: 8px; background: transparent; color: var(--el-text-color-regular); }
.og-tree-card :deep(.el-tree-node__content) { height: 34px; border-radius: 5px; }
.og-tree-card :deep(.el-tree-node__content:hover) { background: var(--el-fill-color-lighter); }
.og-tree-node { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 12px; }
.og-node-icon { display: inline-flex; color: var(--el-color-primary); font-size: 14px; }
.og-node-icon.dept { color: var(--el-text-color-secondary); }
.og-tree-node em { margin-left: auto; color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; }
.og-name { display: flex; align-items: center; gap: 9px; min-width: 0; }
.og-avatar { flex: none; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; background: var(--el-color-primary-light-9); color: var(--el-color-primary); font-size: 13px; font-weight: 600; }
.og-avatar.large { width: 42px; height: 42px; border-radius: 11px; font-size: 17px; }
.og-name b { display: block; color: var(--el-text-color-primary); font-size: 12px; font-weight: 500; }
.og-name em { display: block; margin-top: 1px; color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; }
.og-detail { padding: 0 4px 20px; }
.og-detail-head { display: flex; align-items: center; gap: 11px; padding-bottom: 14px; border-bottom: 1px solid var(--el-border-color-lighter); }
.og-detail-head > div:nth-child(2) { flex: 1; min-width: 0; }
.og-detail-head b { display: block; color: var(--el-text-color-primary); font-size: 17px; font-weight: 600; }
.og-detail-head span { display: block; margin-top: 2px; color: var(--el-text-color-secondary); font-size: 11px; }
.og-detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 20px; margin-top: 12px; }
.og-detail-grid div { display: flex; justify-content: space-between; gap: 10px; padding: 9px 0; border-bottom: 1px dashed var(--el-border-color-lighter); }
.og-detail-grid span { color: var(--el-text-color-secondary); font-size: 12px; }
.og-detail-grid b { color: var(--el-text-color-primary); font-size: 12px; font-weight: 500; text-align: right; }
.og-section-title { margin: 20px 0 8px; color: var(--el-text-color-primary); font-size: 13px; font-weight: 600; }
.og-depts { display: flex; flex-direction: column; gap: 6px; }
.og-dept { display: flex; align-items: center; gap: 8px; padding: 9px 10px; border-radius: 6px; background: var(--el-fill-color-lighter); color: var(--el-text-color-secondary); }
.og-dept b { flex: 1; color: var(--el-text-color-primary); font-size: 12px; font-weight: 500; }
.og-dept span { font-size: 11px; }
.og-dept em { color: var(--el-text-color-placeholder); font-size: 10px; font-style: normal; }
.og-members { display: flex; flex-wrap: wrap; gap: 7px; }
.og-members span { padding: 4px 9px; border-radius: 99px; background: var(--el-fill-color-lighter); color: var(--el-text-color-regular); font-size: 11px; }
.og-detail-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 22px; }
@media (max-width: 1200px) { .og-layout { grid-template-columns: 1fr; } .og-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 760px) { .og-stats { grid-template-columns: 1fr; } }
</style>
