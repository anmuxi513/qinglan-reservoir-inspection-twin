<script lang="ts" setup>
import { computed, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  ElButton,
  ElDescriptions,
  ElDescriptionsItem,
  ElDrawer,
  ElInput,
  ElMessage,
  ElPagination,
  ElProgress,
  ElSelect,
  ElOption,
  ElTable,
  ElTableColumn,
  ElTag,
} from 'element-plus';

defineOptions({ name: 'WaterTenantPage' });

const tenants = ref([
  { id: 1, name: '示范水库管理处', code: 'QLSK', admin: '王超管', contact: '138****1201', users: 8, projects: 1, storage: 23.4, quota: 50, expireAt: '2027-10-31', status: 'ACTIVE', createdAt: '2025-11-01' },
  { id: 2, name: '尾坑水库管理所', code: 'WKSK', admin: '陈工', contact: '139****5308', users: 6, projects: 1, storage: 18.7, quota: 50, expireAt: '2027-11-30', status: 'ACTIVE', createdAt: '2026-10-15' },
  { id: 3, name: '市水利局测试租户', code: 'SLJ-TEST', admin: '刘管理员', contact: '137****8820', users: 4, projects: 2, storage: 5.2, quota: 20, expireAt: '2026-12-31', status: 'DISABLED', createdAt: '2026-06-20' },
  { id: 4, name: '第三方运维单位', code: 'OPS-PARTNER', admin: '周工', contact: '136****6612', users: 3, projects: 1, storage: 2.1, quota: 10, expireAt: '2027-03-31', status: 'ACTIVE', createdAt: '2026-08-01' },
]);
const keyword = ref('');
const status = ref('');
const page = ref(1);
const pageSize = ref(10);
const detailVisible = ref(false);
const detail = ref<any>(null);

