<script lang="ts" setup>
import { ElTransfer } from 'element-plus';
import { ref } from 'vue';

const value = ref([1]);
const data = Array.from({ length: 6 }, (_, i) => ({ key: i + 1, label: '选项 ' + (i + 1) }));
</script>

<template>
  <div class="w-full [&_.el-transfer-panel]:!w-[190px]">
    <ElTransfer v-model="value" :data="data" filterable />
  </div>
</template>
