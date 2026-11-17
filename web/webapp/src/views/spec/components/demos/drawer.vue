<script lang="ts" setup>
import { ElButton, ElDescriptions, ElDescriptionsItem, ElDrawer } from 'element-plus';
import { ref } from 'vue';

const visible = ref(false);
</script>

<template>
  <ElButton class="w-full" @click="visible = true">打开抽屉</ElButton>
  <ElDrawer v-model="visible" size="360px" title="记录详情">
    <ElDescriptions :column="1" border size="small">
      <ElDescriptionsItem label="路线">沪昆高速</ElDescriptionsItem>
      <ElDescriptionsItem label="位置编号">LOC-132-200</ElDescriptionsItem>
    </ElDescriptions>
  </ElDrawer>
</template>
