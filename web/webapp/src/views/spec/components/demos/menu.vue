<script lang="ts" setup>
import { ElMenu, ElMenuItem, ElSubMenu } from 'element-plus';
import { ref } from 'vue';

const active = ref('1');
</script>

<template>
  <ElMenu
    v-model:default-active="active"
    class="w-56 border-0 bg-transparent"
    mode="vertical"
  >
    <ElMenuItem
      index="1"
      class="!mb-1 !h-9 !rounded-md !text-[13px] !text-muted-foreground hover:!bg-muted [&.is-active]:!bg-primary/10 [&.is-active]:!text-primary"
    >
      概览
    </ElMenuItem>
    <ElSubMenu index="2" class="!text-[13px] [&.is-active]:!text-primary">
      <template #title>业务管理</template>
      <ElMenuItem
        index="2-1"
        class="!mb-1 !h-9 !rounded-md !text-[13px] !text-muted-foreground hover:!bg-muted [&.is-active]:!bg-primary/10 [&.is-active]:!text-primary"
      >
        巡查记录
      </ElMenuItem>
      <ElMenuItem
        index="2-2"
        class="!mb-1 !h-9 !rounded-md !text-[13px] !text-muted-foreground hover:!bg-muted [&.is-active]:!bg-primary/10 [&.is-active]:!text-primary"
      >
        记录台账
      </ElMenuItem>
    </ElSubMenu>
    <ElMenuItem
      index="3"
      class="!mb-1 !h-9 !rounded-md !text-[13px] !text-muted-foreground hover:!bg-muted [&.is-active]:!bg-primary/10 [&.is-active]:!text-primary"
    >
      系统设置
    </ElMenuItem>
  </ElMenu>
</template>
