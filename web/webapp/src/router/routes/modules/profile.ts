import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

/**
 * 个人中心（不在菜单里显示，从右上角头像进入）
 */
const routes: RouteRecordRaw[] = [
  {
    name: 'Profile',
    path: '/profile',
    component: () => import('#/views/_core/profile/index.vue'),
    meta: {
      hideInMenu: true,
      icon: 'lucide:user',
      title: $t('page.auth.profile'),
    },
  },
];

export default routes;
