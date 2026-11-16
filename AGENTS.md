# AGENTS.md · 工作区 AI 强制入口

## 每次对话必须执行

在开始任何前端相关操作前，必须先完整读取：

```text
C:\Users\cc\Desktop\CC\水利智能巡检\web\rules\UI-wlhu.md
```

要求：

1. 必须实际读取该文件全文，不能只凭历史对话、摘要或记忆。
2. 该文件是唯一 UI 规范，所有页面、组件、图表、Icon、布局、菜单、三维开发都必须遵守。
3. 该文件内容以后可能被替换，但入口路径固定不变；每次都要读取当前最新内容。
4. 如果文件不存在或读取失败，必须先说明，不能继续写代码。
5. 完成前必须执行 `web` 下的 `pnpm check:ui-rules` 和 `pnpm build`。

## 读取顺序

```text
1. web/AGENTS.md
2. web/rules/UI-wlhu.md（唯一规范，全文）
```

工作区根目录不再维护 `rules/` 和 `skill/`。
