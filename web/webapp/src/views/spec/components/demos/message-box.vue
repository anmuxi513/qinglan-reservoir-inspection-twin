<script lang="ts" setup>
import { ElButton, ElMessage, ElMessageBox } from 'element-plus';

async function confirm() {
  await ElMessageBox.confirm('删除后不可恢复，确认删除？', '提示', {
    cancelButtonText: '取消',
    confirmButtonText: '删除',
    type: 'warning',
  });
  ElMessage.success('已删除');
}
</script>

<template>
  <ElButton class="w-full" type="danger" plain @click="confirm">删除记录</ElButton>
</template>
