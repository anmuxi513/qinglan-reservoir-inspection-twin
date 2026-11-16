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
        <p>桩号：K132+200</p>
        <p>病害类型：纵向裂缝</p>
      </div>
    </ElCollapseItem>
    <ElCollapseItem name="2" title="处置记录">
      <div class="space-y-1 text-xs text-muted-foreground">
        <p>养护单位：杭州养护中心</p>
        <p>处理时间：2026-11-04 14:05</p>
      </div>
    </ElCollapseItem>
  </ElCollapse>
</template>
