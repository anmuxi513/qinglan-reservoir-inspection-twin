<template>
  <div class="w-full flex flex-wrap gap-3">
    <div v-for="c in ['primary', 'success', 'warning', 'danger', 'info']" :key="c" class="flex flex-col items-center gap-1">
      <span class="size-10 rounded-md" :style="{ backgroundColor: 'var(--el-color-' + c + ')' }" />
      <span class="text-[11px] text-muted-foreground">{{ c }}</span>
    </div>
  </div>
</template>
