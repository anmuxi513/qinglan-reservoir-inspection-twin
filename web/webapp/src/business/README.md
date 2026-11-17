# business

这里放可替换的业务模块。

## 替换方式

1. 保留 `webapp/src/business` 这个目录入口。
2. 替换本目录下的页面、接口、路由、配置和业务资源。
3. 不改 `packages/`、`internal/`、`rules/`、`skill/`。
4. 如果换了应用目录或产物路径，修改 `web/app.config.json` 和 `web/pnpm-workspace.yaml`。

## 当前入口

```text
business/
├─ views/          页面与三维场景
├─ routes.ts       业务路由
├─ config.ts       默认首页等业务配置
├─ HeaderActions.vue  顶栏业务入口
├─ api/            业务接口
├─ components/     业务组件
├─ data/           业务数据
├─ stores/         业务状态
├─ twin/           三维场景资源逻辑
└─ utils/          业务工具
```

根目录的 `app.config.json` 负责应用槽位，业务替换不需要改底座。


## 业务边界

业务代码只能放在本目录。

允许引用 UI 底座通用组件和 WLHU 组件。

禁止修改：

    webapp/src/views/spec
    webapp/src/components/spec
    webapp/src/components/wlhu
    webapp/src/layouts
    webapp/src/router
    webapp/src/store
    webapp/src/views/_core

业务路由唯一入口：

    webapp/src/business/routes.ts

业务资源目录：

    webapp/public/business
