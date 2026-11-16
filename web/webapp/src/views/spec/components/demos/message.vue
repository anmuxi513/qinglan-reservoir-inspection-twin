<script lang="ts" setup>
import { ElButton, ElMessage } from 'element-plus';
</script>

<template>
  <div class="w-full flex gap-2">
    <ElButton @click="ElMessage.success('保存成功')">成功</ElButton>
    <ElButton @click="ElMessage.warning('请先选择数据')">警告</ElButton>
    <ElButton @click="ElMessage.error('请求失败')">错误</ElButton>
  </div>
</template>
