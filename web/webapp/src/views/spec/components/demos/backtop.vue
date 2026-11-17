<script lang="ts" setup>
import { ElBacktop } from 'element-plus';
import { ref } from 'vue';

const box = ref<HTMLElement>();
</script>

<template>
  <div ref="box" class="h-40 w-72 overflow-y-auto rounded-md border border-border p-3">
    <p class="mb-2 text-xs text-muted-foreground">滚动到底部会出现回到顶部按钮</p>
    <div class="h-64" />
    <p class="text-xs text-muted-foreground">滚动区域结束</p>
    <ElBacktop :bottom="8" :right="8" :target="box" :visibility-height="0" />
  </div>
</template>
