<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  ElButton,
  ElDatePicker,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElDrawer,
  ElEmpty,
  ElForm,
  ElFormItem,
  ElImage,
  ElInput,
  ElMessage,
  ElOption,
  ElPagination,
  ElProgress,
  ElRadioButton,
  ElRadioGroup,
  ElSelect,
  ElStep,
  ElSteps,
  ElTable,
  ElTableColumn,
  ElTag,
  ElUpload,
} from 'element-plus';

import {
  createTask,
  fetchTaskDetail,
  fetchTasks,
  recognizeTask,
  uploadTaskImages,
} from '#/business/api';
import { useUserStore } from '#/business/stores/user';
import { TASK_STATUS_MAP, TASK_STATUS_TAG, TASK_TYPE_MAP } from '#/business/utils/dict';
import { can, PERMISSIONS } from '#/business/utils/permission';

defineOptions({ name: 'WaterInspectionPage' });

const userStore = useUserStore();
userStore.ensureDemoUser();

const loading = ref(false);
const tasks = ref<any[]>([]);
const keyword = ref('');
const status = ref('');
const type = ref('');
const page = ref(1);
const statFilter = ref('');
const pageSize = ref(8);
const createVisible = ref(false);
const detailVisible = ref(false);
const detailLoading = ref(false);
const current = ref<any>(null);
const images = ref<any[]>([]);
const defects = ref<any[]>([]);
const createForm = reactive({ name: '', type: 'DRONE', assignee: '', planDate: '', part: '', priority: '中', range: '', remark: '' });
const canEdit = computed(() => can(userStore.user, PERMISSIONS.INSPECTION_CREATE));

const TASK_META: Record<string, any> = {
  'TK-2026-004': { part: '尾坑水库库岸', priority: '高', range: '库岸 WK0+000 ~ WK0+520', updatedAt: '2026-11-08 10:20' },
  'TK-2026-003': { part: '溢洪道', priority: '中', range: '溢洪道全线', updatedAt: '2026-10-25 09:10' },
  'TK-2026-002': { part: '坝顶与下游坡', priority: '中', range: '坝顶 K0+000 ~ K0+520', updatedAt: '2026-10-20 17:40' },
  'TK-2026-001': { part: '坝体', priority: '低', range: '主坝坝体全范围', updatedAt: '2026-10-18 18:00' },
};

function metaOf(task: any) {
  return TASK_META[task.code] || { part: '坝体', priority: '中', range: '按任务范围执行', updatedAt: task.createTime || task.planDate || '—' };
}

const statusOptions = Object.entries(TASK_STATUS_MAP).map(([value, label]) => ({ value, label }));
const typeOptions = computed(() => [...new Set(tasks.value.map((t) => t.type).filter(Boolean))].map((value) => ({ value, label: TASK_TYPE_MAP[value] || value })));
const flow = [
  { key: 'plan', label: '任务计划', note: '待执行 / 已派发' },
  { key: 'collect', label: '影像采集', note: '上传现场影像' },
  { key: 'ai', label: '智能识别', note: '自动识别病害' },
  { key: 'review', label: '人工复核', note: '确认识别结果' },
  { key: 'done', label: '结果入库', note: '进入病害台账' },
];

const flowSteps = computed(() => {
  const imagesCount = tasks.value.reduce((n, t) => n + (t.imageCount || 0), 0);
  return flow.map((item) => ({
    ...item,
    value: item.key === 'plan' ? tasks.value.filter((t) => ['PENDING', 'ASSIGNED'].includes(t.status)).length
      : item.key === 'collect' ? imagesCount
      : item.key === 'ai' ? tasks.value.filter((t) => (t.imageCount || 0) > 0).length
      : item.key === 'review' ? tasks.value.filter((t) => t.status === 'REVIEWING').length
      : tasks.value.filter((t) => ['DONE', 'COMPLETED'].includes(t.status)).length,
    unit: item.key === 'collect' ? '张' : '项',
  }));
});

