<script lang="ts" setup>
import { ElButton, ElResult } from 'element-plus';
</script>

<template>
  <ElResult icon="success" title="提交成功" sub-title="巡查记录已保存，等待审核">
    <template #extra>
      <ElButton size="small" type="primary">查看记录</ElButton>
    </template>
  </ElResult>
</template>
