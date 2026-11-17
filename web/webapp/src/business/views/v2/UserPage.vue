<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  ElButton,
  ElDescriptions,
  ElDescriptionsItem,
  ElDrawer,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElOption,
  ElPagination,
  ElSelect,
  ElTable,
  ElTableColumn,
  ElTag,
} from 'element-plus';

import { fetchUsers, updateUserStatus } from '#/business/api';
import { useUserStore } from '#/business/stores/user';
import { can, PERMISSIONS } from '#/business/utils/permission';

defineOptions({ name: 'WaterUserPage' });

const userStore = useUserStore();
userStore.ensureDemoUser();
const canManage = computed(() => can(userStore.user, PERMISSIONS.USER_MANAGE));
const loading = ref(false);
const users = ref<any[]>([]);
const keyword = ref('');
const role = ref('');
const status = ref('');
const page = ref(1);
const pageSize = ref(10);
const detailVisible = ref(false);
const detail = ref<any>(null);
const roleTag = (r: string) => ({ admin: 'danger', unit: 'warning', manager: 'success', inspector: 'primary', duty: 'info', leader: 'warning', expert: 'info', algo: 'primary' }[r] || 'info');
const roleOptions = computed(() => [...new Map(users.value.map((u) => [u.role, u.roleName])).entries()].map(([value, label]) => ({ value, label })));
const filtered = computed(() => users.value.filter((u) => {
  if (role.value && u.role !== role.value) return false;
  if (status.value !== '' && u.status !== Number(status.value)) return false;
  const kw = keyword.value.trim().toLowerCase();
  return !kw || (u.name + u.username + u.dept).toLowerCase().includes(kw);
}));
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
const stats = computed(() => [
  { label: '用户总数', value: users.value.length, unit: '人', note: '平台账号台账' },
  { label: '启用账号', value: users.value.filter((u) => u.status === 1).length, unit: '人', note: '可正常登录' },
  { label: '停用账号', value: users.value.filter((u) => u.status !== 1).length, unit: '人', note: '登录已禁用' },
  { label: '角色数量', value: roleOptions.value.length, unit: '类', note: '已配置角色' },
]);
async function load() { loading.value = true; try { const data = await fetchUsers(); users.value = Array.isArray(data) ? data : data.list || []; } catch (e: any) { ElMessage.error(e?.message || '用户加载失败'); } finally { loading.value = false; } }
function reset() { keyword.value = ''; role.value = ''; status.value = ''; page.value = 1; }
function openDetail(row: any) { detail.value = row; detailVisible.value = true; }
async function toggle(row: any) {
  const next = row.status === 1 ? 0 : 1;
  try { await ElMessageBox.confirm('确认' + (next ? '启用' : '停用') + '账号「' + row.name + '」？', next ? '启用账号' : '停用账号', { type: 'warning' }); } catch { return; }
  try { await updateUserStatus(row.id, next); row.status = next; ElMessage.success(next ? '账号已启用' : '账号已停用'); } catch (e: any) { ElMessage.error(e?.message || '状态更新失败'); }
}
onMounted(() => { if (canManage.value) load(); });
</script>

