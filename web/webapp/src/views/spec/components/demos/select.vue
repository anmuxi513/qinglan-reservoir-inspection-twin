<script lang="ts" setup>
import { ElOption, ElSelect } from 'element-plus';
import { ref } from 'vue';

const value = ref('hangzhou');
const options = [
  { label: '杭州', value: 'hangzhou' },
  { label: '宁波', value: 'ningbo' },
  { label: '南京', value: 'nanjing' },
];
</script>

<template>
  <ElSelect v-model="value" class="w-full w-full max-w-xs">
    <ElOption v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
  </ElSelect>
</template>
