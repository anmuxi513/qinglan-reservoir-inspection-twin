<script lang="ts" setup>
import { ElButton, ElConfigProvider } from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
</script>

<template>
  <ElConfigProvider class="w-full" :locale="zhCn" size="small">
    <div class="flex flex-col gap-2">
      <p class="text-xs text-muted-foreground">全局语言 zh-CN、组件尺寸 small</p>
      <div class="flex gap-2"><ElButton>按钮</ElButton><ElButton type="primary">主按钮</ElButton></div>
    </div>
  </ElConfigProvider>
</template>