<template>
  <Page description="账号台账 · 角色归属 · 部门归属 · 启停与操作留痕" title="用户管理">
    <div class="flex flex-col gap-4">
      <div class="flex justify-end gap-2"><ElButton :loading="loading" @click="load">刷新</ElButton><ElButton type="primary" @click="ElMessage.info('新增用户（原型演示）')">新增用户</ElButton></div>

      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div v-for="item in stats" :key="item.label" class="rounded-lg border border-border bg-card px-4 py-3"><p class="text-[11px] text-muted-foreground">{{ item.label }}</p><p class="mt-1 flex items-baseline gap-1"><span class="text-xl font-semibold tabular-nums text-foreground">{{ item.value }}</span><span class="text-[11px] text-muted-foreground">{{ item.unit }}</span></p><p class="mt-0.5 text-[11px] text-muted-foreground">{{ item.note }}</p></div>
      </div>

      <div class="rounded-lg border border-border bg-card p-3">
        <div class="flex flex-wrap items-end gap-3">
          <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">关键词</span><ElInput v-model="keyword" clearable placeholder="姓名 / 账号 / 部门" size="small" class="w-56" /></div>
          <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">角色</span><ElSelect v-model="role" clearable placeholder="全部角色" size="small" class="w-40"><ElOption v-for="item in roleOptions" :key="item.value" :label="item.label" :value="item.value" /></ElSelect></div>
          <div class="flex flex-col gap-1"><span class="text-[11px] text-muted-foreground">状态</span><ElSelect v-model="status" clearable placeholder="全部状态" size="small" class="w-32"><ElOption label="启用" value="1" /><ElOption label="停用" value="0" /></ElSelect></div>
          <div class="ml-auto flex gap-2"><ElButton size="small" @click="reset">重置</ElButton><ElButton size="small" type="primary" @click="page = 1">查询</ElButton></div>
        </div>
      </div>

      <div class="rounded-lg border border-border bg-card">
        <ElTable v-loading="loading" :data="paged" stripe style="width: 100%">
          <ElTableColumn label="用户" min-width="220"><template #default="{ row }"><div class="flex items-center gap-3"><div class="grid size-8 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{{ (row.name || '?').slice(0, 1) }}</div><div><p class="text-sm text-foreground">{{ row.name }}</p><p class="mt-1 text-[11px] text-muted-foreground">{{ row.username }}</p></div></div></template></ElTableColumn>
          <ElTableColumn label="角色" width="130"><template #default="{ row }"><ElTag :type="roleTag(row.role)" effect="light" size="small">{{ row.roleName || row.role }}</ElTag></template></ElTableColumn>
          <ElTableColumn label="部门" prop="dept" min-width="150" />
          <ElTableColumn label="状态" width="90"><template #default="{ row }"><ElTag :type="row.status === 1 ? 'success' : 'info'" effect="light" size="small">{{ row.status === 1 ? '启用' : '停用' }}</ElTag></template></ElTableColumn>
          <ElTableColumn label="操作" fixed="right" width="150"><template #default="{ row }"><ElButton link size="small" type="primary" @click="openDetail(row)">详情</ElButton><ElButton link size="small" :type="row.status === 1 ? 'danger' : 'primary'" @click="toggle(row)">{{ row.status === 1 ? '停用' : '启用' }}</ElButton></template></ElTableColumn>
        </ElTable>
        <div class="flex items-center justify-between border-t border-border px-3 py-2"><span class="text-[11px] text-muted-foreground">共 {{ filtered.length }} 个用户</span><ElPagination v-model:current-page="page" v-model:page-size="pageSize" :total="filtered.length" background layout="prev, pager, next" size="small" /></div>
      </div>
    </div>

    <ElDrawer v-model="detailVisible" title="用户详情" size="46%" destroy-on-close>
      <div v-if="detail" class="flex flex-col gap-4">
        <div class="flex items-center gap-3 rounded-lg border border-border bg-card p-4"><div class="grid size-11 place-items-center rounded-full bg-primary/10 text-lg font-semibold text-primary">{{ (detail.name || '?').slice(0, 1) }}</div><div><p class="font-semibold text-foreground">{{ detail.name }}</p><p class="mt-1 text-xs text-muted-foreground">{{ detail.username }} · {{ detail.dept }}</p></div><ElTag class="ml-auto" :type="detail.status === 1 ? 'success' : 'info'" effect="light">{{ detail.status === 1 ? '启用' : '停用' }}</ElTag></div>
        <div class="rounded-lg border border-border bg-card p-4"><ElDescriptions :column="2" border size="small"><ElDescriptionsItem label="账号">{{ detail.username }}</ElDescriptionsItem><ElDescriptionsItem label="姓名">{{ detail.name }}</ElDescriptionsItem><ElDescriptionsItem label="角色">{{ detail.roleName || detail.role }}</ElDescriptionsItem><ElDescriptionsItem label="部门">{{ detail.dept || '—' }}</ElDescriptionsItem><ElDescriptionsItem label="数据范围">{{ detail.dataScope || '按角色授权' }}</ElDescriptionsItem><ElDescriptionsItem label="状态">{{ detail.status === 1 ? '启用' : '停用' }}</ElDescriptionsItem></ElDescriptions></div>
        <div class="rounded-lg border border-border bg-card p-4"><p class="mb-2 text-sm font-semibold text-foreground">操作说明</p><p class="text-xs leading-6 text-muted-foreground">停用账号后立即无法登录，已有会话失效；超级管理员与工程管理员可执行启停操作，并保留操作留痕。</p></div>
        <div class="flex justify-end gap-2"><ElButton @click="detailVisible = false">关闭</ElButton><ElButton type="primary" @click="toggle(detail)">切换状态</ElButton></div>
      </div>
    </ElDrawer>
  </Page>
</template>
