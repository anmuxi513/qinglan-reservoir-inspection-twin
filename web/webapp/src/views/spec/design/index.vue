<script lang="ts" setup>
import { Page } from '@vben/common-ui';

import { Search } from '@element-plus/icons-vue';
import { ElButton, ElInput, ElOption, ElSelect, ElTable, ElTableColumn, ElTag } from 'element-plus';

defineOptions({ name: 'SpecDesign' });

const colorTokens = [
  { token: '--background', light: '#FFFFFF', dark: '#1C1E23', usage: '页面背景' },
  { token: '--foreground', light: '#323639', dark: '#F2F2F2', usage: '主文字' },
  { token: '--card', light: '#FFFFFF', dark: '#1C1E23', usage: '卡片 / 表格' },
  { token: '--muted', light: '#F4F4F5', dark: '#27272A', usage: '弱背景 / 表头' },
  { token: '--muted-foreground', light: '#71717A', dark: '#A1A1AA', usage: '次要文字' },
  { token: '--border', light: '#E4E4E7', dark: '#36363A', usage: '边框 / 分割线' },
  { token: '--primary', light: '#006BE6', dark: '#006BE6', usage: '主操作 / 选中' },
  { token: '--secondary', light: '#F4F4F5', dark: '#29292E', usage: '次按钮 / 标签' },
  { token: '--accent', light: '#F4F4F5', dark: '#2E3033', usage: '悬浮 / 选中背景' },
  { token: '--destructive', light: '#FF4D4F', dark: '#DC4446', usage: '危险操作' },
];

const statusTokens = [
  { token: '--primary', light: '#006BE6', dark: '#006BE6', usage: 'Primary' },
  { token: '--success', light: '#57D188', dark: '#57D188', usage: 'Success' },
  { token: '--warning', light: '#EFBD48', dark: '#EFBD48', usage: 'Warning' },
  { token: '--destructive', light: '#FF4D4F', dark: '#DC4446', usage: 'Danger' },
];

const chartColors = ['#006BE6', '#57D188', '#EFBD48', '#FF4D4F', '#909399'];

const typeScale = [
  { cls: 'text-2xl font-bold', meta: '24px / 700', sample: 'Heading 1' },
  { cls: 'text-lg font-semibold', meta: '18px / 600', sample: 'Heading 2' },
  { cls: 'text-base font-medium', meta: '16px / 500', sample: 'Heading 3' },
  { cls: 'text-sm', meta: '14px / 400', sample: 'Body' },
  { cls: 'text-xs text-muted-foreground', meta: '12px / 400', sample: 'Caption' },
];

const spacings = [
  { px: '4', token: 'space-1', rem: '0.25rem' },
  { px: '8', token: 'space-2', rem: '0.5rem' },
  { px: '12', token: 'space-3', rem: '0.75rem' },
  { px: '16', token: 'space-4', rem: '1rem' },
  { px: '24', token: 'space-6', rem: '1.5rem' },
  { px: '32', token: 'space-8', rem: '2rem' },
];

const radii = [
  { label: 'sm', px: '4px', cls: 'rounded-sm' },
  { label: 'md', px: '6px', cls: 'rounded-md' },
  { label: 'lg', px: '8px', cls: 'rounded-lg' },
  { label: 'full', px: '9999px', cls: 'rounded-full' },
];

const shadows = [
  { label: 'shadow-sm', cls: 'shadow-sm', value: '0 1px 2px 0 rgb(0 0 0 / 0.05)' },
  { label: 'shadow-md', cls: 'shadow-md', value: '0 4px 6px -1px rgb(0 0 0 / 0.1)' },
  { label: 'shadow-lg', cls: 'shadow-lg', value: '0 10px 15px -3px rgb(0 0 0 / 0.1)' },
];

const tableRows = [
  { id: 'REC-20260601-001', name: '记录类型 / 分类 A', area: 10, dept: '部门一', status: '待处理' },
  { id: 'REC-20260601-002', name: '记录类型 / 分类 B', area: 2.5, dept: '部门二', status: '已处理' },
];
</script>

