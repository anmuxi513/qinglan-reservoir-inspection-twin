<script lang="ts" setup>
import { ElDatePickerPanel } from 'element-plus';
import { ref } from 'vue';

const date = ref(new Date());
</script>

<template>
  <div class="w-full rounded-lg border border-border bg-card p-2">
    <ElDatePickerPanel v-model="date" />
  </div>
</template>
