<script lang="ts" setup>
import { ElButton, ElCard, ElTag } from 'element-plus';
</script>

<template>
  <ElCard class="max-w-sm" shadow="never">
    <template #header>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium">巡查记录</span>
        <ElTag size="small" type="success">已完成</ElTag>
      </div>
    </template>
    <p class="text-xs text-muted-foreground">沪昆高速 LOC-132-200，路面出现纵向裂缝，已派单并完成修复。</p>
    <template #footer>
      <div class="flex justify-end gap-2">
        <ElButton size="small">查看</ElButton>
        <ElButton size="small" type="primary">导出</ElButton>
      </div>
    </template>
  </ElCard>
</template>
