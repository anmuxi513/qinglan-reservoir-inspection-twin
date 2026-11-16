<script lang="ts" setup>
import { ElUpload } from 'element-plus';
</script>

<template>
  <ElUpload action="#" :auto-upload="false" :limit="1" class="w-full w-full max-w-md" drag>
    <div class="px-8 py-6 text-center text-xs text-muted-foreground">
      拖拽文件到此处，或<em class="text-primary not-italic">点击选择</em>
    </div>
  </ElUpload>
</template>
