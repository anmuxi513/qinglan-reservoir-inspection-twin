<script lang="ts" setup>
import { ElTimeSelect } from 'element-plus';
import { ref } from 'vue';

const value = ref('09:00');
</script>

<template>
  <ElTimeSelect v-model="value" class="w-full w-full max-w-[180px]" start="08:00" end="18:00" step="01:00" />
</template>
