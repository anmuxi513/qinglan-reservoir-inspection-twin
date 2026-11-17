<script lang="ts" setup>
import { ElCalendar } from 'element-plus';
</script>

<template>
  <div class="w-full max-w-xl overflow-hidden rounded-lg border border-border">
    <ElCalendar class="[&_.el-calendar-day]:!h-10 [&_.el-calendar-day]:!text-xs" />
  </div>
</template>