<template>
  <Page content-class="flex h-full min-h-0 flex-col gap-3 overflow-y-auto">
    <!-- 色彩 Token -->
    <section class="rounded-lg border border-border bg-card p-4">
      <h3 class="mb-3 text-sm font-semibold text-foreground">颜色 Token</h3>
      <div class="overflow-hidden rounded-md border border-border">
        <table class="w-full text-left text-xs">
          <thead class="bg-muted/60 text-muted-foreground">
            <tr>
              <th class="px-3 py-2 font-medium">Token</th>
              <th class="w-24 px-3 py-2 font-medium">Light</th>
              <th class="w-24 px-3 py-2 font-medium">Dark</th>
              <th class="px-3 py-2 font-medium">用途</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            <tr v-for="c in colorTokens" :key="c.token">
              <td class="px-3 py-2">
                <code class="text-[11px] text-foreground">{{ c.token }}</code>
              </td>
              <td class="px-3 py-2">
                <span class="inline-flex items-center gap-1.5">
                  <span class="size-4 rounded border border-border" :style="{ background: c.light }" />
                  <code class="text-[11px] text-muted-foreground">{{ c.light }}</code>
                </span>
              </td>
              <td class="px-3 py-2">
                <span class="inline-flex items-center gap-1.5">
                  <span class="size-4 rounded border border-border" :style="{ background: c.dark }" />
                  <code class="text-[11px] text-muted-foreground">{{ c.dark }}</code>
                </span>
              </td>
              <td class="px-3 py-2 text-muted-foreground">{{ c.usage }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 状态色 -->
    <section class="rounded-lg border border-border bg-card p-4">
      <h3 class="mb-3 text-sm font-semibold text-foreground">状态颜色</h3>
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div v-for="c in statusTokens" :key="c.token" class="rounded-md border border-border p-3">
          <div class="mb-2 h-9 rounded" :style="{ background: c.light }" />
          <code class="text-[11px] text-foreground">{{ c.token }}</code>
          <div class="mt-1 flex gap-2 text-[11px] text-muted-foreground">
            <span>{{ c.light }}</span>
            <span v-if="c.dark !== c.light">/ {{ c.dark }}</span>
          </div>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <ElTag effect="light">默认</ElTag>
        <ElTag effect="light" type="success">已处理</ElTag>
        <ElTag effect="light" type="warning">待审核</ElTag>
        <ElTag effect="light" type="danger">异常</ElTag>
        <ElTag effect="plain" type="primary">Primary</ElTag>
      </div>
    </section>

    <!-- 黑明暗主题 -->
    <section class="rounded-lg border border-border bg-card p-4">
      <h3 class="mb-3 text-sm font-semibold text-foreground">明暗主题与主题色</h3>
      <div class="grid gap-3 lg:grid-cols-2">
        <div class="rounded-md border border-border p-4" style="background: #ffffff; color: #323639">
          <div class="text-sm font-semibold">Light · #FFFFFF / #323639</div>
          <div class="mt-2 text-xs" style="color: #71717a">--muted-foreground · #71717A</div>
          <div class="mt-3 h-8 rounded" style="background: #006be6" />
        </div>
        <div class="rounded-md border border-border p-4" style="background: #1c1e23; color: #f2f2f2">
          <div class="text-sm font-semibold">Dark · #1C1E23 / #F2F2F2</div>
          <div class="mt-2 text-xs" style="color: #a1a1aa">--muted-foreground · #A1A1AA</div>
          <div class="mt-3 h-8 rounded" style="background: #006be6" />
        </div>
      </div>
      <div class="mt-3 rounded-md border border-border bg-muted/40 p-3 text-xs leading-6 text-muted-foreground">
        <p>页面、卡片、表格、弹窗、输入框必须全部使用语义 Token，黑白主题自动切换。</p>
        <p>主题色由 <code class="text-primary">--primary</code> 控制，业务页面禁止写死主色。</p>
        <p>所有页面必须在右上角切换亮色 / 暗色后检查：文字、边框、表头、禁用态、图表均正常。</p>
      </div>
    </section>

    <!-- 排版 -->
    <section class="rounded-lg border border-border bg-card p-4">
      <h3 class="mb-3 text-sm font-semibold text-foreground">排版</h3>
      <div class="mb-3 rounded-md bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
        font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif
      </div>
      <div class="flex flex-col divide-y divide-border">
        <div v-for="t in typeScale" :key="t.sample" class="flex items-baseline justify-between gap-3 py-2">
          <span :class="t.cls">{{ t.sample }}</span>
          <code class="shrink-0 text-[11px] text-muted-foreground">{{ t.meta }}</code>
        </div>
      </div>
    </section>

    <!-- 间距 / 圆角 -->
    <div class="grid gap-3 lg:grid-cols-2">
      <section class="rounded-lg border border-border bg-card p-4">
        <h3 class="mb-3 text-sm font-semibold text-foreground">间距</h3>
        <div class="flex flex-col gap-2.5">
          <div v-for="s in spacings" :key="s.token" class="flex items-center gap-3">
            <span class="h-2 rounded-sm bg-primary/60" :style="{ width: s.px + 'px' }" />
            <code class="w-16 text-[11px] text-foreground">{{ s.token }}</code>
            <span class="text-[11px] text-muted-foreground">{{ s.px }}px / {{ s.rem }}</span>
          </div>
        </div>
      </section>
      <section class="rounded-lg border border-border bg-card p-4">
        <h3 class="mb-3 text-sm font-semibold text-foreground">圆角</h3>
        <div class="flex flex-wrap items-end gap-4">
          <div v-for="r in radii" :key="r.label" class="flex flex-col items-center gap-1.5">
            <span class="flex size-16 items-center justify-center border border-border bg-muted/30" :class="r.cls">
              <code class="text-[11px] text-muted-foreground">{{ r.label }}</code>
            </span>
            <span class="text-[11px] text-muted-foreground">{{ r.px }}</span>
          </div>
        </div>
      </section>
    </div>

    <!-- 边框 / 阴影 / 动效 -->
    <section class="rounded-lg border border-border bg-card p-4">
      <h3 class="mb-3 text-sm font-semibold text-foreground">边框 · 阴影 · 动效</h3>
      <div class="grid gap-3 lg:grid-cols-3">
        <div class="rounded-md border border-border p-3">
          <div class="text-xs font-medium text-foreground">边框</div>
          <div class="mt-2 text-[11px] text-muted-foreground">1px solid --border</div>
          <div class="mt-2 rounded border border-border px-2 py-1 text-[11px] text-muted-foreground">#E4E4E7 / #36363A</div>
        </div>
        <div class="rounded-md border border-border p-3">
          <div class="text-xs font-medium text-foreground">阴影</div>
          <div class="mt-2 flex gap-2">
            <div v-for="s in shadows" :key="s.label" class="flex flex-col items-center gap-1">
              <span class="size-10 rounded-md border border-border bg-card" :class="s.cls" />
              <code class="text-[10px] text-muted-foreground">{{ s.label }}</code>
            </div>
          </div>
          <div class="mt-2 text-[11px] text-muted-foreground">0 1px 2px / 0 4px 6px / 0 10px 15px</div>
        </div>
        <div class="rounded-md border border-border p-3">
          <div class="text-xs font-medium text-foreground">动效</div>
          <div class="mt-2 text-[11px] text-muted-foreground">150ms / 200ms ease</div>
          <div class="mt-2 text-[11px] text-muted-foreground">悬停抬起 1px，阴影升级，不做大幅位移</div>
        </div>
      </div>
    </section>

    <!-- 组件 -->
    <section class="rounded-lg border border-border bg-card p-4">
      <h3 class="mb-3 text-sm font-semibold text-foreground">组件规格</h3>
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center gap-2">
          <ElButton type="primary">主操作</ElButton>
          <ElButton>次操作</ElButton>
          <ElButton link type="primary">文字操作</ElButton>
          <ElButton type="danger">危险操作</ElButton>
          <ElButton disabled>禁用</ElButton>
        </div>
        <div class="grid gap-3 md:grid-cols-3">
          <div>
            <div class="mb-1 text-[11px] text-muted-foreground">输入框 · 32px</div>
            <ElInput placeholder="请输入" />
          </div>
          <div>
            <div class="mb-1 text-[11px] text-muted-foreground">选择器 · 32px</div>
            <ElSelect placeholder="请选择" style="width: 100%">
              <ElOption label="选项一" value="1" />
              <ElOption label="选项二" value="2" />
            </ElSelect>
          </div>
          <div>
            <div class="mb-1 text-[11px] text-muted-foreground">图标尺寸 · 14 / 16 / 18 / 20</div>
            <div class="flex items-center gap-3 text-muted-foreground">
              <Search class="size-3.5" />
              <Search class="size-4" />
              <Search class="size-[18px]" />
              <Search class="size-5" />
            </div>
          </div>
        </div>
        <div class="overflow-hidden rounded-md border border-border">
          <ElTable :data="tableRows" border stripe size="small">
            <ElTableColumn label="编号" min-width="170" prop="id" />
            <ElTableColumn align="center" label="记录类型" min-width="160" prop="name" />
            <ElTableColumn align="center" label="面积(m²)" width="100" prop="area" />
            <ElTableColumn align="center" label="所属部门" width="110" prop="dept" />
            <ElTableColumn align="center" label="状态" width="100">
              <template #default="{ row }">
                <ElTag :type="row.status === '已处理' ? 'success' : 'info'" size="small">{{ row.status }}</ElTag>
              </template>
            </ElTableColumn>
          </ElTable>
        </div>
      </div>
    </section>

    <!-- 图表色板 -->
    <section class="rounded-lg border border-border bg-card p-4">
      <h3 class="mb-3 text-sm font-semibold text-foreground">图表色板</h3>
      <div class="flex flex-wrap gap-3">
        <div v-for="c in chartColors" :key="c" class="flex flex-col items-center gap-1">
          <span class="size-10 rounded border border-border" :style="{ background: c }" />
          <code class="text-[10px] text-muted-foreground">{{ c }}</code>
        </div>
      </div>
      <p class="mt-3 text-xs text-muted-foreground">
        图表必须通过主题变量读取颜色；亮色、暗色、主题色切换后保持一致，禁止在图表中写死页面私有色。
      </p>
    </section>
  </Page>
</template>
