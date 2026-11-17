<script lang="ts" setup>
import { ElButton, ElInput, ElTable, ElTableColumn, ElTag } from 'element-plus';
import { ref } from 'vue';

const keyword = ref('');
const data = [
  { name: '沪昆高速 K132', level: '高速', status: '正常' },
  { name: 'G45 大广线 K88', level: '一级', status: '处理中' },
  { name: 'S32 申嘉湖 K12', level: '二级', status: '正常' },
];
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center gap-2">
      <ElInput v-model="keyword" clearable placeholder="搜索路线" class="max-w-[200px]" size="small" />
      <ElButton size="small">重置</ElButton>
      <ElButton class="ml-auto" size="small" type="primary">新增记录</ElButton>
    </div>
    <ElTable :data="data" border size="small" stripe>
      <ElTableColumn label="路线" min-width="160" prop="name" />
      <ElTableColumn label="等级" prop="level" width="90" />
      <ElTableColumn label="状态" width="100">
        <template #default="{ row }">
          <ElTag :type="row.status === '正常' ? 'success' : 'warning'" size="small">{{ row.status }}</ElTag>
        </template>
      </ElTableColumn>
    </ElTable>
  </div>
</template>
