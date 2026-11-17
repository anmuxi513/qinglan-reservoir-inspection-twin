<script lang="ts" setup>
import { ElInput } from 'element-plus';
import { ref } from 'vue';

const value = ref('');
const remark = ref('');
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-3">
    <ElInput v-model="value" clearable placeholder="搜索路线或位置编号">
      <template #prefix>
        <svg class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
        </svg>
      </template>
    </ElInput>
    <ElInput v-model="remark" :maxlength="60" placeholder="补充说明" show-word-limit type="textarea" :rows="2" />
  </div>
</template>
