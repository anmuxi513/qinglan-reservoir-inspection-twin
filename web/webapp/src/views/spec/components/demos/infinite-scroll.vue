<script lang="ts" setup>
import { ElInfiniteScroll, ElScrollbar } from 'element-plus';
import { ref } from 'vue';

const vInfiniteScroll = ElInfiniteScroll;
const count = ref(20);
const max = 60;
function load() {
  if (count.value < max) count.value = Math.min(max, count.value + 10);
}
</script>

<template>
  <ElScrollbar v-infinite-scroll="load" height="160px" class="w-72 rounded-md border border-border p-2">
    <p v-for="i in count" :key="i" class="py-1 text-xs text-muted-foreground">第 {{ i }} 条记录</p>
    <p v-if="count >= max" class="py-1 text-center text-[11px] text-muted-foreground">没有更多了</p>
  </ElScrollbar>
</template>
