<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';

import { Page } from '@vben/common-ui';

import {
  ElButton,
  ElDatePicker,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElDrawer,
  ElForm,
  ElFormItem,
  ElImage,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElOption,
  ElPagination,
  ElSelect,
  ElTable,
  ElTableColumn,
  ElTag,
} from 'element-plus';

import { createWorkorder, fetchDefectDetail, fetchDefects, reviewDefect } from '#/business/api';
import { getDefectShowcase } from '#/business/data/defectShowcase';
import { useUserStore } from '#/business/stores/user';
import {
  CATEGORY_OPTIONS,
  DEFECT_STATUS_OPTIONS,
  DEFECT_STATUS_TAG,
  LEVEL_OPTIONS,
  LEVEL_TAG,
  formatConfidence,
  formatDefectStatus,
  formatLevel,
  formatSize,
} from '#/business/utils/dict';
import { can, PERMISSIONS } from '#/business/utils/permission';

defineOptions({ name: 'WaterDefectPage' });

const route = useRoute();
const userStore = useUserStore();
userStore.ensureDemoUser();

const canReview = computed(() => can(userStore.user, PERMISSIONS.DEFECT_REVIEW));
const canWorkorder = computed(() => can(userStore.user, PERMISSIONS.DEFECT_WORKORDER));
const loading = ref(false);
const list = ref<any[]>([]);
const total = ref(0);
const page = ref(1);
const size = ref(10);
const filters = reactive({ category: '', level: '', status: '' });
const drawerVisible = ref(false);
const detailLoading = ref(false);
const detail = ref<any>(null);
const reviewLoading = ref(false);
const orderVisible = ref(false);
const orderSubmitting = ref(false);
const orderForm = reactive({ assignee: '', deadline: '' });
const imageUrl = computed(() => (detail.value && (getDefectShowcase(detail.value.id || detail.value.code) || {}).image) || (detail.value && detail.value.imageUrl) || '');

const stats = computed(() => [
  { label: '病害总数', value: total.value, unit: '处', note: '当前台账' },
  { label: '当前结果', value: list.value.length, unit: '处', note: '当前页' },
  { label: '待复核', value: list.value.filter((d) => d.status === 'PENDING_REVIEW').length, unit: '处', note: '等待人工确认' },
  { label: '待派单', value: list.value.filter((d) => d.status === 'TODO').length, unit: '处', note: '可生成工单' },
  { label: '处理中', value: list.value.filter((d) => d.status === 'PROCESSING').length, unit: '处', note: '处置执行中' },
  { label: '已闭环', value: list.value.filter((d) => d.status === 'CLOSED').length, unit: '处', note: '已完成闭环' },
]);

async function load() {
  loading.value = true;
  try {
    const data = await fetchDefects({ status: filters.status || undefined, category: filters.category || undefined, level: filters.level || undefined, page: page.value, size: size.value });
    list.value = data.list || [];
    total.value = data.total || 0;
  } catch (e: any) { ElMessage.error(e?.message || '病害列表加载失败'); }
  finally { loading.value = false; }
}
function search() { page.value = 1; load(); }
function reset() { filters.category = ''; filters.level = ''; filters.status = ''; search(); }

async function openDetail(row: any) {
  drawerVisible.value = true; detailLoading.value = true; detail.value = null;
  try { detail.value = await fetchDefectDetail(row.id); }
  catch (e: any) { ElMessage.error(e?.message || '病害详情加载失败'); }
  finally { detailLoading.value = false; }
}

async function review(action: 'CONFIRM' | 'REJECT') {
  if (!detail.value) return;
  if (!canReview.value) { ElMessage.warning('当前角色无复核权限'); return; }
  if (action === 'REJECT') {
    try { await ElMessageBox.confirm('驳回后该病害将标记为已闭环（误报/重复），是否继续？', '复核驳回', { type: 'warning' }); } catch { return; }
  }
  reviewLoading.value = true;
  try { detail.value = await reviewDefect(detail.value.id, { action }); ElMessage.success(action === 'CONFIRM' ? '复核确认成功' : '已驳回'); await load(); }
  catch (e: any) { ElMessage.error(e?.message || '复核失败'); }
  finally { reviewLoading.value = false; }
}

