<script lang="ts" setup>
import { computed, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  ElButton,
  ElDatePicker,
  ElForm,
  ElFormItem,
  ElInput,
  ElOption,
  ElRadioButton,
  ElRadioGroup,
  ElSelect,
  ElTableColumn,
  ElTag,
} from 'element-plus';

import {
  WlhuFilterCard,
  WlhuStatCards,
  WlhuTableCard,
  type WlhuStatItem,
} from '#/components/wlhu';

defineOptions({ name: 'SpecLayout' });

/* ------------------------------ 查询条件 ------------------------------ */
const query = reactive({
  company: '',
  endDate: '',
  id: '',
  inspectionType: '',
  keyword: '',
  owner: '',
  riskLevel: '',
  roadName: '',
  source: '',
  startDate: '',
  status: '',
  taskStatus: '',
});

const companies = ['一分公司', '二分公司', '三分公司'];
const roads = ['G15 沈海高速', 'G60 沪昆高速', 'S1 机场高速'];
const levels = ['一级', '二级', '三级'];
const statuses = ['待处理', '处理中', '已处理'];
const inspectionTypes = ['日常任务', '专项任务', '应急任务'];
const taskStatuses = ['待执行', '执行中', '已完成'];
const sources = ['人工上报', '系统生成', '系统导入'];

function resetFilter() {
  Object.keys(query).forEach((key) => {
    (query as Record<string, string>)[key] = '';
  });
}

/* ------------------------------ 统计 ------------------------------ */
const activeStat = ref('pending');
const stats: WlhuStatItem[] = [
  { key: 'pending', label: '待处理', value: 23, tone: 'text-warning' },
  { key: 'done', label: '已处理', value: 68, tone: 'text-success' },
  { key: 'month', label: '本月新增', value: 12, tone: 'text-primary' },
  { key: 'overdue', label: '超期未处理', value: 3, tone: 'text-destructive' },
];

/* ------------------------------ 表格 ------------------------------ */
const page = ref(1);
const pageSize = ref(10);
const tableRows = [
  { area: 10, dept: '部门一', id: 'REC-20260601-001', risk: '记录类型 / 分类 A', status: '待处理' },
  { area: 2.5, dept: '部门二', id: 'REC-20260601-002', risk: '记录类型 / 分类 B', status: '已处理' },
  { area: 1.2, dept: '部门三', id: 'REC-20260602-003', risk: '记录类型 / 分类 C', status: '待处理' },
];

const total = computed(() => 23);
</script>

