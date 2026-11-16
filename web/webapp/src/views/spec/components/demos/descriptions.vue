<script lang="ts" setup>
import { ElDescriptions, ElDescriptionsItem, ElTag } from 'element-plus';
</script>

<template>
  <ElDescriptions :column="2" border size="small" style="width: 100%">
    <ElDescriptionsItem label="路线">沪昆高速</ElDescriptionsItem>
    <ElDescriptionsItem label="桩号">K132+200</ElDescriptionsItem>
    <ElDescriptionsItem label="状态"><ElTag size="small" type="success">正常</ElTag></ElDescriptionsItem>
    <ElDescriptionsItem label="养护单位">杭州养护中心</ElDescriptionsItem>
  </ElDescriptions>
</template>
