<script lang="ts" setup>
import { ElAffix, ElButton } from 'element-plus';
import { ref } from 'vue';

const target = ref<HTMLElement>();
</script>

<template>
  <div ref="target" class="h-40 overflow-y-auto rounded-md border border-border p-3">
    <p class="mb-2 text-xs text-muted-foreground">向下滚动，按钮固定在顶部</p>
    <ElAffix :offset="0" :target="target" position="top">
      <ElButton size="small" type="primary">固定操作</ElButton>
    </ElAffix>
    <div class="h-56" />
    <p class="text-xs text-muted-foreground">滚动区域结束</p>
  </div>
</template>
