<script lang="ts" setup>
import { ElDatePicker } from 'element-plus';
import { ref } from 'vue';

const date = ref('');
const range = ref('');
</script>

<template>
  <div class="w-full flex flex-col gap-2">
    <ElDatePicker v-model="date" class="w-64" placeholder="选择日期" type="date" />
    <ElDatePicker v-model="range" class="w-64" end-placeholder="结束" range separate-completer start-placeholder="开始" type="daterange" />
  </div>
</template>