<template>
  <Page content-class="flex h-full min-h-0 flex-col gap-3">
    <WlhuFilterCard @reset="resetFilter">
      <ElForm label-width="78px" :model="query">
        <div class="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] items-start gap-x-3 gap-y-3">
          <ElFormItem class="!mb-0 min-w-0" label="关键字">
            <ElInput v-model="query.keyword" class="w-[220px]" clearable placeholder="名称 / 编号 / 责任人" />
          </ElFormItem>
          <ElFormItem class="!mb-0 min-w-0" label="管理单位">
            <ElSelect v-model="query.company" class="w-[220px]" clearable filterable placeholder="请选择">
              <ElOption v-for="o in companies" :key="o" :label="o" :value="o" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem class="!mb-0 min-w-0" label="所属线路">
            <ElSelect v-model="query.roadName" class="w-[220px]" clearable filterable placeholder="请选择">
              <ElOption v-for="r in roads" :key="r" :label="r" :value="r" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem class="!mb-0 min-w-0" label="记录等级">
            <ElSelect v-model="query.riskLevel" class="w-[220px]" clearable placeholder="请选择">
              <ElOption v-for="lv in levels" :key="lv" :label="lv" :value="lv" />
            </ElSelect>
          </ElFormItem>

          <ElFormItem class="!mb-0 min-w-0" label="处理状态">
            <ElSelect v-model="query.status" class="w-[220px]" clearable placeholder="请选择">
              <ElOption v-for="s in statuses" :key="s" :label="s" :value="s" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem class="!mb-0 min-w-0" label="记录编号">
            <ElInput v-model="query.id" class="w-[220px]" clearable placeholder="请输入记录编号" />
          </ElFormItem>
          <ElFormItem class="!mb-0 min-w-0" label="任务类型">
            <ElSelect v-model="query.inspectionType" class="w-[220px]" clearable placeholder="请选择">
              <ElOption v-for="t in inspectionTypes" :key="t" :label="t" :value="t" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem class="!mb-0 min-w-0" label="任务状态">
            <ElSelect v-model="query.taskStatus" class="w-[220px]" clearable placeholder="请选择">
              <ElOption v-for="t in taskStatuses" :key="t" :label="t" :value="t" />
            </ElSelect>
          </ElFormItem>

          <ElFormItem class="!mb-0 min-w-0" label="责任人">
            <ElInput v-model="query.owner" class="w-[220px]" clearable placeholder="请输入责任人" />
          </ElFormItem>
          <ElFormItem class="!mb-0 min-w-0" label="开始日期">
            <ElDatePicker
              v-model="query.startDate"
              class="w-[220px]"
              placeholder="开始日期"
              type="date"
              value-format="YYYY-MM-DD"
            />
          </ElFormItem>
          <ElFormItem class="!mb-0 min-w-0" label="结束日期">
            <ElDatePicker
              v-model="query.endDate"
              class="w-[220px]"
              placeholder="结束日期"
              type="date"
              value-format="YYYY-MM-DD"
            />
          </ElFormItem>
          <ElFormItem class="!mb-0 min-w-0" label="数据来源">
            <ElSelect v-model="query.source" class="w-[220px]" clearable placeholder="请选择">
              <ElOption v-for="s in sources" :key="s" :label="s" :value="s" />
            </ElSelect>
          </ElFormItem>
        </div>
      </ElForm>

      <template #collapsed>
        <ElForm label-width="78px" :model="query">
          <div class="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] items-start gap-x-3 gap-y-3">
            <ElFormItem class="!mb-0 min-w-0" label="关键字">
              <ElInput v-model="query.keyword" class="w-[220px]" clearable placeholder="名称 / 编号 / 责任人" />
            </ElFormItem>
            <ElFormItem class="!mb-0 min-w-0" label="管理单位">
              <ElSelect v-model="query.company" class="w-[220px]" clearable filterable placeholder="请选择">
                <ElOption v-for="o in companies" :key="o" :label="o" :value="o" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem class="!mb-0 min-w-0" label="所属线路">
              <ElSelect v-model="query.roadName" class="w-[220px]" clearable filterable placeholder="请选择">
                <ElOption v-for="r in roads" :key="r" :label="r" :value="r" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem class="!mb-0 min-w-0" label="记录等级">
              <ElSelect v-model="query.riskLevel" class="w-[220px]" clearable placeholder="请选择">
                <ElOption v-for="lv in levels" :key="lv" :label="lv" :value="lv" />
              </ElSelect>
            </ElFormItem>
          </div>
        </ElForm>
      </template>

      <template #actions>
        <ElButton @click="resetFilter">重置</ElButton>
        <ElButton type="primary">查询</ElButton>
        <ElButton type="primary">新增</ElButton>
        <ElButton>导出</ElButton>
      </template>
    </WlhuFilterCard>

    <WlhuStatCards v-model:active-key="activeStat" :items="stats" />

    <WlhuTableCard v-model:page="page" v-model:page-size="pageSize" :data="tableRows" :total="total">
      <ElTableColumn label="编号" min-width="170" prop="id" />
      <ElTableColumn label="记录类型" min-width="180" prop="risk" />
      <ElTableColumn label="面积(m²)" width="110">
        <template #default="{ row }">{{ row.area ?? '-' }}</template>
      </ElTableColumn>
      <ElTableColumn label="所属部门" min-width="120" prop="dept" />
      <ElTableColumn label="状态" width="100">
        <template #default="{ row }">
          <ElTag :type="row.status === '已处理' ? 'success' : 'info'" size="small">{{ row.status }}</ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn fixed="right" label="操作" width="140">
        <template #default>
          <ElButton link type="primary">查看</ElButton>
          <ElButton link type="primary">编辑</ElButton>
        </template>
      </ElTableColumn>
    </WlhuTableCard>
  </Page>
</template>
