<script lang="ts" setup>
import { ElStatistic } from 'element-plus';

const items = [
  { label: '本月检查', value: 1286 },
  { label: '待处理', value: 32, suffix: '条' },
  { label: '完成率', value: 96, suffix: '%' },
];
</script>

<template>
  <div class="grid grid-cols-3 gap-3">
    <div v-for="item in items" :key="item.label" class="rounded-md border border-border px-4 py-3">
      <ElStatistic :value="item.value" :suffix="item.suffix" :title="item.label" />
    </div>
  </div>
</template>
