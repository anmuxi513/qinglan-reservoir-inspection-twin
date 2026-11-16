<script lang="ts" setup>
import { ElLink } from 'element-plus';
</script>

<template>
  <div class="w-full flex flex-wrap items-center gap-4">
    <ElLink type="primary">查看详情</ElLink>
    <ElLink type="success">下载报告</ElLink>
    <ElLink underline="always">常显下划线</ElLink>
    <ElLink disabled>禁用链接</ElLink>
  </div>
</template>
