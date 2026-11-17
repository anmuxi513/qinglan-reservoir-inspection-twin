<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  ElButton,
  ElDescriptions,
  ElDescriptionsItem,
  ElDrawer,
  ElMessage,
  ElOption,
  ElPagination,
  ElSelect,
  ElTable,
  ElTableColumn,
  ElTag,
} from 'element-plus';

import { ackAlarm, fetchAlarms } from '#/business/api';
import { useUserStore } from '#/business/stores/user';
import { ALARM_LEVEL_MAP, ALARM_LEVEL_TAG, ALARM_STATUS_MAP } from '#/business/utils/dict';
import { can, PERMISSIONS } from '#/business/utils/permission';

defineOptions({ name: 'WaterMonitorPage' });
const userStore = useUserStore();
userStore.ensureDemoUser();
const canAck = computed(() => can(userStore.user, PERMISSIONS.ALARM_ACK));
const loading = ref(false);
const rows = ref<any[]>([]);
const level = ref('');
const status = ref('');
const page = ref(1);
const pageSize = ref(10);
const detailVisible = ref(false);
const detail = ref<any>(null);
const filtered = computed(() => rows.value.filter((a) => (!level.value || a.level === level.value) && (!status.value || a.status === status.value)));
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
const stats = computed(() => [
  { label: '未处理告警', value: rows.value.filter((a) => a.status === 'UNREAD').length, unit: '条', note: '需值班人员确认' },
  { label: '已确认', value: rows.value.filter((a) => a.status === 'ACKED').length, unit: '条', note: '进入处置流程' },
  { label: '重要及以上', value: rows.value.filter((a) => ['RED', 'ORANGE'].includes(a.level)).length, unit: '条', note: '橙色 / 红色告警' },
  { label: '告警总数', value: rows.value.length, unit: '条', note: '本次查询范围' },
]);
async function load() { loading.value = true; try { const data = await fetchAlarms(); rows.value = Array.isArray(data) ? data : data.list || []; } catch (e: any) { ElMessage.error(e?.message || '告警加载失败'); } finally { loading.value = false; } }
function reset() { level.value = ''; status.value = ''; page.value = 1; }
function openDetail(row: any) { detail.value = row; detailVisible.value = true; }
async function confirm(row: any) {
  if (!canAck.value) { ElMessage.warning('当前角色无告警确认权限'); return; }
  try { const updated = await ackAlarm(row.id); Object.assign(row, updated, { status: 'ACKED' }); if (detail.value) detail.value.status = 'ACKED'; ElMessage.success('告警已确认'); await load(); }
  catch (e: any) { ElMessage.error(e?.message || '确认失败'); }
}
onMounted(load);
</script>

