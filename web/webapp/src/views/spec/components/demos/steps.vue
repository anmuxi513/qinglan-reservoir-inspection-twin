<script lang="ts" setup>
import { ElStep, ElSteps } from 'element-plus';
import { ref } from 'vue';

const active = ref(1);
</script>

<template>
  <ElSteps :active="active" simple>
    <ElStep title="上报" />
    <ElStep title="审核" />
    <ElStep title="完成" />
  </ElSteps>
  <div class="mt-3"><ElSteps :active="active"><ElStep title="上报" /><ElStep title="审核" /><ElStep title="完成" /></ElSteps></div>
</template>
