<script lang="ts" setup>
import { ElButton, ElEmpty } from 'element-plus';
</script>

<template>
  <ElEmpty :image-size="64" description="还没有巡查记录">
    <ElButton size="small" type="primary">新增记录</ElButton>
  </ElEmpty>
</template>
