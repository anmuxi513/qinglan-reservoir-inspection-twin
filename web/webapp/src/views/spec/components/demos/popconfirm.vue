<script lang="ts" setup>
import { ElButton, ElPopconfirm } from 'element-plus';
</script>

<template>
  <ElPopconfirm class="w-full" cancel-button-text="取消" confirm-button-text="确定" title="确认归档该记录？">
    <template #reference><ElButton>归档</ElButton></template>
  </ElPopconfirm>
</template>
