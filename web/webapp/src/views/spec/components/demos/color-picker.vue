<script lang="ts" setup>
import { ElColorPicker } from 'element-plus';
import { ref } from 'vue';

const color = ref('#409eff');
const presets = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#22c1a4'];
</script>

<template>
  <div class="w-full flex flex-col gap-4">
    <div class="flex items-center gap-3">
      <ElColorPicker v-model="color" />
      <code class="text-xs text-muted-foreground">{{ color }}</code>
    </div>
    <div class="flex gap-2">
      <button v-for="c in presets" :key="c" class="size-6 rounded-md border border-border transition hover:scale-105"
        :style="{ backgroundColor: c }" type="button" @click="color = c" />
    </div>
  </div>
</template>
