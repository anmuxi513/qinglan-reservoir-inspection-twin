<script lang="ts" setup>
import { ElButton, ElPopover } from 'element-plus';
</script>

<template>
  <ElPopover class="w-full" placement="bottom" title="筛选说明" width="200">
    <template #reference><ElButton>筛选规则</ElButton></template>
    按管理单位、路线、时间范围过滤。
  </ElPopover>
</template>
