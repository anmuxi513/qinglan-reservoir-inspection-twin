<script lang="ts" setup>
import { ElTableV2 } from 'element-plus';
import { ref } from 'vue';

const columns = [
  { key: 'id', dataKey: 'id', title: 'ID', width: 80 },
  { key: 'name', dataKey: 'name', title: '路线', width: 280 },
  { key: 'level', dataKey: 'level', title: '等级', width: 100 },
];
const data = ref(Array.from({ length: 200 }, (_, i) => ({ id: i + 1, name: '路线 ' + (i + 1), level: '一级' })));
</script>

<template>
  <ElTableV2 :columns="columns" :data="data" :height="300" :width="560" />
</template>
