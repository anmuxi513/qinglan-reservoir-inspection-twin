<script lang="ts" setup>
import { computed, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  ElButton,
  ElCascader,
  ElDatePicker,
  ElForm,
  ElFormItem,
  ElInput,
  ElOption,
  ElPagination,
  ElRadioButton,
  ElRadioGroup,
  ElSelect,
  ElTable,
  ElTableColumn,
  ElTag,
} from 'element-plus';

defineOptions({ name: 'SpecDesign' });

/* ------------------------------ Token 数据 ------------------------------ */
const semanticColors = [
  { css: '--primary', name: '主色 Primary' },
  { css: '--background', name: '页面背景 Background' },
  { css: '--card', name: '卡片 Card' },
  { css: '--foreground', name: '主文字 Foreground' },
  { css: '--muted-foreground', name: '次要文字 Muted' },
  { css: '--border', name: '边框 Border' },
  { css: '--accent', name: '强调 Accent' },
  { css: '--secondary', name: '次级 Secondary' },
];

const statusColors = [
  { css: '--el-color-primary', name: 'Primary' },
  { css: '--el-color-success', name: 'Success' },
  { css: '--el-color-warning', name: 'Warning' },
  { css: '--el-color-danger', name: 'Danger' },
  { css: '--el-color-info', name: 'Info' },
];

const typeScale = [
  { cls: 'text-2xl font-bold', meta: '24px / 700', sample: 'Heading 1' },
  { cls: 'text-lg font-semibold', meta: '18px / 600', sample: 'Heading 2' },
  { cls: 'text-base font-medium', meta: '16px / 500', sample: 'Heading 3' },
  { cls: 'text-sm', meta: '14px / 400', sample: 'Body 正文' },
  { cls: 'text-xs text-muted-foreground', meta: '12px / 400', sample: 'Caption 说明' },
];

const spacings = [
  { px: '4', token: 'space-1' },
  { px: '8', token: 'space-2' },
  { px: '12', token: 'space-3' },
  { px: '16', token: 'space-4' },
  { px: '24', token: 'space-6' },
];

const radii = [
  { label: 'sm', px: 'calc(var(--radius) - 4px)' },
  { label: 'md', px: 'calc(var(--radius) - 2px)' },
  { label: 'lg', px: 'var(--radius)' },
  { label: 'full', px: '9999px' },
];

/* ------------------------------ 顶部筛选条 ------------------------------ */
const topOrg = ref('某某高速公路运营管理有限公司');
const topOrgOptions = ['某某高速公路运营管理有限公司', '一分公司', '二分公司'];
const topPeriod = ref('month');
const topMonth = ref('2026-06');

/* ------------------------------ 页面筛选 ------------------------------ */
const filterQuery = reactive({
  companyId: [] as string[],
  roadName: [] as string[],
  riskLevel: [] as string[],
  id: '',
  status: [] as string[],
});

const orgTree = [
  {
    id: '1',
    label: '某某高速',
    children: [
      { id: '1-1', label: '一分公司' },
      { id: '1-2', label: '二分公司' },
    ],
  },
];
const cascaderProps = {
  children: 'children',
  emitPath: false,
  label: 'label',
  multiple: true,
  value: 'id',
};
const roads = ['G15 沈海高速', 'G60 沪昆高速', 'S1 机场高速'];
const levels = [
  { level: '1', name: '一级' },
  { level: '2', name: '二级' },
  { level: '3', name: '三级' },
];
const statuses = [
  { value: 'pending', label: '待处理' },
  { value: 'done', label: '已处理' },
];

function resetFilter() {
  filterQuery.companyId = [];
  filterQuery.roadName = [];
  filterQuery.riskLevel = [];
  filterQuery.id = '';
  filterQuery.status = [];
}

/* ------------------------------ 表格规范 ------------------------------ */
const page = ref(1);
const pageSize = ref(10);
const tableRows = [
  {
    area: 10,
    dept: '养护一所',
    id: 'BH-20260601-001',
    risk: '路面病害 / 裂缝',
    status: '待处理',
  },
  {
    area: 2.5,
    dept: '养护二所',
    id: 'BH-20260601-002',
    risk: '路面病害 / 坑槽',
    status: '已处理',
  },
  {
    area: 1.2,
    dept: '养护三所',
    id: 'BH-20260602-003',
    risk: '交安设施 / 护栏变形',
    status: '待处理',
  },
];

const total = computed(() => 23);
</script>

