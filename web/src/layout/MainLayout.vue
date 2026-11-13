<template>
  <div class="admin" :class="{ 'is-collapsed': sidebarCollapsed }">
    <!-- 顶栏：对齐 sass-patrol 蓝色顶栏 -->
    <header class="admin-head">
      <Hamburger class="admin-hamburger" :is-active="!sidebarCollapsed" @toggle-click="sidebarCollapsed = !sidebarCollapsed" />
      <div class="admin-brand">
        <span class="admin-title">青岚水库运行管理平台</span>
      </div>
      <div class="admin-tools">
        <el-switch
          v-model="isDark"
          class="admin-theme-switch"
          inline-prompt
          :active-action-icon="Moon"
          :inactive-action-icon="Sunny"
          aria-label="切换暗色模式"
          @change="toggleTheme"
        />
        <el-tooltip content="系统设置" placement="bottom">
          <button class="admin-icon-btn" type="button" title="系统设置" @click="settingsVisible = true"><el-icon :size="18"><Setting /></el-icon></button>
        </el-tooltip>
        <div class="admin-back" @click="router.push('/dashboard')">数字孪生大屏</div>
        <div class="admin-user-name">{{ userStore.user ? userStore.user.name : '未登录' }}</div>
        <el-dropdown trigger="click" @command="handleUserCommand">
          <button class="admin-avatar-btn" type="button" aria-label="用户菜单">
            <b>{{ avatarText }}</b>
            <el-icon class="admin-user-arrow"><CaretBottom /></el-icon>
          </button>
          <template #dropdown>
            <el-dropdown-menu class="user-dropdown">
              <el-dropdown-item command="profile">账号信息</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>

    <div class="admin-body">
      <!-- 左侧白色多级菜单 -->
      <aside class="admin-sidebar">
        <el-scrollbar class="admin-menu-scroll">
        <el-menu
          :default-active="route.path"
          :collapse="sidebarCollapsed"
          :collapse-transition="false"
          :default-openeds="openGroups"
          :unique-opened="true"
          class="admin-menu"
          router
        >
          <el-sub-menu v-for="group in menuGroups" :key="group.index" :index="group.index">
            <template #title>
              <el-icon><component :is="group.icon" /></el-icon>
              <span>{{ group.label }}</span>
            </template>
            <el-menu-item v-for="item in group.children" :key="item.path" :index="item.path">
              <span>{{ item.label }}</span>
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
        </el-scrollbar>
      </aside>

      <div class="admin-main">
        <nav v-if="!route.meta.fullBleed" class="layout-breadcrumb" aria-label="面包屑">
          <el-breadcrumb class="layout-breadcrumb__nav" separator="›">
            <transition-group name="breadcrumb">
              <el-breadcrumb-item v-for="(item, index) in breadcrumbItems" :key="item.path">
                <span v-if="index === breadcrumbItems.length - 1" class="layout-breadcrumb__current">{{ item.title }}</span>
                <a v-else class="layout-breadcrumb__link" @click.prevent="router.push(item.path)">{{ item.title }}</a>
              </el-breadcrumb-item>
            </transition-group>
          </el-breadcrumb>
        </nav>
        <div v-if="!route.meta.fullBleed" class="admin-tags">
          <button v-for="tab in visitedTabs" :key="tab.path" type="button" class="admin-tab" :class="{ active: route.path === tab.path }" @click="router.push(tab.path)">
            <span>{{ tab.title }}</span>
            <i class="admin-tab-close" @click.stop="closeTab(tab)">×</i>
          </button>
        </div>
        <main class="admin-content" :class="{ 'is-full': route.meta.fullBleed }">
          <router-view />
        </main>
      </div>
    </div>

    <HuDialog v-model="settingsVisible" title="系统设置" width="440px" append-to-body>
      <div class="settings-info">
        <div><span>界面主题</span><el-switch v-model="isDark" inline-prompt :active-action-icon="Moon" :inactive-action-icon="Sunny" @change="toggleTheme" /></div>
        <div><span>数据刷新</span><b>30 秒</b></div>
        <div><span>平台版本</span><b>V1.0</b></div>
      </div>
    </HuDialog>

    <HuDialog v-model="profileVisible" title="账号信息" width="420px" append-to-body>
      <div class="profile-info">
        <div><span>姓名</span><b>{{ userStore.user ? userStore.user.name : '—' }}</b></div>
        <div><span>账号</span><b>{{ userStore.user ? userStore.user.username : '—' }}</b></div>
        <div><span>角色</span><b>{{ displayRoleName }}</b></div>
        <div><span>部门</span><b>{{ userStore.user ? (userStore.user.dept || '—') : '—' }}</b></div>
      </div>
    </HuDialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Bell, Camera, CaretBottom, Moon, Setting, Sunny, User, View } from '@element-plus/icons-vue'
