<script lang="ts" setup>
import { ElText } from 'element-plus';
</script>

<template>
  <div class="w-full flex flex-col gap-2">
    <ElText>默认文本</ElText>
    <ElText type="primary">主色文本</ElText>
    <ElText strong type="success">成功（加粗）</ElText>
    <ElText size="small" type="info">小号说明文字</ElText>
    <div class="max-w-xs pt-1">
      <ElText truncated>这是一段较长的说明文字，超出宽度后自动省略显示</ElText>
    </div>
  </div>
</template>
