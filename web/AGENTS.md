# AGENTS.md

## 读取顺序

每次新对话 / 新任务开始，先完整读取：

    1. rules/README.md
    2. 对应组件技能

技能清单：

| 场景 | 来源页面 | 技能 |
|---|---|---|
| 页面布局 | /layout | skill/page-layout/SKILL.md |
| 组件规范 | /components | skill/component-gallery/SKILL.md |
| 图标规范 | /icons | skill/icon-system/SKILL.md |
| 图表规范 | /charts | skill/chart-system/SKILL.md |
| 筛选区 | /wlhu/filter | skill/wlhu-filter-card/SKILL.md |
| 统计卡片 | /wlhu/stats | skill/wlhu-stat-cards/SKILL.md |
| 表格分页 | /wlhu/table | skill/wlhu-table-card/SKILL.md |

## 硬性要求

- UI 规范统一在 rules/README.md，页面 UI 必须遵循该规范。
- UI 底座与业务代码必须遵守 rules/README.md 的强制边界。
- 业务代码只能放 webapp/src/business 和 webapp/public/business。
- UI 底座不得引用业务，业务不得引用 UI 规范页面。
- 页面使用 Page 根容器，不传 title / description。
- 页面固定结构：筛选 → 统计 → 表格 + 分页。
- 筛选、统计、表格分页默认使用 WLHU 组件。
- 不复制组件内部结构重写。
- 所有页面使用统一 Token、亮色 / 暗色 / 主题色。
- 菜单每级必须有图标。
- 不改 packages、internal 底层。
- 修改后执行：

    pnpm check:ui-rules
    pnpm check:boundary
    pnpm build

## 组件位置

    webapp/src/components/wlhu

## 项目规则

    rules/README.md
