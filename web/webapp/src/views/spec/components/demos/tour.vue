<script lang="ts" setup>
import { ElButton, ElTour, ElTourStep } from 'element-plus';
import { ref } from 'vue';

const open = ref(false);
const target = ref<HTMLElement>();
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <div ref="target" class="rounded-md border border-border px-4 py-2 text-xs text-muted-foreground">
      巡查记录 · 新增按钮
    </div>
    <ElButton type="primary" @click="open = true">开始引导</ElButton>
    <ElTour v-model="open">
      <ElTourStep :target="target" description="在这里新增一条巡查记录" title="第一步" />
    </ElTour>
  </div>
</template>
