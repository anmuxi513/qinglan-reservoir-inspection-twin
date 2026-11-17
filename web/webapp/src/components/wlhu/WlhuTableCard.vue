<script lang="ts" setup>
import { ElEmpty, ElOption, ElPagination, ElSelect, ElTable } from 'element-plus';

withDefaults(
  defineProps<{
    border?: boolean;
    data: any[];
    page: number;
    pageSize: number;
    pageSizes?: number[];
    showPagination?: boolean;
    stripe?: boolean;
    total: number;
  }>(),
  {
    border: false,
    pageSizes: () => [10, 20, 50],
    showPagination: true,
    stripe: false,
  },
);

const emit = defineEmits<{
  'update:page': [page: number];
  'update:pageSize': [pageSize: number];
  'page-change': [page: number];
  'size-change': [pageSize: number];
}>();

function onPageChange(value: number) {
  emit('update:page', value);
  emit('page-change', value);
}

function onSizeChange(value: number | string) {
  const size = Number(value);
  emit('update:pageSize', size);
  emit('size-change', size);
}
</script>

<template>
  <div
    class="wlhu-table-card flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border/60 bg-card"
  >
    <div class="min-h-0 flex-1">
      <ElTable :border="border" :data="data" height="100%" :stripe="stripe">
        <slot />
        <template #empty>
          <slot name="empty">
            <ElEmpty description="暂无数据" />
          </slot>
        </template>
      </ElTable>
    </div>

    <div
      v-if="showPagination"
      class="flex shrink-0 flex-nowrap items-center justify-between gap-3 overflow-x-auto border-t border-border/60 px-3 py-2 whitespace-nowrap"
    >
      <div class="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
        <span>共 {{ total }} 条</span>
        <ElSelect
          class="w-24"
          :model-value="pageSize"
          size="small"
          @update:model-value="onSizeChange"
        >
          <ElOption v-for="size in pageSizes" :key="size" :label="`${size} 条/页`" :value="size" />
        </ElSelect>
      </div>

      <ElPagination
        background
        :current-page="page"
        layout="prev, pager, next"
        :page-size="pageSize"
        :total="total"
        @current-change="onPageChange"
      />
    </div>
  </div>
</template>

<style scoped>
.wlhu-table-card {
  --el-table-border-color: hsl(var(--border) / 0.55);
  --el-table-header-bg-color: hsl(var(--muted) / 0.35);
  --el-table-row-hover-bg-color: hsl(var(--primary) / 0.035);
}

.wlhu-table-card :deep(.el-table) {
  --el-table-border-color: hsl(var(--border) / 0.55);
}

.wlhu-table-card :deep(.el-table th.el-table__cell) {
  background: hsl(var(--muted) / 0.35);
  color: hsl(var(--muted-foreground));
  font-size: 12px;
  font-weight: 500;
}

.wlhu-table-card :deep(.el-table td.el-table__cell) {
  border-bottom-color: hsl(var(--border) / 0.5);
  padding: 12px 0;
}

.wlhu-table-card :deep(.el-table th.el-table__cell) {
  border-bottom-color: hsl(var(--border) / 0.5);
}

.wlhu-table-card :deep(.el-table__inner-wrapper::before) {
  display: none;
}
</style>
