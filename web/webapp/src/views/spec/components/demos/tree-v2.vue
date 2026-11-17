<script lang="ts" setup>
import { ElTreeV2 } from 'element-plus';
import { ref } from 'vue';

const data = ref(Array.from({ length: 100 }, (_, i) => ({ id: i, label: '节点 ' + (i + 1) })));
</script>

<template>
  <ElTreeV2 :data="data" :height="180" class="w-80" />
</template>
