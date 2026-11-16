<script lang="ts" setup>
import { ElButton, ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus';
</script>

<template>
  <ElDropdown class="w-full" trigger="click">
    <ElButton>更多操作</ElButton>
    <template #dropdown>
      <ElDropdownMenu>
        <ElDropdownItem>导出</ElDropdownItem>
        <ElDropdownItem>打印</ElDropdownItem>
        <ElDropdownItem divided>删除</ElDropdownItem>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>
