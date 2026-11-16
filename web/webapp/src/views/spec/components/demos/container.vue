<script lang="ts" setup>
import { ElAside, ElContainer, ElFooter, ElHeader, ElMain } from 'element-plus';
</script>

<template>
  <ElContainer class="h-48 rounded-md border border-border">
    <ElHeader class="flex items-center justify-center bg-muted/40 text-xs text-muted-foreground">Header 页头</ElHeader>
    <ElContainer>
      <ElAside class="flex w-24 items-center justify-center bg-muted/20 text-xs text-muted-foreground" width="96px">Aside</ElAside>
      <ElMain class="flex items-center justify-center text-xs text-muted-foreground">Main 内容区</ElMain>
    </ElContainer>
    <ElFooter class="flex items-center justify-center bg-muted/40 text-xs text-muted-foreground">Footer 页脚</ElFooter>
  </ElContainer>
</template>
