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
  ElTimeline,
  ElTimelineItem,
} from 'element-plus';

import { fetchWorkorders } from '#/business/api';

defineOptions({ name: 'WaterWorkOrderPage' });

const loading = ref(false);
const rows = ref<any[]>([]);
const page = ref(1);
const pageSize = ref(10);
const filterStatus = ref('');
const detailVisible = ref(false);
const detail = ref<any>(null);

const statusMap: Record<string, string> = { PENDING: '待派单', PROCESSING: '处理中', DONE: '待复核', CLOSED: '已闭环', OVERDUE: '已逾期' };
const statusTag = (s: string) => ({ PENDING: 'warning', PROCESSING: 'primary', DONE: 'success', CLOSED: 'info', OVERDUE: 'danger' }[s] || 'info');
const levelTag = (l: string) => ({ 'Ⅰ': 'danger', 'Ⅱ': 'warning', 'Ⅲ': 'primary', 'Ⅳ': 'info' }[l] || 'info');
const categoryMap: Record<string, string> = { CR: '裂缝', SP: '渗漏/渗水', CS: '剥落/露筋', SL: '护坡塌陷/冲沟', MS: '金属结构锈蚀', JT: '止水失效', BI: '生物侵害', DF: '形变位移' };
const statusOptions = Object.entries(statusMap).map(([value, label]) => ({ value, label }));
const filtered = computed(() => rows.value.filter((r) => !filterStatus.value || r.status === filterStatus.value));
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
const stats = computed(() => [
  { label: '全部工单', value: rows.value.length, note: '当前工单总数' },
  { label: '待派单', value: rows.value.filter((r) => r.status === 'PENDING').length, note: '需要确认处置人' },
  { label: '处理中', value: rows.value.filter((r) => r.status === 'PROCESSING').length, note: '现场处置进行中' },
  { label: '已闭环', value: rows.value.filter((r) => r.status === 'CLOSED').length, note: '已完成闭环工单' },
]);
async function load() { loading.value = true; try { const data = await fetchWorkorders(); rows.value = data || []; } catch (e: any) { ElMessage.error(e?.message || '工单加载失败'); } finally { loading.value = false; } }
function openDetail(row: any) { detail.value = row; detailVisible.value = true; }
function remind(row: any) { ElMessage.success('已向 ' + (row.assignee || '处置人') + ' 发送督办提醒'); }
function reset() { filterStatus.value = ''; page.value = 1; }
onMounted(load);
</script>