const filtered = computed(() => tasks.value.filter((t) => {
  const kw = keyword.value.trim();
  if (kw && !(String(t.name || '') + String(t.code || '')).includes(kw)) return false;
  if (status.value && t.status !== status.value) return false;
  if (type.value && t.type !== type.value) return false;
  if (statFilter.value === 'doing' && !['PROCESSING', 'REVIEWING'].includes(t.status)) return false;
  if (statFilter.value === 'review' && t.status !== 'REVIEWING') return false;
  if (statFilter.value === 'done' && !['DONE', 'COMPLETED'].includes(t.status)) return false;
  return true;
}));
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
const stats = computed(() => [
  { key: 'all', label: '全部任务', value: tasks.value.length, suffix: '项', note: '点击查看全部' },
  { key: 'doing', label: '进行中', value: tasks.value.filter((t) => ['PROCESSING', 'REVIEWING'].includes(t.status)).length, suffix: '项', note: '采集 / 识别 / 复核' },
  { key: 'review', label: '待复核', value: tasks.value.filter((t) => t.status === 'REVIEWING').length, suffix: '项', note: '等待人工确认' },
  { key: 'done', label: '已完成', value: tasks.value.filter((t) => ['DONE', 'COMPLETED'].includes(t.status)).length, suffix: '项', note: '结果已入库' },
]);

const detailStep = computed(() => {
  if (!current.value) return 0;
  const s = current.value.status;
  if (['DONE', 'COMPLETED'].includes(s)) return 5;
  if (s === 'REVIEWING') return 3;
  if (s === 'PROCESSING') return images.value.length ? 2 : 1;
  return images.value.length ? 1 : 0;
});
const detailTimeline = computed(() => {
  if (!current.value) return [];
  const list: any[] = [{ title: '任务创建', desc: current.value.assignee + ' 创建巡检任务', time: current.value.createTime || current.value.planDate || '—', done: true }];
  if (images.value.length) list.push({ title: '影像采集', desc: '已上传 ' + images.value.length + ' 张影像', time: current.value.planDate || '—', done: true });
  if (current.value.status === 'REVIEWING') list.push({ title: '人工复核', desc: '等待工程管理员确认识别结果', time: '待处理', done: false });
  if (['DONE', 'COMPLETED'].includes(current.value.status)) list.push({ title: '结果入库', desc: '病害结果已同步病害管理', time: current.value.planDate || '—', done: true });
  return list;
});

function taskTypeLabel(value: string) { return TASK_TYPE_MAP[value] || value || '—'; }
function taskStatusLabel(value: string) { return TASK_STATUS_MAP[value] || value || '—'; }
function taskStatusTag(value: string) { return TASK_STATUS_TAG[value] || 'info'; }
function flowLabel(value: string) {
  return { PENDING: '待执行', ASSIGNED: '已派发', PROCESSING: '影像采集中', REVIEWING: '待复核', DONE: '结果已入库', COMPLETED: '结果已入库' }[value] || '执行中';
}
function resetQuery() { keyword.value = ''; status.value = ''; type.value = ''; statFilter.value = ''; page.value = 1; }
function applyStat(key: string) { statFilter.value = statFilter.value === key || key === 'all' ? '' : key; page.value = 1; }

async function loadTasks() {
  loading.value = true;
  try { tasks.value = await fetchTasks(); } catch (e: any) { ElMessage.warning(e?.message || '任务加载失败'); }
  finally { loading.value = false; }
}

async function openDetail(row: any) {
  current.value = row; detailVisible.value = true; detailLoading.value = true; images.value = []; defects.value = [];
  try {
    const data = await fetchTaskDetail(row.id);
    current.value = data.task || data;
    images.value = data.images || [];
    defects.value = data.defects || [];
  } catch (e: any) { ElMessage.warning(e?.message || '任务详情加载失败'); }
  finally { detailLoading.value = false; }
}

