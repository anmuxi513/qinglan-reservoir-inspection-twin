<script lang="ts" setup>
import { computed, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { ElButton, ElTableColumn, ElTag } from 'element-plus';

import { WlhuTableCard } from '#/components/wlhu';

defineOptions({ name: 'WlhuTableCardDemo' });

const page = ref(1);
const pageSize = ref(10);
const total = computed(() => 23);
const rows = [
  { area: 10, dept: '部门一', id: 'REC-20260601-001', risk: '记录类型 / 分类 A', status: '待处理' },
  { area: 2.5, dept: '部门二', id: 'REC-20260601-002', risk: '记录类型 / 分类 B', status: '已处理' },
  { area: 1.2, dept: '部门三', id: 'REC-20260602-003', risk: '记录类型 / 分类 C', status: '待处理' },
];
</script>

<template>
  <Page content-class="flex h-full min-h-0 flex-col gap-3">
    <WlhuTableCard v-model:page="page" v-model:page-size="pageSize" :data="rows" :total="total">
      <ElTableColumn label="编号" min-width="170" prop="id" />
      <ElTableColumn label="记录类型" min-width="180" prop="risk" />
      <ElTableColumn label="面积(m²)" width="110">
        <template #default="{ row }">{{ row.area ?? '-' }}</template>
      </ElTableColumn>
      <ElTableColumn label="所属部门" min-width="120" prop="dept" />
      <ElTableColumn label="状态" width="100">
        <template #default="{ row }">
          <ElTag :type="row.status === '已处理' ? 'success' : 'info'" size="small">{{ row.status }}</ElTag>
        </template>
      </ElTableColumn>
      <ElTableColumn fixed="right" label="操作" width="140">
        <template #default>
          <ElButton link type="primary">查看</ElButton>
          <ElButton link type="primary">编辑</ElButton>
        </template>
      </ElTableColumn>
    </WlhuTableCard>
  </Page>
</template>
