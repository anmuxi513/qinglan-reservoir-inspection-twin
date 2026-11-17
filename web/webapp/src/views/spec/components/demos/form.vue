<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus';
import { ElButton, ElForm, ElFormItem, ElInput, ElMessage, ElOption, ElSelect } from 'element-plus';
import { reactive, ref } from 'vue';

const formRef = ref<FormInstance>();
const form = reactive({ name: '', region: '' });
const rules: FormRules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  region: [{ required: true, message: '请选择区域', trigger: 'change' }],
};
async function submit() {
  const valid = await formRef.value?.validate().catch(() => false);
  if (valid) ElMessage.success('校验通过');
}
</script>

<template>
  <ElForm ref="formRef" :model="form" :rules="rules" label-width="70px" class="max-w-sm">
    <ElFormItem label="名称" prop="name"><ElInput v-model="form.name" placeholder="请输入名称" /></ElFormItem>
    <ElFormItem label="区域" prop="region">
      <ElSelect v-model="form.region" class="w-full" placeholder="请选择">
        <ElOption label="杭州" value="hangzhou" />
        <ElOption label="宁波" value="ningbo" />
      </ElSelect>
    </ElFormItem>
    <ElFormItem label=" ">
      <ElButton type="primary" @click="submit">提交</ElButton>
      <ElButton>重置</ElButton>
    </ElFormItem>
  </ElForm>
</template>