function openCreate() {
  Object.assign(createForm, { name: '', type: 'DRONE', assignee: '', planDate: '', part: '', priority: '中', range: '', remark: '' });
  createVisible.value = true;
}
async function submitCreate() {
  if (!createForm.name.trim()) { ElMessage.warning('请填写任务名称'); return; }
  try {
    await createTask({ name: createForm.name, type: createForm.type, assignee: createForm.assignee, planDate: createForm.planDate });
    createVisible.value = false; ElMessage.success('任务已创建'); await loadTasks();
  } catch (e: any) { ElMessage.warning(e?.message || '创建失败'); }
}
async function handleUpload(options: any) {
  if (!current.value) return;
  try {
    await uploadTaskImages(current.value.id, [options.file]);
    ElMessage.success('影像已上传');
    await openDetail(current.value);
  } catch (e: any) { ElMessage.warning(e?.message || '上传失败'); }
}
async function handleRecognize() {
  if (!current.value) return;
  try { await recognizeTask(current.value.id); ElMessage.success('智能识别已启动'); await openDetail(current.value); }
  catch (e: any) { ElMessage.warning(e?.message || '启动识别失败'); }
}
function exportTask() { ElMessage.success('任务计划已导出（原型演示）'); }

onMounted(loadTasks);
</script>

