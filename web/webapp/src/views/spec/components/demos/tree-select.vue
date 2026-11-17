<script lang="ts" setup>
import { ElTreeSelect } from 'element-plus';
import { ref } from 'vue';

const value = ref('hangzhou');
const data = [
  { value: 'zhejiang', label: '浙江', children: [{ value: 'hangzhou', label: '杭州' }, { value: 'ningbo', label: '宁波' }] },
  { value: 'jiangsu', label: '江苏', children: [{ value: 'nanjing', label: '南京' }] },
];
</script>

<template>
  <ElTreeSelect v-model="value" :data="data" class="w-full w-full max-w-xs" check-strictly />
</template>
