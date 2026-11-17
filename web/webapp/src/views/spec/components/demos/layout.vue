<script lang="ts" setup>
import { ElCol, ElRow } from 'element-plus';
</script>

<template>
  <div class="w-full max-w-lg overflow-hidden">
    <ElRow :gutter="8">
      <ElCol :span="8"><div class="rounded-md bg-primary/10 py-3 text-center text-sm text-primary">8</div></ElCol>
      <ElCol :span="8"><div class="rounded-md bg-muted py-3 text-center text-sm text-muted-foreground">8</div></ElCol>
      <ElCol :span="8"><div class="rounded-md bg-muted py-3 text-center text-sm text-muted-foreground">8</div></ElCol>
    </ElRow>
    <ElRow :gutter="8" class="mt-2">
      <ElCol :span="6"><div class="rounded-md bg-muted py-3 text-center text-sm text-muted-foreground">6</div></ElCol>
      <ElCol :span="12"><div class="rounded-md bg-primary/10 py-3 text-center text-sm text-primary">12</div></ElCol>
      <ElCol :span="6"><div class="rounded-md bg-muted py-3 text-center text-sm text-muted-foreground">6</div></ElCol>
    </ElRow>
  </div>
</template>
