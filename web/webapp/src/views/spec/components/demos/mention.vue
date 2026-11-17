<script lang="ts" setup>
import { ElMention } from 'element-plus';
import { ref } from 'vue';

const value = ref('');
const options = [
  { value: '张工', label: '张工' },
  { value: '李工', label: '李工' },
];
</script>

<template>
  <ElMention v-model="value" :options="options" placeholder="输入 @ 提及同事" class="w-full w-full max-w-xs" />
</template>