import Hamburger from '@/components/Hamburger.vue'
import { useUserStore } from '@/stores/user'
import { fetchDashboardOverview, mockMode } from '@/api'
import { roleLabel } from '@/utils/permission'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const onlineRate = ref(null)
const visitedTabs = ref([])
const breadcrumbItems = computed(() => {
  const title = route.meta.title || '运行总览'
  return [
    { title: '后台管理', path: '/inspection' },
    { title, path: route.path }
  ]
})
const sidebarCollapsed = ref(false)
const profileVisible = ref(false)
const settingsVisible = ref(false)
const isDark = ref(document.documentElement.classList.contains('dark'))

function toggleTheme(value) {
  document.documentElement.classList.toggle('dark', !!value)
  localStorage.setItem('hydro-theme', value ? 'dark' : 'light')
}
function handleUserCommand(command) {
  if (command === 'profile') profileVisible.value = true
}

const openGroups = computed(() => {
  const path = route.path
  if (path.startsWith('/inspection') || path.startsWith('/defects') || path.startsWith('/workorders')) return ['inspection']
  if (path === '/monitor') return ['monitor']
  if (path.startsWith('/users') || path.startsWith('/tenants')) return ['system']
  if (path.startsWith('/panorama')) return ['visual']
  return []
})
const menuGroups = [
  { index: 'visual', label: '三维可视化', icon: View, children: [
    { label: '三维大屏', path: '/dashboard' },
    { label: '720° 全景', path: '/panorama' }
  ] },
  { index: 'inspection', label: '巡检业务', icon: Camera, children: [
    { label: '巡检任务', path: '/inspection' },
    { label: '病害管理', path: '/defects' },
    { label: '工单管理', path: '/workorders' }
  ] },
  { index: 'monitor', label: '监测与告警', icon: Bell, children: [
    { label: '监测预警', path: '/monitor' }
    // DJI 接入页面暂时不展示；视图代码保留
    // , { label: 'DJI 接入', path: '/dji-bridge' }
  ] },
  // AI 服务页面暂时不展示；视图代码保留
  // { index: 'ai', label: '智能服务', icon: Cpu, children: [
  //   { label: 'AI 服务', path: '/ai-service' }
  // ] },
  { index: 'system', label: '系统管理', icon: User, children: [
    { label: '用户与权限', path: '/users' },
    { label: '租户管理', path: '/tenants' }
  ] }
]

const displayRoleName = computed(() => roleLabel(userStore.user))
const avatarText = computed(() => {
  const name = userStore.user ? userStore.user.name : ''
  return name ? name.slice(0, 1) : '—'
})

onMounted(async () => {
  try {
    const overview = await fetchDashboardOverview()
    onlineRate.value = overview.onlineRate
  } catch (e) {
    onlineRate.value = null
  }
})

function syncTabs() {
  if (route.meta.fullBleed) return
  const path = route.path
  const title = route.meta.title || '运行总览'
  if (!visitedTabs.value.some((tab) => tab.path === path)) visitedTabs.value.push({ path, title })
}
function closeTab(tab) {
  const index = visitedTabs.value.findIndex((item) => item.path === tab.path)
  visitedTabs.value = visitedTabs.value.filter((item) => item.path !== tab.path)
  if (route.path === tab.path) {
    const next = visitedTabs.value[Math.max(0, index - 1)] || visitedTabs.value[0]
    router.push(next ? next.path : '/inspection')
  }
}
watch(() => route.path, syncTabs, { immediate: true })

let mockNoticeShown = false
watch(
  mockMode,
  (enabled) => {
    if (enabled && !mockNoticeShown) {
      mockNoticeShown = true
      ElMessage.warning({
        message: '后端暂无数据或接口不可用，已自动使用内置演示数据（平台功能可正常体验）',
        duration: 5000,
        showClose: true
      })
    }
  },
  { immediate: true }
)
</script>

