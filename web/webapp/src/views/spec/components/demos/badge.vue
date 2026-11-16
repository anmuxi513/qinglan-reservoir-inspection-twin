<script lang="ts" setup>
import { ElBadge } from 'element-plus';
</script>

<template>
  <div class="w-full flex items-center gap-8">
    <ElBadge :value="12"><div class="size-10 rounded-md bg-muted" /></ElBadge>
    <ElBadge :value="99" :max="99" type="warning"><div class="size-10 rounded-md bg-muted" /></ElBadge>
    <ElBadge is-dot type="success"><span class="text-xs text-muted-foreground">在线</span></ElBadge>
  </div>
</template>
