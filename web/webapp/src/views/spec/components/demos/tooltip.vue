<script lang="ts" setup>
import { ElButton, ElTag, ElTooltip } from 'element-plus';
</script>

<template>
  <div class="w-full flex items-center gap-3">
    <ElTooltip content="按里程统计" placement="top"><ElButton>悬停查看</ElButton></ElTooltip>
    <ElTooltip content="已同步" placement="right"><ElTag type="success">同步</ElTag></ElTooltip>
  </div>
</template>
