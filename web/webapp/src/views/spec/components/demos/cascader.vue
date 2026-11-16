<script lang="ts" setup>
import { ElCascader } from 'element-plus';
import { ref } from 'vue';

const value = ref<string[]>(['zhejiang', 'hangzhou']);
const options = [
  { label: '浙江', value: 'zhejiang', children: [{ label: '杭州', value: 'hangzhou' }, { label: '宁波', value: 'ningbo' }] },
  { label: '江苏', value: 'jiangsu', children: [{ label: '南京', value: 'nanjing' }] },
];
</script>

<template>
  <ElCascader v-model="value" :options="options" class="w-full w-full max-w-xs" />
</template>
