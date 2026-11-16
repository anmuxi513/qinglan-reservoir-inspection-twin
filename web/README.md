# 智能巡检平台前端

当前版本：V1.1.0

前端基于 Vben Admin（Vue 3 + Vite + Element Plus + Tailwind），业务位于 `webapp/src/business`，替换业务只需要改这个目录。

## 启动

```powershell
cd web
pnpm install
pnpm dev
```

访问：

```text
http://localhost:5777
```

## 应用槽位

前端应用目录和构建命令统一由 `app.config.json` 描述：

```json
{
  "app": {
    "dir": "webapp",
    "packageName": "@web-ui/app",
    "dist": "webapp/dist"
  }
}
```

以后替换前端时，优先修改这个文件，根目录的 `pnpm dev` / `pnpm build` 会自动切换到新的应用目录。

## 目录

```text
webapp/src/
├─ business/                可替换业务（页面、路由、接口、3D）
├─ layouts/                 底座布局
├─ router/                  底座路由装载
├─ store/                   底座登录与用户状态
├─ api/core/                底座接口
└─ views/_core/             登录、404、个人中心
```

## 规范

本目录的 AI 入口是 [`AGENTS.md`](AGENTS.md)。

- 唯一 UI 规范：`rules/UI-wlhu.md`

## 开发命令

```powershell
pnpm check:ui-rules   # UI 规范检查
pnpm build            # 生产构建
pnpm typecheck        # 类型检查
```
