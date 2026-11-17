<script lang="ts" setup>
import { ElSkeleton } from 'element-plus';
</script>

<template>
  <div class="w-full max-w-md rounded-lg border border-border bg-card p-4">
    <ElSkeleton :rows="4" animated />
  </div>
</template>
