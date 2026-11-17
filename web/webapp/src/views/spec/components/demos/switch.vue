<script lang="ts" setup>
import { ElSwitch } from 'element-plus';
import { ref } from 'vue';

const value = ref(true);
</script>

<template>
  <div class="w-full flex flex-col items-center gap-4">
    <ElSwitch v-model="value" size="large" />
    <ElSwitch v-model="value" active-text="启用" inactive-text="停用" />
  </div>
</template>
