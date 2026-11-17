<script lang="ts" setup>
import { ElAvatar } from 'element-plus';
</script>

<template>
  <div class="w-full flex items-center gap-5">
    <ElAvatar :size="48">王</ElAvatar>
    <ElAvatar :size="48" shape="square">路</ElAvatar>
    <ElAvatar :size="48" type="primary">沪</ElAvatar>
    <ElAvatar :size="48" src="https://element-plus.org/images/element-plus-logo.svg" />
  </div>
</template>
