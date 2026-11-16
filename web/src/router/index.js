import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { canAccessPath, normalizeRole } from '@/utils/permission'

const routes = [
  {
    path: '/dashboard',
    name: 'cockpit',
    component: () => import('@/views/CockpitView.vue'),
    meta: { title: '数字孪生大屏', public: true }
  },
  {
    path: '/embed/twin',
    name: 'embed-twin',
    component: () => import('@/views/TwinView.vue'),
    meta: { title: '三维孪生', public: true, embed: true }
  },
  {
    path: '/embed/cesium',
    name: 'embed-cesium',
    component: () => import('@/views/CesiumTwinView.vue'),
    meta: { title: '实景三维', public: true, embed: true }
  },
  {
    path: '/embed/vr',
    name: 'embed-vr',
    component: () => import('@/views/VrView.vue'),
    meta: { title: '720° 全景', public: true, embed: true }
  },
  {
    path: '/',
    component: () => import('@/layout/MainLayout.vue'),
    children: [
      { path: '', redirect: '/dashboard' },
      {
        path: 'inspection',
        name: 'inspection',
        component: () => import('@/views/InspectionView.vue'),
        meta: { title: '巡检任务' }
      },
      {
        path: 'defects',
        name: 'defects',
        component: () => import('@/views/DefectsView.vue'),
        meta: { title: '病害管理' }
      },
      {
        path: 'workorders',
        name: 'workorders',
        component: () => import('@/views/WorkOrdersView.vue'),
        meta: { title: '工单管理', roles: ['SUPER_ADMIN', 'PROJECT_ADMIN'] }
      },
      {
        path: 'panorama',
        name: 'panorama',
        component: () => import('@/views/PanoramaView.vue'),
        meta: { title: '720° 全景' }
      },
      {
        path: 'monitor',
        name: 'monitor',
        component: () => import('@/views/MonitorView.vue'),
        meta: { title: '监测预警' }
      },
      // AI 服务 / DJI 接入页面暂时不在开发环境展示；视图代码保留
      // {
      //   path: 'ai-service',
      //   name: 'ai-service',
      //   component: () => import('@/views/AiServiceView.vue'),
      //   meta: { title: 'AI 服务' }
      // },
      // {
      //   path: 'dji-bridge',
      //   name: 'dji-bridge',
      //   component: () => import('@/views/DjiBridgeView.vue'),
      //   meta: { title: 'DJI 接入' }
      // },
      {
        path: 'users',
        name: 'users',
        component: () => import('@/views/UsersView.vue'),
        meta: { title: '用户管理', roles: ['SUPER_ADMIN'] }
      },
      {
        path: 'roles',
        name: 'roles',
        component: () => import('@/views/RoleManageView.vue'),
        meta: { title: '角色管理', roles: ['SUPER_ADMIN'] }
      },
      {
        path: 'orgs',
        name: 'orgs',
        component: () => import('@/views/OrgManageView.vue'),
        meta: { title: '组织管理', roles: ['SUPER_ADMIN'] }
      },
      {
        path: 'tenants',
        name: 'tenants',
        component: () => import('@/views/TenantsView.vue'),
        meta: { title: '租户管理', roles: ['SUPER_ADMIN'] }
      }
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

let permissionWarnAt = 0
function warnNoPermission() {
  const now = Date.now()
  if (now - permissionWarnAt < 800) return
  permissionWarnAt = now
  ElMessage.warning('当前角色无权限访问该页面，已返回大屏')
}

router.beforeEach(async (to) => {
  const userStore = useUserStore()
  const systemName = '水利工程智能巡检与数字孪生平台'
  document.title = to.meta.title ? to.meta.title + ' · ' + systemName : systemName

  // 1) 演示模式：完全去掉登录校验；无用户时直接注入本地演示管理员
  if (!to.meta.public && !userStore.user) {
    userStore.ensureDemoUser()
  }

  // 2) 角色权限校验（/users 仅超管，其余默认可见）
  if (!to.meta.public) {
    const role = normalizeRole(
      userStore.user ? userStore.user.role : '',
      userStore.user ? userStore.user.roleName : ''
    )
    const metaRoles = to.meta.roles
    const allowedByMeta = !metaRoles || metaRoles.indexOf(role) >= 0
    if (!allowedByMeta || !canAccessPath(userStore.user, to.path)) {
      warnNoPermission()
      if (to.path === '/dashboard') return true
      return { path: '/dashboard' }
    }
  }
  return true
})

export default router
