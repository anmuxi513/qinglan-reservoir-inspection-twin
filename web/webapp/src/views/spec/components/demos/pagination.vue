<script lang="ts" setup>
import { ElPagination } from 'element-plus';
import { ref } from 'vue';

const page = ref(1);
const size = ref(10);
</script>

<template>
  <ElPagination v-model:current-page="page" v-model:page-size="size" :total="128" background layout="total, sizes, prev, pager, next" />
</template>
