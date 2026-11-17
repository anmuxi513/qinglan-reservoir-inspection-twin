<script lang="ts" setup>
import { ElCheckbox, ElCheckboxGroup } from 'element-plus';
import { ref } from 'vue';

const value = ref(['road']);
const indeterminate = ref(true);
</script>

<template>
  <div class="w-full flex flex-col gap-3">
    <ElCheckboxGroup v-model="value">
      <ElCheckbox value="road">路面</ElCheckbox>
      <ElCheckbox value="bridge">桥梁</ElCheckbox>
      <ElCheckbox value="tunnel">隧道</ElCheckbox>
    </ElCheckboxGroup>
    <ElCheckbox v-model="indeterminate" indeterminate>半选状态</ElCheckbox>
  </div>
</template>
