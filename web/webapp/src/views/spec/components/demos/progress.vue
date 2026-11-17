<script lang="ts" setup>
import { ElProgress } from 'element-plus';
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-4">
    <div>
      <p class="mb-1 text-[11px] text-muted-foreground">检查完成率</p>
      <ElProgress :percentage="72" :stroke-width="10" />
    </div>
    <div>
      <p class="mb-1 text-[11px] text-muted-foreground">待处理占比</p>
      <ElProgress :percentage="45" :stroke-width="10" status="warning" />
    </div>
    <div class="flex justify-center">
      <ElProgress :percentage="72" :width="80" type="circle" />
    </div>
  </div>
</template>
