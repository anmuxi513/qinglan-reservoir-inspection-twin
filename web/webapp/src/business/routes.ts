import type { RouteRecordRaw } from 'vue-router';

import { RouterView } from 'vue-router';

const InspectionPage = () => import('#/business/views/v2/InspectionPage.vue');
const DefectPage = () => import('#/business/views/v2/DefectPage.vue');
const WorkOrderPage = () => import('#/business/views/v2/WorkOrderPage.vue');
const MonitorPage = () => import('#/business/views/v2/MonitorPage.vue');
const UserPage = () => import('#/business/views/v2/UserPage.vue');
const RolePage = () => import('#/business/views/v2/RolePage.vue');
const OrgPage = () => import('#/business/views/v2/OrgPage.vue');
const TenantPage = () => import('#/business/views/v2/TenantPage.vue');
const DashboardPage = () => import('#/business/views/CockpitView.vue');
const CesiumPage = () => import('#/business/views/CesiumTwinView.vue');
const VrPage = () => import('#/business/views/VrView.vue');

/**
 * 水利工程平台菜单（保持旧后台结构）：
 * 巡检业务 / 监测与告警 / 系统管理
 * 三维大屏入口在顶栏“数字孪生大屏”按钮，实景三维与 720 通过大屏场景切换。
 */
const routes: RouteRecordRaw[] = [
  {
    name: 'WaterInspectionGroup',
    path: '/inspection',
    component: RouterView,
    redirect: '/inspection/tasks',
    meta: {
      icon: 'lucide:camera',
      order: 10,
      title: '巡检业务',
    },
    children: [
      { name: 'WaterInspection', path: 'tasks', component: InspectionPage, meta: { icon: 'lucide:clipboard-check', title: '巡检任务' } },
      { name: 'WaterDefects', path: 'defects', component: DefectPage, meta: { icon: 'lucide:bug', title: '病害管理' } },
      { name: 'WaterWorkOrders', path: 'workorders', component: WorkOrderPage, meta: { icon: 'lucide:wrench', title: '工单管理' } },
    ],
  },
  {
    name: 'WaterMonitorGroup',
    path: '/monitor',
    component: RouterView,
    redirect: '/monitor/alarms',
    meta: {
      icon: 'lucide:bell',
      order: 20,
      title: '监测与告警',
    },
    children: [
      { name: 'WaterMonitor', path: 'alarms', component: MonitorPage, meta: { icon: 'lucide:triangle-alert', title: '监测预警' } },
    ],
  },
  {
    name: 'WaterSystemGroup',
    path: '/system',
    component: RouterView,
    redirect: '/system/users',
    meta: {
      icon: 'lucide:users',
      order: 30,
      title: '系统管理',
    },
    children: [
      { name: 'WaterUsers', path: 'users', component: UserPage, meta: { icon: 'lucide:user', title: '用户管理' } },
      { name: 'WaterRoles', path: 'roles', component: RolePage, meta: { icon: 'lucide:shield', title: '角色管理' } },
      { name: 'WaterOrgs', path: 'orgs', component: OrgPage, meta: { icon: 'lucide:building-2', title: '组织管理' } },
      { name: 'WaterTenants', path: 'tenants', component: TenantPage, meta: { icon: 'lucide:building', title: '租户管理' } },
    ],
  },

  // 数字孪生大屏从左侧菜单进入；实景三维和 720 全景通过大屏内场景切换。
  { name: 'WaterDashboard', path: '/water/dashboard', component: DashboardPage, meta: { icon: 'lucide:layout-dashboard', order: 40, title: '数字孪生大屏' } },
  { name: 'WaterCesium', path: '/water/cesium', component: CesiumPage, meta: { hideInMenu: true, hideInTab: true, title: '实景三维' } },
  { name: 'WaterVr', path: '/water/vr', component: VrPage, meta: { hideInMenu: true, hideInTab: true, title: '720° 全景' } },

  // 兼容旧地址
  { path: '/water', redirect: '/inspection/tasks', meta: { hideInMenu: true } },
  { path: '/water/inspection', redirect: '/inspection/tasks', meta: { hideInMenu: true } },
  { path: '/water/defects', redirect: '/inspection/defects', meta: { hideInMenu: true } },
  { path: '/water/workorders', redirect: '/inspection/workorders', meta: { hideInMenu: true } },
  { path: '/water/monitor', redirect: '/monitor/alarms', meta: { hideInMenu: true } },
  { path: '/water/users', redirect: '/system/users', meta: { hideInMenu: true } },
  { path: '/water/roles', redirect: '/system/roles', meta: { hideInMenu: true } },
  { path: '/water/orgs', redirect: '/system/orgs', meta: { hideInMenu: true } },
  { path: '/water/tenants', redirect: '/system/tenants', meta: { hideInMenu: true } },
  { path: '/defects', redirect: '/inspection/defects', meta: { hideInMenu: true } },
  { path: '/workorders', redirect: '/inspection/workorders', meta: { hideInMenu: true } },
  { path: '/users', redirect: '/system/users', meta: { hideInMenu: true } },
  { path: '/roles', redirect: '/system/roles', meta: { hideInMenu: true } },
  { path: '/orgs', redirect: '/system/orgs', meta: { hideInMenu: true } },
  { path: '/tenants', redirect: '/system/tenants', meta: { hideInMenu: true } },
  { path: '/embed/cesium', redirect: '/water/cesium', meta: { hideInMenu: true } },
  { path: '/embed/vr', redirect: '/water/vr', meta: { hideInMenu: true } },
  { path: '/dashboard', redirect: '/water/dashboard', meta: { hideInMenu: true } },
  { path: '/panorama', redirect: '/water/vr', meta: { hideInMenu: true } },
];

export default routes;
