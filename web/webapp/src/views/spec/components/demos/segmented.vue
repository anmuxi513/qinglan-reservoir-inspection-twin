<script lang="ts" setup>
import { ElSegmented } from 'element-plus';
import { ref } from 'vue';

const value = ref('周');
</script>

<template>
  <ElSegmented class="w-full" v-model="value" :options="['日', '周', '月']" />
</template>
