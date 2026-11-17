<script lang="ts" setup>
import { ElSplitter, ElSplitterPanel } from 'element-plus';
</script>

<template>
  <ElSplitter class="h-40 rounded-md border border-border">
    <ElSplitterPanel>
      <div class="flex h-full items-center justify-center bg-muted/30 text-xs text-muted-foreground">左侧面板</div>
    </ElSplitterPanel>
    <ElSplitterPanel>
      <div class="flex h-full items-center justify-center text-xs text-muted-foreground">右侧面板（可拖拽）</div>
    </ElSplitterPanel>
  </ElSplitter>
</template>
