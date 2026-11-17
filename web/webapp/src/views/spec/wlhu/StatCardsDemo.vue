<script lang="ts" setup>
import { Page } from '@vben/common-ui';

import { WlhuStatCards, type WlhuStatGroup } from '#/components/wlhu';

defineOptions({ name: 'WlhuStatCardsDemo' });

const groups: WlhuStatGroup[] = [
  {
    key: 'total',
    total: 1126,
    totalLabel: '记录总数',
    items: [
      { key: 'pushed', label: '已推送', value: 146 },
      { key: 'unpushed', label: '未推送', value: 980 },
    ],
  },
  {
    key: 'disposal',
    title: '处置方式',
    columns: 2,
    items: [
      { key: 'clean', label: '日常保洁', value: 0 },
      { key: 'maintain', label: '日常处理', value: 0 },
      { key: 'suspend', label: '暂不处置', value: 0 },
      { key: 'none', label: '无需处置', value: 0 },
    ],
  },
  {
    key: 'review',
    title: '自动复核',
    columns: 3,
    items: [
      { key: 'pass', label: '复核通过', value: 0 },
      { key: 'reject', label: '复核不通过', value: 0 },
      { key: 'timeout', label: '复核超时', value: 0 },
      { key: 'reviewing', label: '复核中', value: 0 },
      { key: 'unreviewed', label: '未复核', value: 1126 },
    ],
  },
  {
    key: 'overdue',
    title: '已超时记录',
    columns: 2,
    items: [
      { key: 'overdue', label: '已超时', value: 0 },
      { key: 'overMonth', label: '超时超1月', value: 0 },
      { key: 'normal', label: '正常', value: 1126 },
      { key: 'severe', label: '严重超时', value: 0 },
    ],
  },
];
</script>

<template>
  <Page content-class="flex h-full min-h-0 flex-col gap-3">
    <WlhuStatCards :groups="groups" />
  </Page>
</template>
