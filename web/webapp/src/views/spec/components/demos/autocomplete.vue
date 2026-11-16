<script lang="ts" setup>
import { ElAutocomplete, ElInput } from 'element-plus';
import { ref } from 'vue';

const value = ref('');
const items = [
  { value: '沪昆高速' },
  { value: '大广高速' },
  { value: '申嘉湖高速' },
];
function query(search: string, cb: (arr: { value: string }[]) => void) {
  cb(items.filter((i) => i.value.includes(search)));
}
</script>

<template>
  <ElAutocomplete class="w-full" v-model="value" :fetch-suggestions="query" placeholder="输入路线名称联想" style="width: 260px">
    <template #default="{ item }">{{ item.value }}</template>
  </ElAutocomplete>
</template>
