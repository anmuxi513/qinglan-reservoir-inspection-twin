# 分支规则

内网 GitLab 只有两个远端分支：

| 分支 | 内容 |
|---|---|
| master | UI 底座 |
| business/water | 最新 UI 底座 + 水利业务 |

两个分支都是独立无历史提交，不共享 Git 祖先。

## 目录

UI 底座：

    packages/
    internal/
    rules/
    skill/
    webapp/src/views/spec/
    webapp/src/components/spec/
    webapp/src/components/wlhu/
    webapp/src/layouts/
    webapp/src/router/
    webapp/src/store/
    webapp/src/views/_core/

水利业务：

    webapp/src/business/
    webapp/public/business/

## 业务分支

业务分支包含：

- 最新 UI 底座
- 水利业务页面和路由
- 水利业务静态资源
- 水利业务环境配置

业务路由唯一入口：

    webapp/src/business/routes.ts

业务静态资源统一放在：

    webapp/public/business/

## UI 底座更新

UI 底座以 master 为准。

业务分支中的 UI 底座目录需要同步时，按文件补丁同步，不要直接 merge 两个无共同祖先的根提交。

业务分支只允许修改：

    webapp/src/business/
    webapp/public/business/
    webapp/.env.development
    webapp/.env.production

## 检查

    pnpm check:ui-rules
    pnpm check:boundary
    pnpm build
