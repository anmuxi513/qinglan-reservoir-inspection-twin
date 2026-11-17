import type { RouteRecordRaw } from 'vue-router';

import businessRoutes from '#/business/routes';

/**
 * UI 底座固定业务路由装载器。
 * 业务路由只来自 #/business/routes。
 * 后续新增业务页面不需要改这个文件。
 */
const routes: RouteRecordRaw[] = businessRoutes;

export default routes;
