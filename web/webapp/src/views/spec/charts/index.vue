<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { ElInput } from 'element-plus';

import ExampleCard from '#/components/spec/example-card.vue';

import { CATEGORIES, EXAMPLES, LOADERS } from './examples/manifest';

defineOptions({ name: 'SpecCharts' });

const keyword = ref('');
const activeCategory = ref('all');

const catsEl = ref<HTMLElement>();
const canLeft = ref(false);
const canRight = ref(false);
let observer: ResizeObserver | null = null;

const filters = computed(() => [
  { key: 'all', title: '全部', count: EXAMPLES.length },
  ...CATEGORIES.map((cat) => ({ key: cat.key, title: cat.label, count: cat.count })),
]);

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  return EXAMPLES.filter((item) => {
    if (activeCategory.value !== 'all' && !item.cats.includes(activeCategory.value)) return false;
    if (!kw) return true;
    return (
      item.title.toLowerCase().includes(kw) ||
      item.titleCN.includes(keyword.value.trim()) ||
      item.id.includes(kw)
    );
  });
});

function updateArrows() {
  const el = catsEl.value;
  if (!el) return;
  canLeft.value = el.scrollLeft > 4;
  canRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
}

function scrollCats(direction: -1 | 1) {
  catsEl.value?.scrollBy({ behavior: 'smooth', left: direction * 320 });
}

function loaderOf(item: { cats: string[] }) {
  const key = item.cats[0] ?? CATEGORIES[0]?.key ?? '';
  return LOADERS[key] ?? LOADERS[Object.keys(LOADERS)[0]!]!;
}

onMounted(async () => {
  await nextTick();
  updateArrows();
  observer = new ResizeObserver(updateArrows);
  if (catsEl.value) observer.observe(catsEl.value);
});

onBeforeUnmount(() => {
  observer?.disconnect();
  observer = null;
});
</script>

<template>
  <Page>
    <div class="flex flex-col gap-4">
      <!-- 筛选条：搜索 + 左右切换的分类 -->
      <div
        class="sticky top-0 z-10 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-border bg-card/95 px-3 py-2 backdrop-blur"
      >
        <ElInput v-model="keyword" clearable placeholder="搜索图表" size="small" style="width: 200px" />

        <button
          class="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
          :disabled="!canLeft"
          aria-label="上一组分类"
          type="button"
          @click="scrollCats(-1)"
        >
          ‹
        </button>

        <div
          ref="catsEl"
          class="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          @scroll="updateArrows"
        >
          <button
            v-for="item in filters"
            :key="item.key"
            class="shrink-0 rounded-md px-2 py-1 text-xs transition-colors"
            :class="
              activeCategory === item.key
                ? 'bg-primary/10 font-medium text-primary'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            "
            type="button"
            @click="activeCategory = item.key"
          >
            {{ item.title }}<span class="ml-1 tabular-nums opacity-60">{{ item.count }}</span>
          </button>
        </div>

        <button
          class="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
          :disabled="!canRight"
          aria-label="下一组分类"
          type="button"
          @click="scrollCats(1)"
        >
          ›
        </button>

        <span class="shrink-0 text-[11px] text-muted-foreground tabular-nums">
          {{ filtered.length }} / {{ EXAMPLES.length }}
        </span>
      </div>

      <div class="columns-1 gap-3 md:columns-2 xl:columns-3">
        <div v-for="item in filtered" :key="item.id" class="mb-3 break-inside-avoid">
          <ExampleCard :loader="loaderOf(item)" :meta="item" />
        </div>
      </div>

      <p v-if="filtered.length === 0" class="py-12 text-center text-sm text-muted-foreground">
        没有匹配的图表
      </p>
    </div>
  </Page>
</template>
