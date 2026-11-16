import { defineOverridesPreferences } from '@vben/preferences';

import { businessConfig } from '#/business/config';

/**
 * @description 项目配置文件
 * 只需要覆盖项目中的一部分配置，不需要的配置不用覆盖，会自动使用默认配置
 * !!! 更改配置后请清空缓存，否则可能不生效
 */
const base = (import.meta.env.VITE_BASE as string) || '/';

export const overridesPreferences = defineOverridesPreferences({
  // overrides
  app: {
    defaultAvatar: `${base}avatar.svg`,
    defaultHomePath: businessConfig.defaultHomePath,
    name: import.meta.env.VITE_APP_TITLE,
  },
  copyright: {
    companyName: '',
    companySiteLink: '',
    date: '',
    enable: false,
    icp: '',
    icpLink: '',
    settingShow: false,
  },
  logo: {
    fit: 'contain',
    source: `${base}logo.svg`,
    sourceDark: `${base}logo.svg`,
    showText: true,
  },
});
