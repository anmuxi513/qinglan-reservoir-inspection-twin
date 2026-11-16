# AGENTS.md · Web 前端强制入口

## 每次新对话 / 新任务必须执行

在修改任何前端代码前，必须先完整读取：

```text
rules/UI-wlhu.md
```

即：

```text
C:\Users\cc\Desktop\CC\水利智能巡检\web\rules\UI-wlhu.md
```

要求：

1. 必须实际读取文件全文，不能只凭历史记忆、摘要或旧对话内容。
2. `rules/UI-wlhu.md` 是本项目唯一 UI 规范。
3. 该文件以后允许替换内容，但入口路径固定不变；每次都必须读取最新版本。
4. 规范内容与历史实现冲突时，以当前 `rules/UI-wlhu.md` 为准。
5. 文件不存在或读取失败时，停止开发并说明。
6. 完成前必须执行：

```powershell
cd web
pnpm check:ui-rules
pnpm build
```

## 架构边界

```text
web/packages                  UI 底座共享包（不改）
web/internal                  构建配置（不改）
web/webapp/src/layouts        应用壳（不改）
web/webapp/src/router         路由装载（不改）
web/webapp/src/store          登录状态（不改）
web/webapp/src/business       ★ 业务层，替换业务只改这里
web/webapp/public             业务静态资源
web/node_modules              唯一依赖目录
```

应用槽位配置：`web/app.config.json`。
