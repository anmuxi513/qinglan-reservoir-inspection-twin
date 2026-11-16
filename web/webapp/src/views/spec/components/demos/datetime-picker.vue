<script lang="ts" setup>
import { ElDatePicker } from 'element-plus';
import { ref } from 'vue';

const value = ref('');
</script>

<template>
  <ElDatePicker v-model="value" class="w-full w-64" placeholder="选择日期时间" type="datetime" />
</template>