<style scoped>
.admin { display: flex; flex-direction: column; width: 100%; height: 100vh; overflow: hidden; background: #f5f7fa; }

/* 蓝色顶栏 */
.admin-head { height: 56px; flex: none; display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 0 20px 0 0; background: #175bfa; color: #fff; box-shadow: 0 1px 4px rgba(0, 21, 41, .08); z-index: 10; }
.admin-brand { display: flex; align-items: center; gap: 10px; flex: none; margin-right: auto; }
.admin-logo { width: 28px; height: 28px; display: grid; place-items: center; border-radius: 6px; background: rgba(255,255,255,.16); color: #fff; font-family: var(--font-serif); font-size: 15px; }
.admin-title { color: #fff; font-size: 16px; font-weight: 600; letter-spacing: .04em; white-space: nowrap; }
.admin-tools { display: flex; align-items: center; gap: 12px; flex: none; padding-right: 8px; }
.admin-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: rgba(255,255,255,.85); cursor: pointer; transition: background .2s, color .2s; }
.admin-icon-btn:hover { background: rgba(255,255,255,.12); color: #fff; }
.admin-theme-switch { height: 24px; }
.admin-theme-switch :deep(.el-switch__core) { min-width: 44px; height: 24px; border-radius: 12px; border: 0; overflow: hidden; background: rgba(255,255,255,.28) !important; }
.admin-theme-switch :deep(.el-switch.is-checked .el-switch__core) { background: rgba(0,0,0,.35) !important; }
.admin-theme-switch :deep(.el-switch__core .el-switch__action) { width: 20px; height: 20px; left: 2px; top: 2px; background: #fff; color: #606266; }
.admin-theme-switch :deep(.el-switch.is-checked .el-switch__core .el-switch__action) { left: calc(100% - 22px); background: #1a1a1a; color: #cfd3dc; }
.admin-theme-switch :deep(.el-switch__action .el-icon) { font-size: 12px; }
.admin-online { display: inline-flex; align-items: center; gap: 6px; color: rgba(255,255,255,.82); font-size: 12px; white-space: nowrap; }
.admin-online i { width: 6px; height: 6px; border-radius: 50%; background: #5cf2c8; }
.admin-user-name { font-size: 13px; color: rgba(255,255,255,.85); max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.admin-avatar-btn { display: flex; align-items: center; gap: 4px; border: 0; background: transparent; color: inherit; cursor: pointer; padding: 0; }
.admin-avatar-btn b { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: rgba(255,255,255,.16); color: #fff; font-size: 12px; font-weight: 500; }
.admin-user-arrow { color: rgba(255,255,255,.7); font-size: 12px; }
.admin-back { font-size: 15px; font-weight: 600; color: rgba(255,255,255,.95); padding: 6px 10px; border-radius: 6px; cursor: pointer; transition: background .2s; }
.admin-back:hover { background: rgba(255,255,255,.12); }

/* 侧栏：白色 + 多级菜单 */
.admin-body { flex: 1; min-height: 0; display: flex; }
.is-collapsed .admin-sidebar { width: 54px; }
.is-collapsed .admin-menu-label { opacity: 0; height: 8px; padding: 0; overflow: hidden; }
.is-collapsed .admin-menu { padding-left: 7px; padding-right: 7px; }
.is-collapsed .admin-menu :deep(.el-menu-item), .is-collapsed .admin-menu :deep(.el-sub-menu__title) { justify-content: center; padding: 0 !important; }
.is-collapsed .admin-menu :deep(.el-sub-menu__title span), .is-collapsed .admin-menu :deep(.el-menu-item span), .is-collapsed .admin-menu :deep(.el-sub-menu__icon-arrow) { display: none; }
.is-collapsed .admin-title { display: none; }
.admin-sidebar { width: 205px; flex: none; background: #fff; border-right: none; display: flex; flex-direction: column; padding: 4px 0; overflow: hidden; transition: width .28s; }
.admin-menu-scroll { flex: 1; min-height: 0; }
.admin-menu-scroll :deep(.el-scrollbar__view) { height: 100%; }
.admin-menu-label { padding: 0 20px 8px; color: #909399; font-size: 11px; letter-spacing: .08em; }
.admin-menu { border-right: 0 !important; background: transparent !important; padding: 4px 8px 16px; display: flex; flex-direction: column; gap: 4px; }
:deep(.admin-menu .el-menu-item),
:deep(.admin-menu .el-sub-menu__title) { height: 46px; line-height: 46px; margin: 0 !important; border-radius: 8px; color: #5f5f6b; font-size: 13px; }
:deep(.admin-menu .el-sub-menu .el-menu) { display: flex; flex-direction: column; gap: 2px; padding: 4px 0 2px !important; background: #fff; }
:deep(.admin-menu .el-sub-menu .el-menu-item) { margin: 0 !important; }
:deep(.admin-menu .el-collapse-transition-enter-active), :deep(.admin-menu .el-collapse-transition-leave-active), :deep(.admin-menu .el-menu--inline) { transition: none !important; }
:deep(.admin-menu .el-sub-menu__icon-arrow) { transition: transform .15s ease !important; }
:deep(.admin-menu .el-menu-item:hover),
:deep(.admin-menu .el-sub-menu__title:hover) { background: #edeff4; color: #2262c2; }
:deep(.admin-menu .el-sub-menu .el-menu-item) { min-width: 0; height: 40px; line-height: 40px; padding-left: 45px !important; color: #5f5f6b; font-size: 13px; }
:deep(.admin-menu .el-sub-menu .el-menu-item:hover) { background: #edeff4; color: #2262c2; }
:deep(.admin-menu .el-menu-item.is-active) { color: #2262c2; background: #eef4ff; font-weight: 600; box-shadow: inset 3px 0 0 #2262c2; }
:deep(.admin-menu .el-sub-menu.is-active > .el-sub-menu__title) { color: #2262c2; }
:deep(.admin-menu .el-icon) { font-size: 16px; margin-right: 8px; color: #7b7f8a; }
:deep(.admin-menu .el-menu-item.is-active .el-icon) { color: #2262c2; }
:deep(.admin-menu .el-sub-menu__icon-arrow) { color: #a8abb2; }

/* 内容区：浅灰底 + 白色页面卡片 */
.admin-main { flex: 1; min-width: 0; display: flex; flex-direction: column; background: #f5f7fa; }
.layout-breadcrumb { display: flex; align-items: center; flex: none; padding: 10px 22px; background: var(--el-bg-color); border-bottom: 1px solid var(--el-border-color-lighter); }
.layout-breadcrumb__nav { width: 100%; font-size: 13px; line-height: 1.5; letter-spacing: .02em; }
.layout-breadcrumb__nav :deep(.el-breadcrumb__separator) { margin: 0 8px; font-weight: 400; font-size: 12px; color: var(--el-text-color-placeholder); }
.layout-breadcrumb__nav :deep(.el-breadcrumb__item) { display: inline-flex; align-items: center; }
.layout-breadcrumb__link { display: inline-block; color: var(--el-color-primary); font-weight: 500; text-decoration: none; cursor: pointer; border-radius: 4px; padding: 2px 6px; margin: -2px -6px; transition: all .2s ease; }
.layout-breadcrumb__link:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; background-color: var(--el-fill-color-light); }
.layout-breadcrumb__current { color: var(--el-text-color-primary); font-weight: 600; padding: 2px 0; }
.admin-tags { height: 40px; flex: none; display: flex; align-items: center; gap: 8px; padding: 6px 16px; background: transparent; box-shadow: 0 1px 0 var(--el-border-color-lighter); overflow-x: auto; overflow-y: hidden; scrollbar-width: none; }
.admin-tags::-webkit-scrollbar { display: none; }
.admin-tab { display: inline-flex; align-items: center; flex-shrink: 0; max-width: 200px; height: 28px; padding: 0 10px; border: 1px solid var(--el-border-color); border-radius: 6px; background: var(--surface); color: var(--el-text-color-regular); font-size: 12px; cursor: pointer; transition: all .15s ease; }
.admin-tab:hover { color: var(--el-color-primary); border-color: var(--el-color-primary-light-5); }
.admin-tab.active { font-weight: 600; color: var(--el-color-primary); background-color: var(--el-color-primary-light-9); border-color: var(--el-color-primary-light-5); box-shadow: 0 0 0 1px var(--el-color-primary-light-7); }
.admin-tab-close { font-style: normal; color: var(--el-text-color-placeholder); font-size: 12px; line-height: 1; margin-left: 6px; padding: 2px; border-radius: 50%; }
.admin-tab-close:hover { color: var(--el-color-danger); background: var(--el-fill-color); }
.admin-tab i:hover { color: #f56c6c; }
.admin-crumb { height: 36px; flex: none; display: flex; align-items: center; gap: 6px; padding: 0 20px; color: #909399; font-size: 12px; background: #f5f7fa; }
.admin-crumb b { color: #606266; font-weight: 400; }
.admin-crumb i { color: #c0c4cc; font-style: normal; }
.admin-content { flex: 1; min-height: 0; overflow-y: auto; position: relative; }
.admin-content.is-full { overflow: hidden; }
.profile-info { display: flex; flex-direction: column; gap: 0; }
.profile-info > div { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 0; border-bottom: 1px solid #ebeef5; }
.profile-info > div:last-child { border-bottom: 0; }
.profile-info span { color: #909399; font-size: 13px; flex: 1; }
.profile-info b { color: #303133; font-size: 13px; font-weight: 500; }
html.dark .profile-info > div { border-color: #363637; }
html.dark .profile-info span { color: #a3a6ad; }
html.dark .profile-info b { color: #e5eaf3; }

button:focus-visible, a:focus-visible { outline: 2px solid #175bfa; outline-offset: 2px; }
@media (max-width: 1180px) {
  .admin-sidebar { width: 190px; } .admin-online { display: none; } .admin-user small { display: none; }
}
@media (max-width: 900px) {
  .admin-sidebar { display: none; } .admin-head { padding: 0 14px; } .admin-title { font-size: 14px; }
}
</style>
