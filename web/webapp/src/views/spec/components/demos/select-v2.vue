<script lang="ts" setup>
import { ElSelectV2 } from 'element-plus';
import { ref } from 'vue';

const value = ref('');
const options = Array.from({ length: 1000 }, (_, i) => ({ label: '路线 ' + (i + 1), value: 'r' + i }));
</script>

<template>
  <ElSelectV2 v-model="value" :options="options" class="w-full w-full max-w-xs" placeholder="1000 条虚拟列表" />
</template>
