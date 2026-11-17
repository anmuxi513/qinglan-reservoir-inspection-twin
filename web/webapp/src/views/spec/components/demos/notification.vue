<script lang="ts" setup>
import { ElButton, ElNotification } from 'element-plus';
</script>

<template>
  <ElButton class="w-full" @click="ElNotification({ message: '数据同步已完成', title: '通知', type: 'success' })">
    发送通知
  </ElButton>
</template>
