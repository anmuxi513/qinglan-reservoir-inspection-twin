<script lang="ts" setup>
import { useRouter } from 'vue-router';

const router = useRouter();
</script>

<template>
  <button
    type="button"
    class="mr-2 flex h-8 items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-3 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
    @click="router.push('/water/dashboard')"
  >
    数字孪生大屏
  </button>
</template>
