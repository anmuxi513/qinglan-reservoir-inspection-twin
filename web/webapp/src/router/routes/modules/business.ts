import type { RouteRecordRaw } from 'vue-router';

import businessRoutes from '#/business/routes';

/**
 * 业务路由装载入口：业务路由全部放在 #/business/routes。
 * 替换业务时只改 business 目录，不改这个壳层文件。
 */
const routes: RouteRecordRaw[] = businessRoutes;

export default routes;
