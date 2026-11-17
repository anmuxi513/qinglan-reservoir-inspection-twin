<script lang="ts" setup>
import { ref } from 'vue';

import { ArrowDown, ArrowUp } from '@element-plus/icons-vue';

import { ElButton } from 'element-plus';

const props = withDefaults(
  defineProps<{
    collapsible?: boolean;
    defaultExpanded?: boolean;
    resetText?: string;
    searchText?: string;
    showActions?: boolean;
    title?: string;
  }>(),
  {
    collapsible: true,
    defaultExpanded: true,
    resetText: '重置',
    searchText: '查询',
    showActions: true,
    title: '筛选条件',
  },
);

const emit = defineEmits<{
  reset: [];
  search: [];
  'update:expanded': [value: boolean];
}>();

const expanded = ref(props.defaultExpanded);

function toggle() {
  expanded.value = !expanded.value;
  emit('update:expanded', expanded.value);
}

defineExpose({ expanded, toggle });
</script>

<template>
  <div class="group relative shrink-0 rounded-lg border border-border bg-card">
    <div class="p-3 pr-10">
      <slot v-if="expanded" />
      <slot v-else name="collapsed">
        <div class="text-xs text-muted-foreground">{{ title }}</div>
      </slot>

      <div v-if="showActions" class="mt-3 flex flex-nowrap items-center justify-end gap-2 overflow-x-auto whitespace-nowrap">
        <slot name="actions">
          <ElButton @click="emit('reset')">{{ resetText }}</ElButton>
          <ElButton type="primary" @click="emit('search')">{{ searchText }}</ElButton>
        </slot>
      </div>
    </div>

    <button
      v-if="collapsible"
      :aria-label="expanded ? '收起筛选' : '展开筛选'"
      class="absolute top-2 right-2 flex size-6 items-center justify-center rounded-md text-muted-foreground/50 opacity-0 transition-all group-hover:opacity-100 hover:bg-muted hover:text-foreground focus:opacity-100"
      type="button"
      @click="toggle"
    >
      <component :is="expanded ? ArrowUp : ArrowDown" class="size-3.5" />
    </button>
  </div>
</template>
