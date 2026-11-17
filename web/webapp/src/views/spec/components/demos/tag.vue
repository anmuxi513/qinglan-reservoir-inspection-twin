<script lang="ts" setup>
import { ElTag } from 'element-plus';
</script>

<template>
  <div class="w-full flex flex-wrap gap-2">
    <ElTag>默认</ElTag>
    <ElTag type="success">正常</ElTag>
    <ElTag type="warning">处理中</ElTag>
    <ElTag type="danger">已阻断</ElTag>
    <ElTag effect="plain">描边</ElTag>
  </div>
</template>