<template>
  <Page content-class="flex h-full min-h-0 flex-col gap-3">
    <div class="rounded-lg border border-border bg-card p-3">
      <div class="flex flex-wrap items-end gap-3">
        <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">任务名称</span><ElInput v-model="keyword" clearable placeholder="任务名称 / 编号" size="small" class="w-56" /></div>
        <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">巡检类型</span><ElSelect v-model="type" clearable placeholder="全部" size="small" class="w-36"><ElOption v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" /></ElSelect></div>
        <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">任务状态</span><ElSelect v-model="status" clearable placeholder="全部" size="small" class="w-36"><ElOption v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" /></ElSelect></div>
        <div class="ml-auto flex flex-wrap gap-2"><ElButton size="small" @click="resetQuery">重置</ElButton><ElButton size="small" type="primary" @click="page = 1">查询</ElButton><ElButton size="small" :loading="loading" @click="loadTasks">刷新</ElButton><ElButton size="small" @click="exportTask">导出任务</ElButton><ElButton v-if="canEdit" size="small" type="primary" @click="openCreate">新建任务</ElButton></div>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <button v-for="item in stats" :key="item.key" type="button" class="rounded-lg border px-4 py-3 text-left transition-colors" :class="statFilter === item.key ? 'border-primary bg-primary/10' : 'border-border bg-card hover:border-primary/40'" @click="applyStat(item.key)">
        <p class="text-[11px] text-muted-foreground">{{ item.label }}</p>
        <p class="mt-1 flex items-baseline gap-1"><span class="text-xl font-semibold tabular-nums text-foreground">{{ item.value }}</span><span class="text-[11px] text-muted-foreground">{{ item.suffix }}</span></p>
        <p class="mt-0.5 text-[11px] text-muted-foreground">{{ item.note }}</p>
      </button>
    </div>

    <div class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card">
      <div class="min-h-0 flex-1">
        <ElTable v-loading="loading" :data="paged" height="100%" stripe style="width: 100%">
          <ElTableColumn label="任务编号" prop="code" width="132" />
          <ElTableColumn label="任务名称" min-width="220">
            <template #default="{ row }"><div><p class="text-sm text-foreground">{{ row.name }}</p><p class="mt-1 text-[11px] text-muted-foreground">{{ metaOf(row).part }} · {{ metaOf(row).priority }}优先级</p></div></template>
          </ElTableColumn>
          <ElTableColumn label="巡检类型" width="110"><template #default="{ row }"><ElTag effect="light" size="small">{{ taskTypeLabel(row.type) }}</ElTag></template></ElTableColumn>
          <ElTableColumn label="状态" width="100"><template #default="{ row }"><ElTag :type="taskStatusTag(row.status)" effect="light" size="small">{{ taskStatusLabel(row.status) }}</ElTag></template></ElTableColumn>
          <ElTableColumn label="执行流程" width="180"><template #default="{ row }"><div class="flex flex-col gap-1"><ElProgress :percentage="row.progress || 0" :show-text="false" :stroke-width="5" /><p class="text-[10px] text-muted-foreground">{{ flowLabel(row.status) }} · {{ row.progress || 0 }}%</p></div></template></ElTableColumn>
          <ElTableColumn label="影像" width="72" align="right" prop="imageCount" />
          <ElTableColumn label="病害" width="72" align="right" prop="defectCount" />
          <ElTableColumn label="负责人" width="90" prop="assignee" />
          <ElTableColumn label="计划日期" width="110" prop="planDate" />
          <ElTableColumn label="操作" fixed="right" width="100"><template #default="{ row }"><ElButton link size="small" type="primary" @click="openDetail(row)">详情</ElButton></template></ElTableColumn>
        </ElTable>
      </div>
      <div class="flex shrink-0 items-center justify-between border-t border-border px-3 py-2"><span class="text-[11px] text-muted-foreground">共 {{ filtered.length }} 条任务</span><ElPagination v-model:current-page="page" v-model:page-size="pageSize" :total="filtered.length" background layout="prev, pager, next" size="small" /></div>
    </div>

    <ElDialog v-model="createVisible" destroy-on-close title="新建巡检任务" width="620px">
      <ElForm label-width="88px">
        <ElFormItem label="任务名称" required><ElInput v-model="createForm.name" placeholder="如：主坝坝顶月度巡检" /></ElFormItem>
        <ElFormItem label="巡检类型"><ElSelect v-model="createForm.type" class="w-full"><ElOption label="无人机巡检" value="DRONE" /><ElOption label="人工巡检" value="MANUAL" /></ElSelect></ElFormItem>
        <ElFormItem label="巡检部位"><ElInput v-model="createForm.part" placeholder="如：主坝坝顶 / 上游坝坡" /></ElFormItem>
        <ElFormItem label="优先级"><ElRadioGroup v-model="createForm.priority"><ElRadioButton label="高">高</ElRadioButton><ElRadioButton label="中">中</ElRadioButton><ElRadioButton label="低">低</ElRadioButton></ElRadioGroup></ElFormItem>
        <ElFormItem label="负责人"><ElInput v-model="createForm.assignee" placeholder="请输入负责人" /></ElFormItem>
        <ElFormItem label="计划日期"><ElDatePicker v-model="createForm.planDate" value-format="YYYY-MM-DD" type="date" placeholder="选择日期" class="w-full" /></ElFormItem>
        <ElFormItem label="巡检范围"><ElInput v-model="createForm.range" placeholder="如：坝顶 0+000 ~ 0+520" /></ElFormItem>
        <ElFormItem label="任务备注"><ElInput v-model="createForm.remark" type="textarea" :rows="2" placeholder="补充巡检要求" /></ElFormItem>
      </ElForm>
      <template #footer><ElButton @click="createVisible = false">取消</ElButton><ElButton type="primary" @click="submitCreate">创建任务</ElButton></template>
    </ElDialog>

    <ElDrawer v-model="detailVisible" title="任务详情" size="68%" destroy-on-close>
      <div v-if="current" class="flex flex-col gap-4">
        <div class="flex items-start justify-between gap-4 rounded-lg border border-border bg-card p-4">
          <div><p class="text-lg font-semibold text-foreground">{{ current.name }}</p><p class="mt-1 text-xs text-muted-foreground">{{ current.code }} · {{ taskTypeLabel(current.type) }} · {{ metaOf(current).part }}</p></div>
          <div class="flex items-center gap-2"><ElTag :type="taskStatusTag(current.status)" effect="light">{{ taskStatusLabel(current.status) }}</ElTag><ElTag effect="plain">{{ metaOf(current).priority }}优先级</ElTag></div>
        </div>

        <div class="rounded-lg border border-border bg-card p-4">
          <ElSteps :active="detailStep" finish-status="success" align-center>
            <ElStep title="任务创建" description="计划与派发" /><ElStep title="影像采集" description="上传现场影像" /><ElStep title="智能识别" description="自动识别病害" /><ElStep title="人工复核" description="确认识别结果" /><ElStep title="结果入库" description="进入病害台账" />
          </ElSteps>
        </div>

        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div v-for="item in [{ label: '影像总数', value: images.length, unit: '张' }, { label: '已识别', value: images.filter((i) => i.status === 'RECOGNIZED').length, unit: '张' }, { label: '待识别', value: images.filter((i) => i.status !== 'RECOGNIZED').length, unit: '张' }, { label: '识别病害', value: defects.length, unit: '处' }]" :key="item.label" class="rounded-lg border border-border bg-card px-4 py-3"><p class="text-[11px] text-muted-foreground">{{ item.label }}</p><p class="mt-1 text-xl font-semibold tabular-nums text-foreground">{{ item.value }} <span class="text-[11px] font-normal text-muted-foreground">{{ item.unit }}</span></p></div>
        </div>

        <div class="rounded-lg border border-border bg-card p-4">
          <div class="mb-3 flex items-center justify-between"><p class="text-sm font-semibold text-foreground">基础信息</p><div class="flex gap-2"><ElUpload :http-request="handleUpload" :show-file-list="false" multiple accept="image/*"><ElButton size="small" :disabled="!canEdit">上传影像</ElButton></ElUpload><ElButton size="small" :disabled="!canEdit" @click="handleRecognize">开始 智能识别</ElButton></div></div>
          <ElDescriptions :column="3" border size="small">
            <ElDescriptionsItem label="负责人">{{ current.assignee }}</ElDescriptionsItem><ElDescriptionsItem label="计划日期">{{ current.planDate }}</ElDescriptionsItem><ElDescriptionsItem label="巡检范围">{{ metaOf(current).range }}</ElDescriptionsItem>
            <ElDescriptionsItem label="任务进度">{{ current.progress || 0 }}%</ElDescriptionsItem><ElDescriptionsItem label="影像数">{{ images.length }}</ElDescriptionsItem><ElDescriptionsItem label="病害数">{{ defects.length }}</ElDescriptionsItem>
          </ElDescriptions>
        </div>

        <div class="rounded-lg border border-border bg-card p-4">
          <p class="mb-3 text-sm font-semibold text-foreground">影像采集与 智能识别</p>
          <div v-if="detailLoading" class="py-8 text-center text-xs text-muted-foreground">正在加载…</div>
          <div v-else-if="!images.length" class="py-8 text-center text-xs text-muted-foreground">暂无影像，请先上传</div>
          <div v-else class="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6"><div v-for="img in images" :key="img.id" class="overflow-hidden rounded-md border border-border"><ElImage :src="img.url" fit="cover" class="h-24 w-full" /><div class="flex items-center justify-between gap-1 px-2 py-1.5"><span class="truncate text-[10px] text-muted-foreground">{{ img.name }}</span><ElTag size="small" :type="img.status === 'RECOGNIZED' ? 'success' : 'info'" effect="light">{{ img.status === 'RECOGNIZED' ? '已识别' : '待识别' }}</ElTag></div></div></div>
        </div>

        <div class="rounded-lg border border-border bg-card p-4">
          <p class="mb-3 text-sm font-semibold text-foreground">识别病害结果（{{ defects.length }} 处）</p>
          <ElEmpty v-if="!defects.length" description="暂无识别病害" :image-size="48" />
          <ElTable v-else :data="defects" size="small"><ElTableColumn label="病害编号" prop="code" width="170" /><ElTableColumn label="类别" prop="categoryName" width="120" /><ElTableColumn label="部位" prop="part" width="110" /><ElTableColumn label="等级" prop="level" width="70" /><ElTableColumn label="状态" prop="status" width="100" /><ElTableColumn label="发现时间" prop="foundTime" min-width="150" /></ElTable>
        </div>

        <div class="rounded-lg border border-border bg-card p-4">
          <p class="mb-3 text-sm font-semibold text-foreground">操作记录</p>
          <div class="flex flex-col gap-3"><div v-for="(item, index) in detailTimeline" :key="index" class="flex gap-3"><span class="mt-1 h-2 w-2 rounded-full" :class="item.done ? 'bg-primary' : 'bg-muted-foreground/40'" /><div><p class="text-xs font-medium text-foreground">{{ item.title }}</p><p class="mt-1 text-xs text-muted-foreground">{{ item.desc }}</p><p class="mt-1 text-[11px] text-muted-foreground">{{ item.time }}</p></div></div></div>
        </div>
      </div>
    </ElDrawer>
  </Page>
</template>
