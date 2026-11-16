<script lang="ts" setup>
import { ElCarousel, ElCarouselItem } from 'element-plus';
</script>

<template>
  <div class="w-full max-w-xl overflow-hidden rounded-lg border border-border">
    <ElCarousel height="160px">
      <ElCarouselItem v-for="i in 3" :key="i">
        <div class="flex h-full items-center justify-center bg-muted/30 text-sm text-muted-foreground">
          第 {{ i }} 屏
        </div>
      </ElCarouselItem>
    </ElCarousel>
  </div>
</template>