<template>
  <Page description="病害处置工单 · 派发 · 跟踪 · 督办 · 闭环" title="工单管理">
    <div class="flex flex-col gap-4">
      <div class="flex justify-end gap-2"><ElButton :loading="loading" @click="load">刷新</ElButton><ElButton type="primary" @click="ElMessage.info('请在病害详情中生成工单')">新建工单</ElButton></div>

      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div v-for="item in stats" :key="item.label" class="rounded-lg border border-border bg-card px-4 py-3"><p class="text-[11px] text-muted-foreground">{{ item.label }}</p><p class="mt-1 text-xl font-semibold tabular-nums text-foreground">{{ item.value }}</p><p class="mt-0.5 text-[11px] text-muted-foreground">{{ item.note }}</p></div>
      </div>

      <div class="rounded-lg border border-border bg-card p-3">
        <div class="flex flex-wrap items-end gap-3">
          <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">工单状态</span><ElSelect v-model="filterStatus" clearable placeholder="全部状态" size="small" class="w-40"><ElOption v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" /></ElSelect></div>
          <div class="ml-auto flex gap-2"><ElButton size="small" @click="reset">重置</ElButton><ElButton size="small" type="primary" @click="page = 1">查询</ElButton></div>
        </div>
      </div>

      <div class="rounded-lg border border-border bg-card">
        <ElTable v-loading="loading" :data="paged" stripe style="width: 100%">
          <ElTableColumn label="工单编号" prop="code" width="180" />
          <ElTableColumn label="关联病害" min-width="170"><template #default="{ row }"><ElButton link type="primary" size="small" @click="openDetail(row)">{{ row.defectCode || '对应病害 #' + row.defectId }}</ElButton></template></ElTableColumn>
          <ElTableColumn label="病害类别" width="130"><template #default="{ row }"><ElTag v-if="row.category" effect="light" size="small">{{ categoryMap[row.category] || row.category }}</ElTag><span v-else class="text-xs text-muted-foreground">—</span></template></ElTableColumn>
          <ElTableColumn label="等级" width="80"><template #default="{ row }"><ElTag v-if="row.level" :type="levelTag(row.level)" effect="light" size="small">{{ row.level }}级</ElTag><span v-else class="text-xs text-muted-foreground">—</span></template></ElTableColumn>
          <ElTableColumn label="处置人" prop="assignee" width="110" />
          <ElTableColumn label="整改期限" prop="deadline" width="120" />
          <ElTableColumn label="状态" width="110"><template #default="{ row }"><ElTag :type="statusTag(row.status)" effect="light" size="small">{{ statusMap[row.status] || row.status }}</ElTag></template></ElTableColumn>
          <ElTableColumn label="操作" fixed="right" width="140"><template #default="{ row }"><ElButton link size="small" type="primary" @click="openDetail(row)">详情</ElButton><ElButton link size="small" @click="remind(row)">督办</ElButton></template></ElTableColumn>
        </ElTable>
        <div class="flex items-center justify-between border-t border-border px-3 py-2"><span class="text-[11px] text-muted-foreground">共 {{ filtered.length }} 条工单</span><ElPagination v-model:current-page="page" v-model:page-size="pageSize" :total="filtered.length" background layout="prev, pager, next" size="small" /></div>
      </div>
    </div>

    <ElDrawer v-model="detailVisible" title="工单详情" size="52%" destroy-on-close>
      <div v-if="detail" class="flex flex-col gap-4">
        <div class="flex items-start justify-between rounded-lg border border-border bg-card p-4"><div><p class="font-mono text-lg font-semibold text-foreground">{{ detail.code }}</p><p class="mt-1 text-xs text-muted-foreground">{{ detail.defectCode || '对应病害 #' + detail.defectId }}</p></div><ElTag :type="statusTag(detail.status)" effect="light">{{ statusMap[detail.status] || detail.status }}</ElTag></div>
        <div class="rounded-lg border border-border bg-card p-4"><ElDescriptions :column="2" border size="small"><ElDescriptionsItem label="关联病害">{{ detail.defectCode || '—' }}</ElDescriptionsItem><ElDescriptionsItem label="病害类别">{{ categoryMap[detail.category] || '—' }}</ElDescriptionsItem><ElDescriptionsItem label="风险等级">{{ detail.level ? detail.level + '级' : '—' }}</ElDescriptionsItem><ElDescriptionsItem label="处置人">{{ detail.assignee || '—' }}</ElDescriptionsItem><ElDescriptionsItem label="整改期限">{{ detail.deadline || '—' }}</ElDescriptionsItem><ElDescriptionsItem label="创建时间">{{ detail.createTime || '—' }}</ElDescriptionsItem></ElDescriptions></div>
        <div class="rounded-lg border border-border bg-card p-4"><p class="mb-3 text-sm font-semibold text-foreground">流转记录</p><ElTimeline><ElTimelineItem timestamp="创建工单" placement="top">由病害复核后生成处置工单</ElTimelineItem><ElTimelineItem timestamp="派发" placement="top">指派 {{ detail.assignee || '处置人' }} 负责现场处置</ElTimelineItem><ElTimelineItem timestamp="当前" placement="top">{{ statusMap[detail.status] || detail.status }}</ElTimelineItem></ElTimeline></div>
        <div class="flex justify-end gap-2"><ElButton @click="detailVisible = false">关闭</ElButton><ElButton type="primary" @click="remind(detail)">发送督办提醒</ElButton></div>
      </div>
    </ElDrawer>
  </Page>
</template>
