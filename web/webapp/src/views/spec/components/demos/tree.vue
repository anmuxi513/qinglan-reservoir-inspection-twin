<script lang="ts" setup>
import { ElTree } from 'element-plus';

const data = [
  { label: '浙江', children: [{ label: '杭州' }, { label: '宁波' }] },
  { label: '江苏', children: [{ label: '南京' }] },
];
</script>

<template>
  <ElTree :data="data" class="w-64" default-expand-all />
</template>
