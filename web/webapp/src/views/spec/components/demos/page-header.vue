<script lang="ts" setup>
import { ElButton, ElPageHeader } from 'element-plus';
</script>

<template>
  <ElPageHeader title="巡查记录" content="返回巡查列表">
    <template #extra><ElButton size="small" type="primary">新增</ElButton></template>
  </ElPageHeader>
</template>
