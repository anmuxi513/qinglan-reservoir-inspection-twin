<script lang="ts" setup>
import { ElButton, ElButtonGroup } from 'element-plus';
</script>

<template>
  <div class="w-full flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <ElButton type="primary">主要按钮</ElButton>
      <ElButton>默认按钮</ElButton>
      <ElButton type="success">成功</ElButton>
      <ElButton type="warning">警告</ElButton>
      <ElButton type="danger">危险</ElButton>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <ElButton plain>朴素</ElButton>
      <ElButton link>链接按钮</ElButton>
      <ElButton disabled>禁用</ElButton>
      <ElButton loading>加载中</ElButton>
      <ElButton round type="primary">圆角</ElButton>
    </div>
    <ElButtonGroup>
      <ElButton>上一页</ElButton>
      <ElButton>下一页</ElButton>
    </ElButtonGroup>
  </div>
</template>