const stats = computed(() => [
  { label: '租户总数', value: tenants.value.length, unit: '个', note: '平台当前接入租户' },
  { label: '启用租户', value: tenants.value.filter((t) => t.status === 'ACTIVE').length, unit: '个', note: '正常使用中的租户' },
  { label: '平台用户', value: tenants.value.reduce((n, t) => n + t.users, 0), unit: '人', note: '跨租户用户合计' },
  { label: '项目 / 水库', value: tenants.value.reduce((n, t) => n + t.projects, 0), unit: '个', note: '租户下关联项目' },
]);
const filtered = computed(() => tenants.value.filter((row) => {
  if (status.value && row.status !== status.value) return false;
  const kw = keyword.value.trim();
  return !kw || (row.name + row.code + row.admin).includes(kw);
}));
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
function reset() { keyword.value = ''; status.value = ''; page.value = 1; }
function openDetail(row: any) { detail.value = row; detailVisible.value = true; }
function toggle(row: any) { row.status = row.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE'; ElMessage.success(row.name + ' 状态已切换'); }
function save() { ElMessage.success('租户配置已保存（原型演示）'); }
</script>

<template>
  <Page description="多单位 / 多水库独立租户 · 用户归属 · 项目授权 · 数据隔离" title="租户管理">
    <div class="flex flex-col gap-4">
      <div class="flex justify-end gap-2"><ElButton @click="ElMessage.success('原型数据已刷新')">刷新</ElButton><ElButton type="primary" @click="ElMessage.info('新建租户（原型演示）')">新建租户</ElButton></div>

      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div v-for="item in stats" :key="item.label" class="rounded-lg border border-border bg-card px-4 py-3"><p class="text-[11px] text-muted-foreground">{{ item.label }}</p><p class="mt-1 flex items-baseline gap-1"><span class="text-xl font-semibold tabular-nums text-foreground">{{ item.value }}</span><span class="text-[11px] text-muted-foreground">{{ item.unit }}</span></p><p class="mt-0.5 text-[11px] text-muted-foreground">{{ item.note }}</p></div>
      </div>

      <div class="rounded-lg border border-border bg-card p-3">
        <div class="flex flex-wrap items-end gap-3">
          <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">关键词</span><ElInput v-model="keyword" clearable placeholder="租户名称 / 编码 / 管理员" size="small" class="w-64" /></div>
          <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">状态</span><ElSelect v-model="status" clearable placeholder="全部状态" size="small" class="w-36"><ElOption label="启用" value="ACTIVE" /><ElOption label="停用" value="DISABLED" /></ElSelect></div>
          <div class="ml-auto flex gap-2"><ElButton size="small" @click="reset">重置</ElButton><ElButton size="small" type="primary" @click="page = 1">查询</ElButton></div>
        </div>
      </div>

      <div class="rounded-lg border border-border bg-card">
        <ElTable :data="paged" stripe style="width: 100%">
          <ElTableColumn label="租户" min-width="220"><template #default="{ row }"><div class="flex items-center gap-3"><div class="grid size-8 place-items-center rounded-md bg-primary/10 text-sm font-semibold text-primary">{{ row.name.slice(0, 1) }}</div><div><p class="text-sm text-foreground">{{ row.name }}</p><p class="mt-1 text-[11px] text-muted-foreground">{{ row.code }}</p></div></div></template></ElTableColumn>
          <ElTableColumn label="管理员" prop="admin" width="100" /><ElTableColumn label="联系方式" prop="contact" width="130" />
          <ElTableColumn label="用户数" prop="users" width="80" align="right" /><ElTableColumn label="项目数" prop="projects" width="80" align="right" />
          <ElTableColumn label="存储" width="150"><template #default="{ row }"><div class="flex flex-col gap-1"><ElProgress :percentage="Math.round((row.storage / row.quota) * 100)" :show-text="false" :stroke-width="5" /><span class="text-[10px] text-muted-foreground">{{ row.storage }} GB / {{ row.quota }} GB</span></div></template></ElTableColumn>
          <ElTableColumn label="到期时间" prop="expireAt" width="110" />
          <ElTableColumn label="状态" width="90"><template #default="{ row }"><ElTag :type="row.status === 'ACTIVE' ? 'success' : 'info'" effect="light" size="small">{{ row.status === 'ACTIVE' ? '启用' : '停用' }}</ElTag></template></ElTableColumn>
          <ElTableColumn label="操作" fixed="right" width="130"><template #default="{ row }"><ElButton link size="small" type="primary" @click="openDetail(row)">详情</ElButton><ElButton link size="small" @click="toggle(row)">{{ row.status === 'ACTIVE' ? '停用' : '启用' }}</ElButton></template></ElTableColumn>
        </ElTable>
        <div class="flex items-center justify-between border-t border-border px-3 py-2"><span class="text-[11px] text-muted-foreground">共 {{ filtered.length }} 个租户</span><ElPagination v-model:current-page="page" v-model:page-size="pageSize" :total="filtered.length" background layout="prev, pager, next" size="small" /></div>
      </div>
    </div>

    <ElDrawer v-model="detailVisible" title="租户详情" size="48%" destroy-on-close>
      <div v-if="detail" class="flex flex-col gap-4">
        <div class="flex items-center gap-3 rounded-lg border border-border bg-card p-4"><div class="grid size-11 place-items-center rounded-lg bg-primary/10 text-lg font-semibold text-primary">{{ detail.name.slice(0, 1) }}</div><div><p class="font-semibold text-foreground">{{ detail.name }}</p><p class="mt-1 text-xs text-muted-foreground">{{ detail.code }} · 创建于 {{ detail.createdAt }}</p></div><ElTag class="ml-auto" :type="detail.status === 'ACTIVE' ? 'success' : 'info'" effect="light">{{ detail.status === 'ACTIVE' ? '启用' : '停用' }}</ElTag></div>
        <div class="rounded-lg border border-border bg-card p-4"><ElDescriptions :column="2" border size="small"><ElDescriptionsItem label="管理员">{{ detail.admin }}</ElDescriptionsItem><ElDescriptionsItem label="联系方式">{{ detail.contact }}</ElDescriptionsItem><ElDescriptionsItem label="用户数">{{ detail.users }} 人</ElDescriptionsItem><ElDescriptionsItem label="项目数">{{ detail.projects }} 个</ElDescriptionsItem><ElDescriptionsItem label="存储空间">{{ detail.storage }} GB / {{ detail.quota }} GB</ElDescriptionsItem><ElDescriptionsItem label="到期时间">{{ detail.expireAt }}</ElDescriptionsItem></ElDescriptions></div>
        <div class="rounded-lg border border-border bg-card p-4"><p class="mb-2 text-sm font-semibold text-foreground">数据隔离与授权</p><p class="text-xs leading-6 text-muted-foreground">租户内用户、巡检任务、病害、工单与三维数据独立隔离；平台管理员可跨租户查看，业务用户仅能访问授权项目。</p></div>
        <div class="flex justify-end gap-2"><ElButton @click="detailVisible = false">关闭</ElButton><ElButton type="primary" @click="save">保存配置</ElButton></div>
      </div>
    </ElDrawer>
  </Page>
</template>
