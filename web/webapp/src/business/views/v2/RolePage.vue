<script lang="ts" setup>
import { computed, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { ElButton, ElInput, ElMessage, ElOption, ElPagination, ElSelect, ElTable, ElTableColumn, ElTag } from 'element-plus';

defineOptions({ name: 'WaterRolePage' });
const keyword = ref('');
const type = ref('');
const roles = ref([
  { id: 1, name: '超级管理员', code: 'SUPER_ADMIN', type: 'SYSTEM', desc: '平台最高权限，管理所有租户、用户、角色和业务数据。', members: 1, scope: '全部租户 / 全部功能', status: 'ACTIVE' },
  { id: 2, name: '工程管理员', code: 'PROJECT_ADMIN', type: 'SYSTEM', desc: '负责工程巡检、病害复核、工单派发和处置闭环。', members: 2, scope: '本租户 / 巡检 + 病害 + 工单', status: 'ACTIVE' },
  { id: 3, name: '巡检员', code: 'INSPECTOR', type: 'SYSTEM', desc: '执行巡检任务、上传现场影像并发起 智能识别。', members: 4, scope: '本租户 / 巡检任务 + 影像', status: 'ACTIVE' },
  { id: 4, name: '值班调度员', code: 'DUTY_DISPATCHER', type: 'SYSTEM', desc: '负责监测告警确认、值班记录和应急调度。', members: 2, scope: '本租户 / 监测预警', status: 'ACTIVE' },
  { id: 5, name: '单位领导', code: 'UNIT_LEADER', type: 'SYSTEM', desc: '查看工程运行、病害风险、工单闭环等汇总数据，不参与具体操作。', members: 1, scope: '本租户 / 全部只读', status: 'ACTIVE' },
  { id: 6, name: '安全监督员', code: 'SAFETY_OFFICER', type: 'CUSTOM', desc: '自定义角色，负责安全检查、隐患督办和整改资料归档。', members: 1, scope: '本租户 / 病害 + 工单只读', status: 'ACTIVE' },
]);
const stats = computed(() => [
  { label: '角色总数', value: roles.value.length, unit: '个', note: '系统角色 5 个 / 自定义 1 个' },
  { label: '系统角色', value: roles.value.filter((r) => r.type === 'SYSTEM').length, unit: '个', note: '平台内置，不可删除' },
  { label: '自定义角色', value: roles.value.filter((r) => r.type === 'CUSTOM').length, unit: '个', note: '按业务需要扩展' },
  { label: '覆盖用户', value: roles.value.reduce((n, r) => n + r.members, 0), unit: '人', note: '已分配角色的账号' },
]);
const filtered = computed(() => roles.value.filter((r) => {
  if (type.value && r.type !== type.value) return false;
  const kw = keyword.value.trim();
  return !kw || (r.name + r.code).includes(kw);
}));
function reset() { keyword.value = ''; type.value = ''; }
</script>

<template>
  <Page description="角色定义 · 权限矩阵 · 成员归属 · 数据范围" title="角色管理">
    <div class="flex flex-col gap-4">
      <div class="flex justify-end gap-2"><ElButton @click="ElMessage.success('原型数据已刷新')">刷新</ElButton><ElButton type="primary" @click="ElMessage.info('新建角色（原型演示）')">新建角色</ElButton></div>
      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4"><div v-for="item in stats" :key="item.label" class="rounded-lg border border-border bg-card px-4 py-3"><p class="text-[11px] text-muted-foreground">{{ item.label }}</p><p class="mt-1 flex items-baseline gap-1"><span class="text-xl font-semibold tabular-nums text-foreground">{{ item.value }}</span><span class="text-[11px] text-muted-foreground">{{ item.unit }}</span></p><p class="mt-0.5 text-[11px] text-muted-foreground">{{ item.note }}</p></div></div>
      <div class="rounded-lg border border-border bg-card p-3"><div class="flex flex-wrap items-end gap-3"><div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">关键词</span><ElInput v-model="keyword" clearable placeholder="角色名称 / 编码" size="small" class="w-56" /></div><div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">类型</span><ElSelect v-model="type" clearable placeholder="全部类型" size="small" class="w-36"><ElOption label="系统角色" value="SYSTEM" /><ElOption label="自定义角色" value="CUSTOM" /></ElSelect></div><div class="ml-auto flex gap-2"><ElButton size="small" @click="reset">重置</ElButton><ElButton size="small" type="primary">查询</ElButton></div></div></div>
      <div class="rounded-lg border border-border bg-card"><ElTable :data="filtered" stripe style="width: 100%"><ElTableColumn label="角色名称" min-width="180"><template #default="{ row }"><div><p class="text-sm text-foreground">{{ row.name }}</p><p class="mt-1 font-mono text-[10px] text-muted-foreground">{{ row.code }}</p></div></template></ElTableColumn><ElTableColumn label="类型" width="100"><template #default="{ row }"><ElTag :type="row.type === 'SYSTEM' ? 'warning' : 'primary'" effect="light" size="small">{{ row.type === 'SYSTEM' ? '系统角色' : '自定义' }}</ElTag></template></ElTableColumn><ElTableColumn label="角色说明" prop="desc" min-width="280" /><ElTableColumn label="权限范围" prop="scope" min-width="220" /><ElTableColumn label="覆盖用户" prop="members" width="90" align="right" /><ElTableColumn label="状态" width="90"><template #default="{ row }"><ElTag type="success" effect="light" size="small">启用</ElTag></template></ElTableColumn><ElTableColumn label="操作" fixed="right" width="120"><template #default><ElButton link size="small" type="primary" @click="ElMessage.info('编辑角色（原型演示）')">编辑</ElButton><ElButton link size="small" @click="ElMessage.info('配置权限（原型演示）')">权限</ElButton></template></ElTableColumn></ElTable><div class="flex items-center justify-between border-t border-border px-3 py-2"><span class="text-[11px] text-muted-foreground">共 {{ filtered.length }} 个角色</span><ElPagination :total="filtered.length" :page-size="10" layout="prev, pager, next" size="small" /></div></div>
    </div>
  </Page>
</template>
