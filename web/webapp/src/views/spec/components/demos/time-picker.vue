<script lang="ts" setup>
import { ElTimePicker } from 'element-plus';
import { ref } from 'vue';

const value = ref('');
</script>

<template>
  <ElTimePicker v-model="value" class="w-full w-full max-w-[180px]" placeholder="选择时间" />
</template>
