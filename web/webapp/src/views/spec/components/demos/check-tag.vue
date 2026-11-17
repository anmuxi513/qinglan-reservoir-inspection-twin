<script lang="ts" setup>
import { ElCheckTag } from 'element-plus';
import { ref } from 'vue';

const checked = ref(true);
</script>

<template>
  <ElCheckTag class="w-full" v-model="checked">路面记录</ElCheckTag>
</template>
