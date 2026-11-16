<script lang="ts" setup>
import type { ExampleMeta } from '#/views/spec/charts/examples/manifest';

import { computed, ref } from 'vue';

import { ElDialog, ElSkeleton } from 'element-plus';

import ExampleChart from './example-chart.vue';

const props = defineProps<{ loader: () => Promise<Record<string, string>>; meta: ExampleMeta }>();

const opened = ref(false);
const code = ref('');
const loadError = ref('');
const thumbLoaded = ref(false);
const thumbFailed = ref(false);
let requested = false;

/** 官方缩略图：已下载到 public/echarts-thumbs，随包发布，离线也能看 */
const thumbUrl = computed(() => `${import.meta.env.BASE_URL}echarts-thumbs/${props.meta.id}.webp`);

async function ensureCode() {
  if (requested) return;
  requested = true;
  try {
    const codes = await props.loader();
    code.value = codes[props.meta.id] ?? '';
    if (!code.value) loadError.value = '示例代码缺失';
  } catch (err: any) {
    loadError.value = String(err?.message ?? err).slice(0, 100);
  }
}

async function open() {
  if (props.meta.gl) return;
  opened.value = true;
  await ensureCode();
}

async function onThumbError() {
  thumbFailed.value = true;
  // 缩略图缺失的非 GL 示例：回退为实时渲染，避免卡片空着
  if (!props.meta.gl) await ensureCode();
}
</script>

<template>
  <section
    class="flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/40"
  >
    <div
      class="cursor-pointer bg-white p-2"
      :class="meta.gl ? 'cursor-default' : ''"
      @click="open"
    >
      <div class="relative flex h-[210px] items-center justify-center">
        <img
          v-if="!thumbFailed"
          :alt="meta.titleCN"
          class="h-full w-full object-contain"
          loading="lazy"
          :src="thumbUrl"
          @error="onThumbError"
          @load="thumbLoaded = true"
        />
        <ElSkeleton v-else-if="!thumbLoaded && !code && !meta.gl" :rows="2" animated class="w-full p-2" />
        <ExampleChart v-else-if="!meta.gl && code" :code="code" height="200px" />
        <span v-else class="px-3 text-center text-xs text-muted-foreground">
          {{ meta.gl ? '3D / GL 示例需要 echarts-gl，仅提供代码' : loadError || '缩略图缺失' }}
        </span>
      </div>
    </div>

    <div class="flex items-baseline justify-between gap-2 border-t border-border px-3 py-1.5">
      <span class="truncate text-[13px] font-medium text-foreground">{{ meta.titleCN }}</span>
      <code class="shrink-0 truncate text-[11px] text-muted-foreground">{{ meta.id }}</code>
    </div>

    <ElDialog v-if="opened" v-model="opened" destroy-on-close top="5vh" width="1080px">
      <template #header>
        <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span class="text-base font-semibold text-foreground">{{ meta.titleCN }}</span>
          <span class="text-xs text-muted-foreground">{{ meta.title }}</span>
          <code class="rounded bg-muted/60 px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {{ meta.id }}
          </code>
        </div>
      </template>

      <div class="flex h-[72vh] flex-col">
        <div class="shrink-0 rounded-md border border-border p-2">
          <ElSkeleton v-if="opened && !code && !loadError" :rows="4" animated />
          <ExampleChart v-else-if="opened && code" :code="code" height="420px" />
          <p v-else class="py-10 text-center text-xs text-muted-foreground">{{ loadError || '示例加载失败' }}</p>
        </div>
        <pre
          v-if="code"
          class="mt-3 min-h-0 flex-1 overflow-auto rounded-md bg-muted/40 p-3 text-[11px] leading-5 text-muted-foreground"
        >{{ code }}</pre>
      </div>
    </ElDialog>
  </section>
</template>
