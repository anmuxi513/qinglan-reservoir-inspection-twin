<script lang="ts" setup>
import { ElSlider } from 'element-plus';
import { ref } from 'vue';

const value = ref(40);
</script>

<template>
  <div class="w-full w-full max-w-sm">
    <ElSlider v-model="value" :step="10" />
    <p class="mt-1 text-xs text-muted-foreground">进度 {{ value }}%</p>
  </div>
</template>
