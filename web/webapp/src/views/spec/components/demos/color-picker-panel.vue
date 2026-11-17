<script lang="ts" setup>
import { ElColorPickerPanel } from 'element-plus';
import { ref } from 'vue';

const color = ref('#57D188');
</script>

<template>
  <div class="w-full rounded-lg border border-border bg-card p-2">
    <ElColorPickerPanel v-model="color" />
  </div>
</template>
