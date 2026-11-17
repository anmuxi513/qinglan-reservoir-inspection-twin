<script lang="ts" setup>
import { ElCountdown } from 'element-plus';

const target = Date.now() + 1000 * 60 * 60;
</script>

<template>
  <ElCountdown class="w-full" :value="target" format="HH:mm:ss" />
</template>