<template>
  <Page
    description="Element Plus 主题体系 + 当前 vben 工程语义 Token，每项均有实际效果"
    title="设计规范 · Design Tokens"
  >
    <div class="flex flex-col gap-4">
      <!-- 色彩 -->
      <section class="rounded-lg border border-border bg-card p-4">
        <h3 class="mb-3 text-sm font-semibold text-foreground">色彩 · Colors</h3>
        <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div
            v-for="c in semanticColors"
            :key="c.css"
            class="flex items-center gap-2.5 rounded-md border border-border p-2"
          >
            <span
              class="size-9 shrink-0 rounded border border-border"
              :style="{ background: `hsl(var(${c.css}))` }"
            />
            <div class="min-w-0">
              <div class="truncate text-xs font-medium text-foreground">{{ c.name }}</div>
              <code class="text-[11px] text-muted-foreground">{{ c.css }}</code>
            </div>
          </div>
        </div>

        <div class="mt-3 flex flex-wrap items-center gap-2">
          <ElButton size="small" type="primary">Primary</ElButton>
          <ElButton size="small" type="success">Success</ElButton>
          <ElButton size="small" type="warning">Warning</ElButton>
          <ElButton size="small" type="danger">Danger</ElButton>
          <ElButton size="small" type="info">Info</ElButton>
          <span class="mx-1 h-4 w-px bg-border" />
          <ElTag size="small">Primary</ElTag>
          <ElTag size="small" type="success">Success</ElTag>
          <ElTag size="small" type="warning">Warning</ElTag>
          <ElTag size="small" type="danger">Danger</ElTag>
          <ElTag size="small" type="info">Info</ElTag>
        </div>
      </section>

      <div class="grid gap-4 lg:grid-cols-2">
        <!-- 排版 -->
        <section class="rounded-lg border border-border bg-card p-4">
          <h3 class="mb-3 text-sm font-semibold text-foreground">排版 · Typography</h3>
          <div class="flex flex-col divide-y divide-border">
            <div
              v-for="t in typeScale"
              :key="t.sample"
              class="flex items-baseline justify-between gap-3 py-2"
            >
              <span :class="t.cls">{{ t.sample }}</span>
              <code class="shrink-0 text-[11px] text-muted-foreground">{{ t.meta }}</code>
            </div>
          </div>
        </section>

        <!-- 间距 -->
        <section class="rounded-lg border border-border bg-card p-4">
          <h3 class="mb-3 text-sm font-semibold text-foreground">间距 · Spacing</h3>
          <div class="flex flex-col gap-2.5">
            <div v-for="s in spacings" :key="s.token" class="flex items-center gap-3">
              <span class="h-2 rounded-sm bg-primary/60" :style="{ width: `${s.px}px` }" />
              <span class="w-14 text-xs text-foreground">{{ s.token }}</span>
              <code class="text-[11px] text-muted-foreground">{{ s.px }}px</code>
            </div>
          </div>
        </section>

        <!-- 圆角 -->
        <section class="rounded-lg border border-border bg-card p-4">
          <h3 class="mb-3 text-sm font-semibold text-foreground">圆角 · Radius</h3>
          <div class="flex flex-wrap items-end gap-3">
            <div v-for="r in radii" :key="r.label" class="flex flex-col items-center gap-1.5">
              <span
                class="flex size-16 items-center justify-center border border-primary/40 bg-primary/10 text-xs text-primary"
                :style="{ borderRadius: r.px }"
              >
                {{ r.label }}
              </span>
              <code class="text-[10px] text-muted-foreground">{{ r.label }}</code>
            </div>
          </div>
        </section>

        <!-- 阴影 / 动效 -->
        <section class="rounded-lg border border-border bg-card p-4">
          <h3 class="mb-3 text-sm font-semibold text-foreground">阴影 · Shadow</h3>
          <div class="flex flex-wrap gap-3">
            <div class="flex flex-col items-center gap-1.5">
              <span class="size-16 rounded-md border border-border bg-card shadow-sm transition hover:shadow-md" />
              <code class="text-[10px] text-muted-foreground">shadow-sm</code>
            </div>
            <div class="flex flex-col items-center gap-1.5">
              <span class="size-16 rounded-md border border-border bg-card shadow-md" />
              <code class="text-[10px] text-muted-foreground">shadow-md</code>
            </div>
            <div class="flex flex-col items-center gap-1.5">
              <span class="size-16 rounded-md border border-border bg-card shadow-lg" />
              <code class="text-[10px] text-muted-foreground">shadow-lg</code>
            </div>
          </div>
          <p class="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
            动效统一 <code class="rounded bg-muted px-1 text-primary">transition</code> 150~200ms ease：
            悬停抬起 1px + 阴影升级，不做大幅位移。
          </p>
        </section>
      </div>

      <!-- 顶部筛选条 -->
      <section class="rounded-lg border border-border bg-card p-4">
        <div class="mb-3">
          <h3 class="text-sm font-semibold text-foreground">页面骨架 · 顶部筛选条</h3>
          <p class="mt-0.5 text-xs text-muted-foreground">
            右对齐、一行放完：组织 + 周期切换 + 日期；全站顶栏筛选唯一写法
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-end gap-2 rounded-md border border-dashed border-border p-3">
          <ElSelect v-model="topOrg" filterable style="width: 260px">
            <ElOption v-for="o in topOrgOptions" :key="o" :label="o" :value="o" />
          </ElSelect>
          <ElRadioGroup v-model="topPeriod">
            <ElRadioButton value="month">月报</ElRadioButton>
            <ElRadioButton value="quarter">季度</ElRadioButton>
            <ElRadioButton value="year">年报</ElRadioButton>
          </ElRadioGroup>
          <ElDatePicker
            v-model="topMonth"
            format="YYYY年MM月"
            placeholder="选择月"
            style="width: 160px"
            type="month"
            value-format="YYYY-MM"
          />
        </div>
      </section>

      <!-- 页面筛选面板 -->
      <section class="rounded-lg border border-border bg-card p-4">
        <div class="mb-3">
          <h3 class="text-sm font-semibold text-foreground">页面骨架 · 筛选面板</h3>
          <p class="mt-0.5 text-xs text-muted-foreground">
            栅格等宽、label 固定宽度、控件 100% 对齐；操作区与控件左缘对齐
          </p>
        </div>
        <ElForm label-width="78px" :model="filterQuery">
          <div class="grid gap-x-4 md:grid-cols-2 xl:grid-cols-3">
            <ElFormItem label="管理单位">
              <ElCascader
                v-model="filterQuery.companyId"
                :options="orgTree"
                :props="cascaderProps"
                class="w-full"
                clearable
                collapse-tags
                filterable
                placeholder="请选择"
              />
            </ElFormItem>
            <ElFormItem label="路线名称">
              <ElSelect
                v-model="filterQuery.roadName"
                class="w-full"
                clearable
                collapse-tags
                filterable
                multiple
                placeholder="请选择"
              >
                <ElOption v-for="r in roads" :key="r" :label="r" :value="r" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="病害等级">
              <ElSelect v-model="filterQuery.riskLevel" class="w-full" clearable multiple placeholder="请选择">
                <ElOption v-for="lv in levels" :key="lv.level" :label="lv.name" :value="lv.level" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="病害编号">
              <ElInput v-model="filterQuery.id" class="w-full" clearable placeholder="请输入病害编号" />
            </ElFormItem>
            <ElFormItem label="处理状态">
              <ElSelect v-model="filterQuery.status" class="w-full" clearable multiple placeholder="请选择">
                <ElOption v-for="s in statuses" :key="s.value" :label="s.label" :value="s.value" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label=" ">
              <div class="flex gap-2">
                <ElButton type="primary">查询</ElButton>
                <ElButton @click="resetFilter">重置</ElButton>
              </div>
            </ElFormItem>
          </div>
        </ElForm>
      </section>

      <!-- 默认卡片 + 表格 -->
      <section class="rounded-lg border border-border bg-card p-4">
        <div class="mb-3 flex items-center justify-between">
          <div>
            <h3 class="text-sm font-semibold text-foreground">页面骨架 · 卡片 + 表格</h3>
            <p class="mt-0.5 text-xs text-muted-foreground">
              卡片头（标题 + 右侧操作）+ 内容区；表格统一居中、斑马纹、操作列右固定
            </p>
          </div>
          <ElButton size="small" type="primary">导出</ElButton>
        </div>

        <ElTable :data="tableRows" border stripe>
          <ElTableColumn label="编号" min-width="170" prop="id" />
          <ElTableColumn align="center" label="病害类型" min-width="180" prop="risk" />
          <ElTableColumn align="center" label="面积(m²)" width="110">
            <template #default="{ row }">{{ row.area ?? '-' }}</template>
          </ElTableColumn>
          <ElTableColumn align="center" label="养护所" min-width="120" prop="dept" />
          <ElTableColumn align="center" label="状态" width="100">
            <template #default="{ row }">
              <ElTag :type="row.status === '已处理' ? 'success' : 'info'" size="small">
                {{ row.status }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn align="center" fixed="right" label="操作" width="140">
            <template #default>
              <ElButton link type="primary">查看</ElButton>
              <ElButton link type="primary">编辑</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>

        <div class="mt-3 flex justify-end">
          <ElPagination
            v-model:current-page="page"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50]"
            :total="total"
            background
            layout="total, sizes, prev, pager, next"
          />
        </div>
      </section>
    </div>
  </Page>
</template>
