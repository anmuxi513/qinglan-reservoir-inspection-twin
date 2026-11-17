<script lang="ts" setup>
import { computed, ref } from 'vue';
import { Page } from '@vben/common-ui';
import { ElButton, ElInput, ElMessage, ElPagination, ElTable, ElTableColumn, ElTag } from 'element-plus';
defineOptions({ name: 'WaterOrgPage' });
const keyword = ref('');
const orgs = ref([
  { id: 1, name: '示范水库管理处', code: 'QLSK-MGT', parent: '市水利局', leader: '王超管', phone: '138****1201', depts: 3, users: 8, tenant: '示范水库管理处', status: 'ACTIVE' },
  { id: 2, name: '尾坑水库管理所', code: 'WKSK-MGT', parent: '市水利局', leader: '陈工', phone: '139****5308', depts: 2, users: 6, tenant: '尾坑水库管理所', status: 'ACTIVE' },
  { id: 3, name: '市水利局', code: 'SLJ', parent: '—', leader: '赵主任', phone: '137****0011', depts: 2, users: 4, tenant: '市水利局测试租户', status: 'ACTIVE' },
  { id: 4, name: '第三方运维单位', code: 'OPS-PARTNER', parent: '市水利局', leader: '周工', phone: '136****6612', depts: 1, users: 3, tenant: '第三方运维单位', status: 'ACTIVE' },
]);
const stats = computed(() => [
  { label: '组织机构', value: orgs.value.length, unit: '个', note: '含管理处、管理所及运维单位' },
  { label: '下属部门', value: orgs.value.reduce((n, o) => n + o.depts, 0), unit: '个', note: '按组织层级划分' },
  { label: '组织成员', value: orgs.value.reduce((n, o) => n + o.users, 0), unit: '人', note: '已归属组织的账号' },
  { label: '关联租户', value: new Set(orgs.value.map((o) => o.tenant)).size, unit: '个', note: '组织与租户关联' },
]);
const filtered = computed(() => orgs.value.filter((o) => !keyword.value.trim() || (o.name + o.code + o.leader).includes(keyword.value.trim())));
</script>

<template>
  <Page description="组织机构 · 部门层级 · 负责人 · 用户归属" title="组织管理">
    <div class="flex flex-col gap-4">
      <div class="flex justify-end gap-2"><ElButton @click="ElMessage.success('原型数据已刷新')">刷新</ElButton><ElButton type="primary" @click="ElMessage.info('新增组织（原型演示）')">新增组织</ElButton></div>
      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4"><div v-for="item in stats" :key="item.label" class="rounded-lg border border-border bg-card px-4 py-3"><p class="text-[11px] text-muted-foreground">{{ item.label }}</p><p class="mt-1 flex items-baseline gap-1"><span class="text-xl font-semibold tabular-nums text-foreground">{{ item.value }}</span><span class="text-[11px] text-muted-foreground">{{ item.unit }}</span></p><p class="mt-0.5 text-[11px] text-muted-foreground">{{ item.note }}</p></div></div>
      <div class="rounded-lg border border-border bg-card p-3"><div class="flex flex-wrap items-end gap-3"><div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">关键词</span><ElInput v-model="keyword" clearable placeholder="机构名称 / 编码 / 负责人" size="small" class="w-64" /></div><div class="ml-auto flex gap-2"><ElButton size="small" @click="keyword = ''">重置</ElButton><ElButton size="small" type="primary">查询</ElButton></div></div></div>
      <div class="rounded-lg border border-border bg-card"><ElTable :data="filtered" stripe style="width: 100%"><ElTableColumn label="机构名称" min-width="220"><template #default="{ row }"><div><p class="text-sm text-foreground">{{ row.name }}</p><p class="mt-1 text-[11px] text-muted-foreground">{{ row.code }}</p></div></template></ElTableColumn><ElTableColumn label="上级机构" prop="parent" min-width="140" /><ElTableColumn label="负责人" prop="leader" width="100" /><ElTableColumn label="联系电话" prop="phone" width="130" /><ElTableColumn label="部门数" prop="depts" width="90" align="right" /><ElTableColumn label="成员数" prop="users" width="90" align="right" /><ElTableColumn label="组织成员" min-width="160"><template #default="{ row }"><span class="text-xs text-muted-foreground">{{ row.users }} 人已归属</span></template></ElTableColumn><ElTableColumn label="操作" fixed="right" width="100"><template #default><ElButton link size="small" type="primary" @click="ElMessage.info('组织详情（原型演示）')">详情</ElButton></template></ElTableColumn></ElTable><div class="flex items-center justify-between border-t border-border px-3 py-2"><span class="text-[11px] text-muted-foreground">共 {{ filtered.length }} 个组织</span><ElPagination :total="filtered.length" :page-size="10" layout="prev, pager, next" size="small" /></div></div>
    </div>
  </Page>
</template>
