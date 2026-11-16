<script lang="ts" setup>
import { ElAlert } from 'element-plus';
</script>

<template>
  <div class="flex flex-col gap-2">
    <ElAlert :closable="false" show-icon title="数据每天 02:00 同步一次" type="info" />
    <ElAlert :closable="false" show-icon title="有 3 条记录待审核" type="warning" />
    <ElAlert :closable="false" show-icon title="同步失败，请重试" type="error" />
  </div>
</template>
