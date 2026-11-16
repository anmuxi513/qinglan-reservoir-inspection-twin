<script lang="ts" setup>
import { ElButton } from 'element-plus';
import { onBeforeUnmount, ref } from 'vue';

const loading = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
function start() {
  loading.value = true;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { loading.value = false; }, 1500);
}
onBeforeUnmount(() => { if (timer) clearTimeout(timer); });
</script>

<template>
  <div class="w-full flex flex-col gap-2">
    <ElButton size="small" @click="start">触发加载（1.5s）</ElButton>
    <div v-loading="loading" class="flex h-20 items-center justify-center rounded-md border border-dashed border-border text-xs text-muted-foreground">
      局部加载区域
    </div>
  </div>
</template>
