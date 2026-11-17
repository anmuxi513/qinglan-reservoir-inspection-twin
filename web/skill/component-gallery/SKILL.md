# 组件规范 Skill

## 用途

选择、使用、新增或修改后台基础组件时，先使用本技能。

## 来源页面

    路由：/components
    文件：webapp/src/views/spec/components/index.vue
    示例：webapp/src/views/spec/components/demos/
    清单：webapp/src/views/spec/components/demos.ts
    目录：webapp/src/views/spec/components/outline.ts

## 组件来源

全站基础组件统一使用 Element Plus：

    element-plus

页面组件统一从 element-plus 引入，不引入第二套组件库。

## 页面结构

- 顶部吸顶工具栏：搜索 + 分类 + 数量。
- 组件示例卡片按瀑布流排列。
- 宽组件 table-v2、transfer 放到页面末尾，占整行。
- 组件示例使用 DemoCard 展示。

## 使用规则

- 先查组件示例，再实现页面。
- 输入、下拉、日期、表格、弹窗、抽屉、标签、分页必须用统一组件。
- 组件使用统一尺寸和 Token。
- 按钮、输入框高度 32px，圆角 8px。
- 标签高度 20px，圆角 4px。
- 表格默认无竖线、无斑马纹。
- 页面禁止重新实现已有基础组件。
- 页面禁止引入第三方 UI 组件库。

## 新增组件示例

1. 在 demos 目录新增示例文件。
2. 在 demos.ts 注册加载器。
3. 在 outline.ts 增加组件条目。
4. 更新组件数量。
5. 在 /components 页面验证搜索、分类、卡片展示。
6. 同步更新本 SKILL.md。

## 禁止

- 页面手写基础输入框、对话框、标签、分页。
- 混用 Ant Design、Naive UI、TDesign、Arco。
- 组件私有颜色和私有尺寸。
- 直接修改组件库源码。
- 示例页面使用页面私有 CSS。

## 验收

- 组件能在 /components 搜索到。
- 示例卡片正常渲染。
- 亮色 / 暗色主题正常。
- 搜索、分类、数量正确。
- 新增示例没有破坏原页面。
- 控制台 0 错误。

## 维护

组件示例变化时同步更新本文件。

新增示例必须同时更新：

    demos.ts
    outline.ts
    对应 demo 文件
    本 SKILL.md
