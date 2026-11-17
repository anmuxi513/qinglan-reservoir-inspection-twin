<script lang="ts" setup>
import { ElImage } from 'element-plus';
</script>

<template>
  <div class="flex items-end gap-4">
    <ElImage fit="contain" preview-teleported style="width: 96px; height: 96px; border-radius: 8px; border: 1px solid var(--border)"
      src="https://element-plus.org/images/element-plus-logo.svg" />
    <ElImage fit="cover" style="width: 96px; height: 96px; border-radius: 8px; border: 1px solid var(--border)">
      <template #error>
        <div class="flex h-full w-full items-center justify-center bg-muted text-[11px] text-muted-foreground">加载失败</div>
      </template>
    </ElImage>
  </div>
</template>
