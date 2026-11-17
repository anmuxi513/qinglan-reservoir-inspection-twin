# UI 底座规范入口

## UI 规范

UI 规范统一在本文件维护，不再单独维护 UI 规范 Skill。

来源页面：

    路由：/design
    文件：webapp/src/views/spec/design/index.vue

### 颜色 Token

| Token | Light | Dark | 用途 |
|---|---|---|---|
| background | #FFFFFF | #1C1E23 | 页面背景 |
| background-deep | #F1F3F6 | #14161A | 页面滚动区 |
| foreground | #323639 | #F2F2F2 | 主文字 |
| card | #FFFFFF | #1C1E23 | 卡片 / 表格 |
| muted | #F4F4F5 | #27272A | 弱背景 / 表头 |
| muted-foreground | #71717A | #A1A1AA | 次要文字 |
| border | #E4E4E7 | #36363A | 边框 / 分割线 |
| primary | #006BE6 | #006BE6 | 主操作 / 选中 |
| secondary | #F4F4F5 | #29292E | 次按钮 / 标签 |
| accent | #F4F4F5 | #2E3033 | 悬浮 / 选中背景 |
| destructive | #FF4D4F | #DC4446 | 危险操作 |

状态色：

    成功 #57D188
    警告 #EFBD48
    危险 #FF4D4F
    中性 #909399

图表色板：

    #006BE6
    #57D188
    #EFBD48
    #FF4D4F
    #909399

### 字体

- 根字体 16px
- 区块标题 16px / 500
- 卡片标题 14px / 600
- 正文 14px / 400
- 辅助 12px / 400
- 大数字 24px / 600
- 中数字 20px / 600
- 标签 12px / 400

字体族：

    -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif

### 间距

    4px  8px  12px  16px  24px  32px

- 页面模块间距 12px
- 卡片内边距 12px 或 16px
- 表单项间距 12px
- 按钮间距 8px

### 圆角

    卡片 / 表格    8px
    按钮 / 输入框  8px
    标签 / 小色块  4px
    头像 / 圆形    9999px

### 阴影

    0 1px 2px rgba(0,0,0,0.05)
    0 4px 6px -1px rgba(0,0,0,0.10)
    0 10px 15px -3px rgba(0,0,0,0.10)

普通卡片默认只用边框，不用阴影。弹窗、下拉、悬浮层使用中阴影。

### 动效

- 颜色 150ms ease
- 悬浮 200ms ease，最多上移 1px
- 展开收起 200ms ease
- 弹窗 / 抽屉 200ms ease

### 组件基础样式

- 按钮高度 32px，圆角 8px，字号 14px，左右内边距 15px
- 输入框 / 下拉框高度 32px，圆角 8px，字号 14px
- 表单项 label 宽 78px
- 标签高度 20px，圆角 4px，字号 12px
- 表格操作按钮高度 20px，字号 14px

### 必须遵守

- 页面禁止写死颜色。
- 页面禁止私有 CSS、私有色板、私有字体。
- 页面必须同时适配亮色和暗色。
- 主题色只由 primary 控制。
- 所有页面使用同一套间距、圆角、字号。
- 不允许覆盖全局主题变量。

### 禁止

- 页面私有按钮样式
- 页面私有输入框样式
- 页面私有表格样式
- 页面自定义状态颜色
- 页面自建第二套图标体系
- 使用营销风渐变、发光、玻璃拟态

### 验收

- 亮色 / 暗色切换正常
- 页面背景、卡片、边框、文字层级正确
- 表格、输入框、按钮、分页没有私有样式
- 主题色切换后主操作、选中态、图表主色同步
- 控制台 0 错误

## 强制边界

以下目录、页面和组件属于 **UI 底座**，后续业务代码不得修改：

    webapp/src/views/spec
    webapp/src/components/spec
    webapp/src/components/wlhu
    webapp/src/layouts
    webapp/src/router
    webapp/src/store
    webapp/src/views/_core
    webapp/src/router/routes/modules/spec.ts

UI 底座页面（后续会持续累加）：

    /design
    /layout
    /components
    /icons
    /charts
    /wlhu/filter
    /wlhu/stats
    /wlhu/table

后续业务代码只能放在：

    webapp/src/business
    webapp/public/business

固定业务扩展点：

    webapp/src/business/routes.ts
    webapp/src/router/routes/modules/business.ts

边界规则：

- UI 底座页面、组件、主题、Token、路由壳不允许出现业务字段。
- 业务代码不得修改 UI 底座页面、组件、布局、Token、路由壳。
- UI 底座不得 import 业务代码。
- 唯一例外：`webapp/src/layouts/basic.vue` 可以引用 `#/business/HeaderActions.vue` 作为业务顶栏入口。
- 业务代码不得 import UI 规范页面。
- 业务页面只能引用 UI 底座提供的通用组件和 WLHU 组件。
- 业务路由只能从 webapp/src/business/routes.ts 导出。
- 新增业务页面、业务菜单、业务接口、业务数据只改 business 目录，不改 UI 底座。
- 新增 UI 规范页面只放 views/spec 和 components/spec，不带业务信息。
- UI 底座内容和业务代码必须能单独删除、单独替换、互不影响。
- 业务字段、业务实体、业务接口、业务截图、业务数据不得出现在 UI 底座中。

强制检查：

    pnpm check:boundary

本边界为强制要求，后续所有业务开发必须遵守。

## Skill 索引

UI 规范不再单独作为 Skill，统一在本文件中维护。

其余 UI 开发必须按页面类型访问对应 Skill：

| 场景 | Skill |
|---|---|
| 页面布局 | skill/page-layout/SKILL.md |
| 组件规范 | skill/component-gallery/SKILL.md |
| 图标规范 | skill/icon-system/SKILL.md |
| 图表规范 | skill/chart-system/SKILL.md |
| 筛选卡片 | skill/wlhu-filter-card/SKILL.md |
| 统计卡片 | skill/wlhu-stat-cards/SKILL.md |
| 表格分页 | skill/wlhu-table-card/SKILL.md |

规则：

- 先读本文件中的 UI 规范。
- 再按页面类型读取对应 Skill。
- 同时涉及多个 Skill 时，全部读取。
- 页面 UI 必须遵循本文件和对应 Skill。
- UI 规范以后只在本文件更新，不再新增 UI 规范 Skill。
