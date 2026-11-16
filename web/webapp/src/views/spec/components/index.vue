<script lang="ts" setup>
import { computed, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { ElInput } from 'element-plus';

import DemoCard from '#/components/spec/demo-card.vue';

import { DEMO_LOADERS } from './demos';
import { OUTLINE, TOTAL_COMPONENTS } from './outline';

defineOptions({ name: 'SpecComponents' });

const keyword = ref('');
const activeCategory = ref('all');

const allComponents = computed(() =>
  OUTLINE.flatMap((category) =>
    category.components.map((comp) => ({
      ...comp,
      categoryKey: category.key,
    })),
  ),
);

const filters = computed(() => [
  { key: 'all', title: '全部', count: TOTAL_COMPONENTS },
  ...OUTLINE.map((category) => ({
    key: category.key,
    title: category.title,
    count: category.components.length,
  })),
]);

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  return allComponents.value.filter((comp) => {
    if (activeCategory.value !== 'all' && comp.categoryKey !== activeCategory.value) {
      return false;
    }
    if (!kw) return true;
    return (
      comp.zh.includes(keyword.value.trim()) ||
      comp.en.toLowerCase().includes(kw) ||
      comp.key.includes(kw)
    );
  });
});


/** 这些组件需要整行宽度才能正常展示（穿梭框、虚拟表格） */
const WIDE_COMPONENTS = new Set(['table-v2', 'transfer']);

function loaderOf(key: string) {
  return DEMO_LOADERS[key] ?? (() => Promise.reject(new Error('no demo')));
}

/** 需要整行宽度才能正常展示的组件，统一放到页面末尾 */
const WIDE_KEYS = ['table-v2', 'transfer'];

const normalItems = computed(() =>
  filtered.value.filter((comp) => !WIDE_KEYS.includes(comp.key)),
);

const wideItems = computed(() =>
  WIDE_KEYS.map((key) => filtered.value.find((comp) => comp.key === key)).filter(
    (comp): comp is NonNullable<typeof comp> => Boolean(comp),
  ),
);
</script>

<template>
  <Page>
    <div class="flex flex-col gap-4">
      <!-- 筛选条：吸顶，搜索 + 分类 -->
      <div
        class="sticky top-0 z-10 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-border bg-card/95 px-3 py-2 backdrop-blur"
      >
        <ElInput v-model="keyword" clearable placeholder="搜索组件" size="small" style="width: 200px" />
        <div class="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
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
        <span class="shrink-0 text-[11px] text-muted-foreground tabular-nums">
          {{ filtered.length }} / {{ TOTAL_COMPONENTS }}
        </span>
      </div>

      <div class="columns-1 gap-3 md:columns-2 xl:columns-3">
        <div v-for="comp in normalItems" :key="comp.key" class="mb-3 break-inside-avoid">
          <DemoCard
            :desc="comp.desc"
            :en="comp.en"
            :load="loaderOf(comp.key)"
            :zh="comp.zh || comp.en"
          />
        </div>
      </div>

      <div v-if="wideItems.length" class="grid items-start gap-3 md:grid-cols-2">
        <DemoCard
          v-for="comp in wideItems"
          :key="comp.key"
          :desc="comp.desc"
          :en="comp.en"
          :load="loaderOf(comp.key)"
          :zh="comp.zh || comp.en"
        />
      </div>

      <p v-if="filtered.length === 0" class="py-12 text-center text-sm text-muted-foreground">
        没有匹配的组件
      </p>
    </div>
  </Page>
</template>
