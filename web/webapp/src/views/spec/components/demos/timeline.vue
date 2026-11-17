<script lang="ts" setup>
import { ElTimeline, ElTimelineItem } from 'element-plus';
</script>

<template>
  <ElTimeline>
    <ElTimelineItem timestamp="09:12" type="primary">
      <p class="text-xs text-foreground">发现记录</p>
      <p class="text-[11px] text-muted-foreground">巡查员 · 沪昆高速 LOC-132-200</p>
    </ElTimelineItem>
    <ElTimelineItem timestamp="10:30" type="warning">
      <p class="text-xs text-foreground">派单处理</p>
      <p class="text-[11px] text-muted-foreground">杭州业务中心 · 已接单</p>
    </ElTimelineItem>
    <ElTimelineItem timestamp="14:05" type="success">
      <p class="text-xs text-foreground">完成修复</p>
      <p class="text-[11px] text-muted-foreground">现场复检通过</p>
    </ElTimelineItem>
  </ElTimeline>
</template>
