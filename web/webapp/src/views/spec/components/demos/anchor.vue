<script lang="ts" setup>
import { ElAnchor, ElAnchorLink } from 'element-plus';
</script>

<template>
  <ElAnchor :offset="8" class="w-full">
    <ElAnchorLink href="#sec-1" title="基础信息" />
    <ElAnchorLink href="#sec-2" title="处置记录" />
    <ElAnchorLink href="#sec-3" title="附件" />
  </ElAnchor>
  <div id="sec-1" class="mt-2 rounded-md bg-muted/20 p-3 text-xs text-muted-foreground">基础信息内容</div>
  <div id="sec-2" class="mt-2 rounded-md bg-muted/20 p-3 text-xs text-muted-foreground">处置记录内容</div>
  <div id="sec-3" class="mt-2 rounded-md bg-muted/20 p-3 text-xs text-muted-foreground">附件内容</div>
</template>
