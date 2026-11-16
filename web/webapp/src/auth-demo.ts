/**
 * 测试环境演示身份（仅 VITE_AUTH_MODE=demo 生效）
 *
 * 目的：测试部署没有后端时，登录 / 用户信息 / 权限码全部在本地完成，
 * 不产生任何 /api 请求（否则登录页会打 /api/auth/login、刷新会打 /api/user/info）。
 * 生产构建不要设置该变量。
 */
import { businessConfig } from '#/business/config';

export const DEMO_TOKEN = 'demo-access-token';

export const isDemoAuth = (): boolean =>
  import.meta.env.VITE_AUTH_MODE === 'demo';

export const DEMO_USER = {
  avatar: '',
  homePath: businessConfig.defaultHomePath,
  realName: '演示账号',
  roles: ['super'],
  userId: 'demo',
  username: 'demo',
};
