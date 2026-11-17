<script lang="ts" setup>
import { ElScrollbar } from 'element-plus';
</script>

<template>
  <ElScrollbar class="w-full w-72 rounded-md border border-border" height="150px">
    <div class="p-2">
      <p v-for="i in 12" :key="i" class="py-1 text-xs text-muted-foreground">第 {{ i }} 行：滚动查看内容</p>
    </div>
  </ElScrollbar>
</template>
