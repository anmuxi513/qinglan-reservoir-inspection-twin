<script lang="ts" setup>
import { ElInputOtp } from 'element-plus';
import { ref } from 'vue';

const value = ref('');
</script>

<template>
  <div class="w-full flex flex-col items-center gap-2">
    <ElInputOtp v-model="value" :length="6" size="large" />
    <span class="text-[11px] text-muted-foreground">请输入 6 位验证码</span>
  </div>
</template>
