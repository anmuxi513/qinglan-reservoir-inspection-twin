<script lang="ts" setup>
import { reactive } from 'vue';

import { Page } from '@vben/common-ui';

import {
  ElButton,
  ElDatePicker,
  ElForm,
  ElFormItem,
  ElInput,
  ElOption,
  ElSelect,
} from 'element-plus';

import { WlhuFilterCard } from '#/components/wlhu';

defineOptions({ name: 'WlhuFilterCardDemo' });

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

function reset() {
  Object.keys(query).forEach((key) => {
    (query as Record<string, string>)[key] = '';
  });
}
</script>

<template>
  <Page content-class="flex h-full min-h-0 flex-col gap-3">
    <WlhuFilterCard>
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
        <ElButton @click="reset">重置</ElButton>
        <ElButton type="primary">查询</ElButton>
        <ElButton type="primary">新增</ElButton>
        <ElButton>导出</ElButton>
      </template>
    </WlhuFilterCard>
  </Page>
</template>
