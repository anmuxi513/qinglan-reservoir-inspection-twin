<script lang="ts" setup>
import { ElButton, ElSpace, ElTag } from 'element-plus';
</script>

<template>
  <div class="w-full flex flex-col gap-3">
    <ElSpace :size="8" wrap>
      <ElTag>标签</ElTag>
      <ElTag type="success">已启用</ElTag>
      <ElTag type="info">草稿</ElTag>
    </ElSpace>
    <ElSpace :size="8">
      <ElButton size="small">取消</ElButton>
      <ElButton size="small" type="primary">保存</ElButton>
    </ElSpace>
  </div>
</template>
