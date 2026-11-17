<script lang="ts" setup>
import { ElCollapse, ElCollapseItem } from 'element-plus';
import { ref } from 'vue';

const active = ref(['1']);
</script>

<template>
  <ElCollapse v-model="active" class="w-full max-w-xl">
    <ElCollapseItem name="1" title="基础信息">
      <div class="space-y-1 text-xs text-muted-foreground">
        <p>路线：沪昆高速</p>
        <p>位置编号：LOC-132-200</p>
        <p>记录类型：纵向裂缝</p>
      </div>
    </ElCollapseItem>
    <ElCollapseItem name="2" title="处置记录">
      <div class="space-y-1 text-xs text-muted-foreground">
        <p>所属单位：杭州业务中心</p>
        <p>处理时间：2026-11-04 14:05</p>
      </div>
    </ElCollapseItem>
  </ElCollapse>
</template>
