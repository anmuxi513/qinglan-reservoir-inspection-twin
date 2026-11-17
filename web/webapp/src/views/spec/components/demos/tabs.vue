<script lang="ts" setup>
import { ElTabPane, ElTabs } from 'element-plus';
import { ref } from 'vue';

const active = ref('first');
</script>

<template>
  <ElTabs v-model="active">
    <ElTabPane label="概览" name="first">概览内容</ElTabPane>
    <ElTabPane label="明细" name="second">明细内容</ElTabPane>
    <ElTabPane label="附件" name="third">附件内容</ElTabPane>
  </ElTabs>
</template>
