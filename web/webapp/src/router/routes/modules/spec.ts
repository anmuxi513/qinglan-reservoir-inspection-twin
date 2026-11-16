import type { RouteRecordRaw } from 'vue-router';

/**
 * UI 规范站点（参考 saas-ui 的 6 个模块，用 vben 的布局 / 组件 / Token 重做）
 * 设计规范 / 组件 / 图标 / 图表 / 地图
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
    name: 'SpecMap',
    path: '/map',
    component: () => import('#/views/spec/map/index.vue'),
    meta: {
      hideInMenu: !showUiSpec,
      icon: 'lucide:map',
      order: 50,
      title: '地图',
    },
  },
];

export default routes;
