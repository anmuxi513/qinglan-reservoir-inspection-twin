<script lang="ts" setup>
import { ElInputTag } from 'element-plus';
import { ref } from 'vue';

const tags = ref(['路面', '桥梁']);
</script>

<template>
  <ElInputTag class="w-full" v-model="tags" placeholder="输入后回车添加" />
</template>
