<script lang="ts" setup>
import * as ElementPlusIcons from '@element-plus/icons-vue';

import { computed, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { ElIcon, ElInput, ElMessage } from 'element-plus';

defineOptions({ name: 'SpecIcons' });

const keyword = ref('');

const icons = Object.entries(ElementPlusIcons)
  .map(([name, comp]) => ({ name, comp }))
  .sort((a, b) => a.name.localeCompare(b.name));

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  if (!kw) return icons;
  return icons.filter((item) => item.name.toLowerCase().includes(kw));
});

async function copyUsage(name: string) {
  const snippet = `<ElIcon><${name} /></ElIcon>`;
  try {
    await navigator.clipboard.writeText(snippet);
    ElMessage.success(`已复制 ${name}`);
  } catch {
    ElMessage.warning('复制失败，请手动选择');
  }
}
</script>

<template>
  <Page>
    <div class="flex flex-col gap-4">
      <div
        class="sticky top-0 z-10 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-border bg-card/95 px-3 py-2 backdrop-blur"
      >
        <ElInput v-model="keyword" clearable placeholder="搜索图标" size="small" style="width: 220px" />
        <span class="text-[11px] text-muted-foreground">点击图标复制用法</span>
        <span class="ml-auto shrink-0 text-[11px] text-muted-foreground tabular-nums">
          {{ filtered.length }} / {{ icons.length }}
        </span>
      </div>

      <div class="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
        <button
          v-for="item in filtered"
          :key="item.name"
          class="flex flex-col items-center gap-2 rounded-lg border border-border bg-card px-2 py-3 text-center transition-colors hover:border-primary/40 hover:bg-muted/40"
          type="button"
          @click="copyUsage(item.name)"
        >
          <ElIcon :size="22" class="text-foreground">
            <component :is="item.comp" />
          </ElIcon>
          <span class="w-full truncate text-[11px] text-muted-foreground">{{ item.name }}</span>
        </button>
      </div>

      <p v-if="filtered.length === 0" class="py-12 text-center text-sm text-muted-foreground">
        没有匹配的图标
      </p>
    </div>
  </Page>
</template>
