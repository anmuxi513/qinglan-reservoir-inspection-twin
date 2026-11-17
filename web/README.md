# UI设计规范前端

当前版本：V1.1.0

该仓库是纯前端 UI 规范底座，根目录即前端工程。

项目开发规范：rules/README.md

## 启动

首次启动先复制环境变量：

```powershell
Copy-Item webapp\.env.example webapp\.env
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
packages/                  UI 底座共享包
internal/                  构建配置
rules/                     项目开发规范
skill/                     组件技能
webapp/src/components/wlhu WLHU 组件库
webapp/src/layouts         应用壳
webapp/src/router          路由
webapp/src/store           登录状态
webapp/src/views/spec      UI 规范页面
webapp/public              静态资源
node_modules               唯一依赖目录
```

## 规范

AI 入口是 [`AGENTS.md`](AGENTS.md)。

- 项目开发规范：`rules/README.md`
- 组件技能：`skill/`

## 开发命令

```powershell
pnpm check:ui-rules   # UI 规范检查
pnpm build            # 生产构建
pnpm typecheck        # 类型检查
```
