import { initPreferences, updatePreferences } from '@vben/preferences';
import { unmountGlobalLoading } from '@vben/utils';

import { overridesPreferences } from './preferences';

// 天地图 token 的域名白名单不接受 localhost，开发环境统一使用 127.0.0.1。
if (import.meta.env.DEV && window.location.hostname === 'localhost') {
  const next = new URL(window.location.href);
  next.hostname = '127.0.0.1';
  window.location.replace(next.toString());
}

/**
 * 应用初始化完成之后再进行页面加载渲染
 */
async function initApplication() {
  // name用于指定项目唯一标识
  // 用于区分不同项目的偏好设置以及存储数据的key前缀以及其他一些需要隔离的数据
  const env = import.meta.env.PROD ? 'prod' : 'dev';
  const appVersion = import.meta.env.VITE_APP_VERSION;
  const namespace = `${import.meta.env.VITE_APP_NAMESPACE}-${appVersion}-${env}`;

  // app偏好设置初始化
  await initPreferences({
    namespace,
    overrides: overridesPreferences,
  });

  // 强制平台品牌名，避免浏览器旧缓存覆盖环境变量中的标题
  await updatePreferences({ app: { name: import.meta.env.VITE_APP_TITLE } });

  // 启动应用并挂载
  // vue应用主要逻辑及视图
  const { bootstrap } = await import('./bootstrap');
  await bootstrap(namespace);

  // 移除并销毁loading
  unmountGlobalLoading();
}

void initApplication();
