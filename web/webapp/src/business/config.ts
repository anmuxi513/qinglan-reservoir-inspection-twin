/**
 * 业务层配置入口。
 * 替换业务时优先修改本文件，不要把业务默认值写进 base 应用壳。
 */
export const businessConfig = {
  defaultHomePath: '/inspection/tasks',
  appName: '智能巡检平台',
};

export type BusinessConfig = typeof businessConfig;
