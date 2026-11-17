<script lang="ts" setup>
import type { WlhuStatGroup, WlhuStatItem } from './types';

const props = withDefaults(
  defineProps<{
    activeKey?: string;
    columns?: 2 | 3 | 4;
    groups?: WlhuStatGroup[];
    items?: WlhuStatItem[];
    title?: string;
  }>(),
  { activeKey: '', columns: 4, groups: () => [], items: () => [], title: '' },
);

const emit = defineEmits<{
  'update:activeKey': [key: string];
  select: [item: WlhuStatItem];
}>();

function select(item: WlhuStatItem) {
  emit('update:activeKey', item.key);
  emit('select', item);
}
</script>

<template>
  <div class="shrink-0">
    <div
      v-if="groups.length > 0"
      class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[260px_1fr_1.2fr_1.2fr]"
    >
      <section
        v-for="group in groups"
        :key="group.key"
        class="min-w-0 rounded-lg border border-border/60 bg-card p-3"
      >
        <template v-if="group.total !== undefined">
          <div class="flex h-full items-center gap-3">
            <div class="shrink-0">
              <div class="text-2xl font-semibold tabular-nums text-foreground">{{ group.total }}</div>
              <div class="mt-0.5 text-[11px] text-muted-foreground">{{ group.totalLabel }}</div>
            </div>
            <div class="flex w-[132px] shrink-0 flex-col gap-1">
              <div
                v-for="item in group.items"
                :key="item.key"
                class="flex items-center justify-between text-xs"
              >
                <span class="truncate text-muted-foreground">{{ item.label }}</span>
                <span class="ml-2 shrink-0 font-medium tabular-nums text-foreground">{{ item.value }}</span>
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <div class="mb-1.5 text-xs font-medium text-foreground">{{ group.title }}</div>
          <div
            class="grid gap-2"
            :class="group.columns === 3 ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2'"
          >
            <div
              v-for="item in group.items"
              :key="item.key"
              class="flex min-w-0 items-center justify-between gap-2 rounded border border-border/60 bg-muted/20 px-2 py-1"
            >
              <span class="truncate text-[11px] text-muted-foreground">{{ item.label }}</span>
              <span class="shrink-0 text-xs font-semibold tabular-nums" :class="item.tone || 'text-foreground'">
                {{ item.value }}
              </span>
            </div>
          </div>
        </template>
      </section>
    </div>

    <div v-else class="grid shrink-0 grid-cols-2 gap-3 md:grid-cols-4">
      <div
        v-for="item in items"
        :key="item.key"
        class="min-w-0 cursor-pointer rounded-lg border bg-card px-4 py-3 transition-colors hover:border-primary/40"
        :class="activeKey === item.key ? 'border-primary bg-primary/5' : 'border-border/60'"
        @click="select(item)"
      >
        <div class="truncate text-xs text-muted-foreground">{{ item.label }}</div>
        <div class="mt-1 truncate text-xl font-semibold tabular-nums" :class="item.tone">{{ item.value }}</div>
      </div>
    </div>
  </div>
</template>
