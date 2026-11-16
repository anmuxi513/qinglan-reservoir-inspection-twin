<script lang="ts" setup>
import { ElInputNumber } from 'element-plus';
import { ref } from 'vue';

const value = ref(3);
</script>

<template>
  <div class="w-full flex items-center gap-3">
    <ElInputNumber v-model="value" :max="10" :min="0" />
    <span class="text-xs text-muted-foreground">当前值 {{ value }}</span>
  </div>
</template>
