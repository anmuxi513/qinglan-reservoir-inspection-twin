<script lang="ts" setup>
import { ElButton, ElDialog, ElForm, ElFormItem, ElInput } from 'element-plus';
import { ref } from 'vue';

const visible = ref(false);
</script>

<template>
  <ElButton class="w-full" type="primary" @click="visible = true">打开对话框</ElButton>
  <ElDialog v-model="visible" title="新增巡查" width="420px">
    <ElForm label-width="70px">
      <ElFormItem label="路线"><ElInput placeholder="请输入路线" /></ElFormItem>
      <ElFormItem label="备注"><ElInput placeholder="选填" /></ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="visible = false">取消</ElButton>
      <ElButton type="primary" @click="visible = false">确定</ElButton>
    </template>
  </ElDialog>
</template>
