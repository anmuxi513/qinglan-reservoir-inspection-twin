<script lang="ts" setup>
import { ElRadio, ElRadioButton, ElRadioGroup } from 'element-plus';
import { ref } from 'vue';

const value = ref('month');
</script>

<template>
  <div class="w-full flex flex-col gap-3">
    <ElRadioGroup v-model="value">
      <ElRadio value="month">月报</ElRadio>
      <ElRadio value="quarter">季报</ElRadio>
      <ElRadio value="year">年报</ElRadio>
    </ElRadioGroup>
    <ElRadioGroup v-model="value">
      <ElRadioButton value="month">月</ElRadioButton>
      <ElRadioButton value="quarter">季</ElRadioButton>
      <ElRadioButton value="year">年</ElRadioButton>
    </ElRadioGroup>
  </div>
</template>