function openOrder() {
  if (!canWorkorder.value) { ElMessage.warning('当前角色无生成工单权限'); return; }
  orderForm.assignee = ''; orderForm.deadline = ''; orderVisible.value = true;
}
async function submitOrder() {
  if (!orderForm.assignee.trim() || !orderForm.deadline) { ElMessage.warning('请填写处置人和完成时限'); return; }
  orderSubmitting.value = true;
  try { const order = await createWorkorder({ defectId: detail.value.id, assignee: orderForm.assignee, deadline: orderForm.deadline }); ElMessage.success('处置工单已生成：' + order.code); orderVisible.value = false; await load(); }
  catch (e: any) { ElMessage.error(e?.message || '工单生成失败'); }
  finally { orderSubmitting.value = false; }
}

onMounted(async () => {
  await load();
  const id = route.query.id;
  if (id) { drawerVisible.value = true; detailLoading.value = true; try { detail.value = await fetchDefectDetail(id); } finally { detailLoading.value = false; } }
});
</script>

<template>
  <Page description="病害台账 · 详情查看 · 人工复核 · 工单发起" title="病害管理">
    <div class="flex flex-col gap-4">
      <div class="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <div v-for="item in stats" :key="item.label" class="rounded-lg border border-border bg-card px-4 py-3">
          <p class="text-[11px] text-muted-foreground">{{ item.label }}</p>
          <p class="mt-1 flex items-baseline gap-1"><span class="text-xl font-semibold tabular-nums text-foreground">{{ item.value }}</span><span class="text-[11px] text-muted-foreground">{{ item.unit }}</span></p>
          <p class="mt-0.5 text-[11px] text-muted-foreground">{{ item.note }}</p>
        </div>
      </div>

      <div class="rounded-lg border border-border bg-card p-3">
        <div class="flex flex-wrap items-end gap-3">
          <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">病害类别</span><ElSelect v-model="filters.category" clearable placeholder="全部类别" size="small" class="w-36"><ElOption v-for="item in CATEGORY_OPTIONS" :key="item.value" :label="item.label" :value="item.value" /></ElSelect></div>
          <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">风险等级</span><ElSelect v-model="filters.level" clearable placeholder="全部等级" size="small" class="w-32"><ElOption v-for="level in LEVEL_OPTIONS" :key="level" :label="formatLevel(level)" :value="level" /></ElSelect></div>
          <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">处理状态</span><ElSelect v-model="filters.status" clearable placeholder="全部状态" size="small" class="w-36"><ElOption v-for="item in DEFECT_STATUS_OPTIONS" :key="item.value" :label="item.label" :value="item.value" /></ElSelect></div>
          <div class="ml-auto flex gap-2"><ElButton size="small" @click="reset">重置</ElButton><ElButton size="small" type="primary" @click="search">查询</ElButton></div>
        </div>
      </div>

      <div class="rounded-lg border border-border bg-card">
        <ElTable v-loading="loading" :data="list" stripe style="width: 100%">
          <ElTableColumn label="病害编号" prop="code" width="180" />
          <ElTableColumn label="病害类别" width="130"><template #default="{ row }"><ElTag effect="light" size="small">{{ row.categoryName || row.category }}</ElTag></template></ElTableColumn>
          <ElTableColumn label="等级" width="80"><template #default="{ row }"><ElTag :type="LEVEL_TAG[row.level] || 'info'" effect="light" size="small">{{ formatLevel(row.level) }}</ElTag></template></ElTableColumn>
          <ElTableColumn label="部位" prop="part" width="130" />
          <ElTableColumn label="桩号" prop="station" width="100" />
          <ElTableColumn label="状态" width="110"><template #default="{ row }"><ElTag :type="DEFECT_STATUS_TAG[row.status] || 'info'" effect="light" size="small">{{ formatDefectStatus(row.status) }}</ElTag></template></ElTableColumn>
          <ElTableColumn label="置信度" width="90" align="right"><template #default="{ row }">{{ formatConfidence(row.confidence) }}</template></ElTableColumn>
          <ElTableColumn label="发现时间" prop="foundTime" min-width="160" />
          <ElTableColumn fixed="right" label="操作" width="90"><template #default="{ row }"><ElButton link size="small" type="primary" @click="openDetail(row)">详情</ElButton></template></ElTableColumn>
        </ElTable>
        <div class="flex items-center justify-between border-t border-border px-3 py-2"><span class="text-[11px] text-muted-foreground">共 {{ total }} 条病害</span><ElPagination v-model:current-page="page" v-model:page-size="size" :total="total" background layout="prev, pager, next" size="small" @current-change="load" @size-change="load" /></div>
      </div>
    </div>

    <ElDrawer v-model="drawerVisible" title="病害详情" size="72%" destroy-on-close>
      <div v-if="detailLoading" class="py-16 text-center text-sm text-muted-foreground">正在加载病害详情…</div>
      <div v-else-if="detail" class="flex flex-col gap-4">
        <div class="flex items-start justify-between gap-4 rounded-lg border border-border bg-card p-4">
          <div><p class="font-mono text-lg font-semibold text-foreground">{{ detail.code }}</p><p class="mt-1 text-xs text-muted-foreground">{{ detail.categoryName || detail.category }} · {{ detail.part }} {{ detail.station }}</p></div>
          <div class="flex gap-2"><ElTag :type="LEVEL_TAG[detail.level] || 'info'" effect="light">{{ formatLevel(detail.level) }}</ElTag><ElTag :type="DEFECT_STATUS_TAG[detail.status] || 'info'" effect="light">{{ formatDefectStatus(detail.status) }}</ElTag></div>
        </div>

        <div class="grid grid-cols-1 gap-4 xl:grid-cols-[1.1fr_1fr]">
          <div class="overflow-hidden rounded-lg border border-border bg-card"><ElImage :src="imageUrl" fit="cover" class="aspect-[4/3] w-full" /><div class="flex items-center justify-between px-3 py-2"><span class="text-[11px] text-muted-foreground">现场影像 / 智能识别</span><span class="text-[11px] text-muted-foreground">置信度 {{ formatConfidence(detail.confidence) }}</span></div></div>
          <div class="flex flex-col gap-3">
            <div class="rounded-lg border border-border bg-card p-4"><p class="mb-2 text-sm font-semibold text-foreground">病害信息</p><ElDescriptions :column="2" border size="small"><ElDescriptionsItem label="类别">{{ detail.categoryName || detail.category }}</ElDescriptionsItem><ElDescriptionsItem label="等级">{{ formatLevel(detail.level) }}</ElDescriptionsItem><ElDescriptionsItem label="部位">{{ detail.part || '—' }}</ElDescriptionsItem><ElDescriptionsItem label="桩号">{{ detail.station || '—' }}</ElDescriptionsItem><ElDescriptionsItem label="尺寸">{{ formatSize(detail.size) }}</ElDescriptionsItem><ElDescriptionsItem label="发现时间">{{ detail.foundTime || '—' }}</ElDescriptionsItem></ElDescriptions></div>
            <div class="rounded-lg border border-border bg-card p-4"><p class="mb-2 text-sm font-semibold text-foreground">处置建议</p><p class="text-xs leading-6 text-muted-foreground">{{ detail.aiAdvice || '暂无建议' }}</p></div>
            <div class="flex justify-end gap-2"><ElButton size="small" :disabled="!canReview" :loading="reviewLoading" @click="review('REJECT')">驳回</ElButton><ElButton size="small" :disabled="!canWorkorder" @click="openOrder">生成工单</ElButton><ElButton size="small" type="primary" :disabled="!canReview" :loading="reviewLoading" @click="review('CONFIRM')">复核确认</ElButton></div>
          </div>
        </div>
      </div>
    </ElDrawer>

    <ElDialog v-model="orderVisible" destroy-on-close title="生成处置工单" width="500px">
      <ElForm label-width="90px">
        <ElFormItem label="关联病害"><ElInput :model-value="detail?.code" disabled /></ElFormItem>
        <ElFormItem label="处置人" required><ElInput v-model="orderForm.assignee" placeholder="请输入处置人" /></ElFormItem>
        <ElFormItem label="完成时限" required><ElDatePicker v-model="orderForm.deadline" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" class="w-full" /></ElFormItem>
        <ElFormItem label="处置要求"><ElInput type="textarea" :rows="3" placeholder="请填写处置要求" /></ElFormItem>
      </ElForm>
      <template #footer><ElButton @click="orderVisible = false">取消</ElButton><ElButton type="primary" :loading="orderSubmitting" @click="submitOrder">创建工单</ElButton></template>
    </ElDialog>
  </Page>
</template>