<template>
  <Page description="告警分级 · 值班处置 · 确认留痕" title="监测预警">
    <div class="flex flex-col gap-4">
      <div class="flex justify-end gap-2"><ElButton :loading="loading" @click="load">刷新</ElButton><ElButton type="primary" @click="ElMessage.info('监测规则配置（原型演示）')">告警规则</ElButton></div>
      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4"><div v-for="item in stats" :key="item.label" class="rounded-lg border border-border bg-card px-4 py-3"><p class="text-[11px] text-muted-foreground">{{ item.label }}</p><p class="mt-1 flex items-baseline gap-1"><span class="text-xl font-semibold tabular-nums text-foreground">{{ item.value }}</span><span class="text-[11px] text-muted-foreground">{{ item.unit }}</span></p><p class="mt-0.5 text-[11px] text-muted-foreground">{{ item.note }}</p></div></div>
      <div class="rounded-lg border border-border bg-card p-3"><div class="flex flex-wrap items-end gap-3"><div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">告警等级</span><ElSelect v-model="level" clearable placeholder="全部等级" size="small" class="w-36"><ElOption v-for="(label, value) in ALARM_LEVEL_MAP" :key="value" :label="label" :value="value" /></ElSelect></div><div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">处理状态</span><ElSelect v-model="status" clearable placeholder="全部状态" size="small" class="w-36"><ElOption v-for="(label, value) in ALARM_STATUS_MAP" :key="value" :label="label" :value="value" /></ElSelect></div><div class="ml-auto flex gap-2"><ElButton size="small" @click="reset">重置</ElButton><ElButton size="small" type="primary" @click="page = 1">查询</ElButton></div></div></div>
      <div class="rounded-lg border border-border bg-card"><ElTable v-loading="loading" :data="paged" stripe style="width: 100%"><ElTableColumn label="告警标题" min-width="240"><template #default="{ row }"><div><p class="text-sm text-foreground">{{ row.title }}</p><p class="mt-1 text-[11px] text-muted-foreground">{{ row.source || row.point || '监测点' }}</p></div></template></ElTableColumn><ElTableColumn label="等级" width="90"><template #default="{ row }"><ElTag :type="ALARM_LEVEL_TAG[row.level] || 'info'" effect="light" size="small">{{ ALARM_LEVEL_MAP[row.level] || row.level }}</ElTag></template></ElTableColumn><ElTableColumn label="告警值" prop="value" width="100" /><ElTableColumn label="阈值" prop="threshold" width="100" /><ElTableColumn label="状态" width="90"><template #default="{ row }"><ElTag :type="row.status === 'UNREAD' ? 'danger' : 'success'" effect="light" size="small">{{ ALARM_STATUS_MAP[row.status] || row.status }}</ElTag></template></ElTableColumn><ElTableColumn label="时间" prop="time" min-width="160" /><ElTableColumn label="操作" fixed="right" width="130"><template #default="{ row }"><ElButton link size="small" type="primary" @click="openDetail(row)">详情</ElButton><ElButton v-if="row.status === 'UNREAD'" link size="small" @click="confirm(row)">确认</ElButton></template></ElTableColumn></ElTable><div class="flex items-center justify-between border-t border-border px-3 py-2"><span class="text-[11px] text-muted-foreground">共 {{ filtered.length }} 条告警</span><ElPagination v-model:current-page="page" v-model:page-size="pageSize" :total="filtered.length" background layout="prev, pager, next" size="small" /></div></div>
    </div>

    <ElDrawer v-model="detailVisible" title="告警详情" size="44%" destroy-on-close>
      <div v-if="detail" class="flex flex-col gap-4">
        <div class="flex items-start justify-between rounded-lg border border-border bg-card p-4"><div><p class="text-base font-semibold text-foreground">{{ detail.title }}</p><p class="mt-1 text-xs text-muted-foreground">{{ detail.source || detail.point || '监测点' }}</p></div><ElTag :type="ALARM_LEVEL_TAG[detail.level] || 'info'" effect="light">{{ ALARM_LEVEL_MAP[detail.level] || detail.level }}</ElTag></div>
        <div class="rounded-lg border border-border bg-card p-4"><ElDescriptions :column="2" border size="small"><ElDescriptionsItem label="告警值">{{ detail.value }}</ElDescriptionsItem><ElDescriptionsItem label="阈值">{{ detail.threshold }}</ElDescriptionsItem><ElDescriptionsItem label="状态">{{ ALARM_STATUS_MAP[detail.status] || detail.status }}</ElDescriptionsItem><ElDescriptionsItem label="时间">{{ detail.time || '—' }}</ElDescriptionsItem></ElDescriptions></div>
        <div class="rounded-lg border border-border bg-card p-4"><p class="mb-2 text-sm font-semibold text-foreground">处置要求</p><p class="text-xs leading-6 text-muted-foreground">值班人员确认后进入处置流程；紧急告警需立即通知工程管理员并记录处置过程。</p></div>
        <div class="flex justify-end gap-2"><ElButton @click="detailVisible = false">关闭</ElButton><ElButton type="primary" :disabled="detail.status !== 'UNREAD'" @click="confirm(detail)">确认告警</ElButton></div>
      </div>
    </ElDrawer>
  </Page>
</template>
