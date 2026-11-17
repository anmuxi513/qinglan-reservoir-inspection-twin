import type { RouteRecordRaw } from 'vue-router';

import { RouterView } from 'vue-router';

/**
 * UI 规范站点（参考 saas-ui 的 6 个模块，用 vben 的布局 / 组件 / Token 重做）
 * 设计规范 / 组件 / 图标 / 图表
 */
const showUiSpec = import.meta.env.VITE_SHOW_UI_SPEC === 'true';

const routes: RouteRecordRaw[] = [
  {
    name: 'SpecDesign',
    path: '/design',
    component: () => import('#/views/spec/design/index.vue'),
    meta: {
      hideInMenu: !showUiSpec,
      icon: 'lucide:palette',
      order: 20,
      title: '设计规范',
    },
  },
  {
    name: 'SpecLayout',
    path: '/layout',
    component: () => import('#/views/spec/layout/index.vue'),
    meta: {
      hideInMenu: !showUiSpec,
      icon: 'lucide:layout-template',
      keepAlive: true,
      order: 25,
      title: '页面布局',
    },
  },
  {
    name: 'SpecComponents',
    path: '/components',
    component: () => import('#/views/spec/components/index.vue'),
    meta: {
      hideInMenu: !showUiSpec,
      icon: 'lucide:blocks',
      keepAlive: true,
      order: 30,
      title: '组件',
    },
  },
  {
    name: 'SpecIcons',
    path: '/icons',
    component: () => import('#/views/spec/icons/index.vue'),
    meta: {
      hideInMenu: !showUiSpec,
      icon: 'lucide:shapes',
      keepAlive: true,
      order: 35,
      title: '图标',
    },
  },
  {
    name: 'SpecCharts',
    path: '/charts',
    component: () => import('#/views/spec/charts/index.vue'),
    meta: {
      hideInMenu: !showUiSpec,
      icon: 'lucide:chart-line',
      keepAlive: true,
      order: 40,
      title: '图表',
    },
  },
  {
    name: 'SpecWlhu',
    path: '/wlhu',
    component: RouterView,
    redirect: '/wlhu/filter',
    meta: {
      hideInMenu: !showUiSpec,
      icon: 'lucide:package',
      order: 45,
      title: '封装组件',
    },
    children: [
      {
        name: 'SpecWlhuFilter',
        path: 'filter',
        component: () => import('#/views/spec/wlhu/FilterCardDemo.vue'),
        meta: {
          hideInMenu: !showUiSpec,
          icon: 'lucide:list-filter',
          title: '筛选卡片',
        },
      },
      {
        name: 'SpecWlhuStats',
        path: 'stats',
        component: () => import('#/views/spec/wlhu/StatCardsDemo.vue'),
        meta: {
          hideInMenu: !showUiSpec,
          icon: 'lucide:layout-dashboard',
          title: '统计卡片',
        },
      },
      {
        name: 'SpecWlhuTable',
        path: 'table',
        component: () => import('#/views/spec/wlhu/TableCardDemo.vue'),
        meta: {
          hideInMenu: !showUiSpec,
          icon: 'lucide:table-2',
          title: '表格分页',
        },
      },
    ],
  },
];

export default routes;
