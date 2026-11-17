<script lang="ts" setup>
import type { Component } from 'vue';

import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';

import { ElSkeleton } from 'element-plus';

const props = defineProps<{
  desc?: string;
  en: string;
  load: () => Promise<{ default: Component }>;
  zh: string;
}>();

const rootEl = ref<HTMLElement>();
const comp = shallowRef<Component | null>(null);
const failed = ref(false);
let observer: IntersectionObserver | null = null;
let requested = false;

async function ensureLoaded() {
  if (requested) return;
  requested = true;
  try {
    const mod = await props.load();
    comp.value = mod.default ?? (mod as unknown as Component);
  } catch {
    failed.value = true;
  }
}

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        void ensureLoaded();
        observer?.disconnect();
        observer = null;
      }
    },
    { rootMargin: '240px' },
  );
  if (rootEl.value) observer.observe(rootEl.value);
});

onBeforeUnmount(() => {
  observer?.disconnect();
  observer = null;
});
</script>

<template>
  <section
    ref="rootEl"
    class="flex flex-col overflow-hidden rounded-lg border border-border bg-card"
  >
    <div class="flex-1 p-3">
      <ElSkeleton v-if="!comp" :rows="2" animated />
      <component :is="comp" v-else />
      <p v-if="failed" class="text-xs text-muted-foreground">加载失败</p>
    </div>

    <div class="flex items-baseline justify-between gap-2 border-t border-border px-3 py-1.5">
      <span class="truncate text-[13px] font-medium text-foreground">{{ zh }}</span>
      <code class="shrink-0 truncate text-[11px] text-muted-foreground">{{ en }}</code>
    </div>
  </section>
</template>
