# UI 规范（死规则）

> **每次新对话 / 新任务开始，AI 必须先完整读取本文件，再开始任何操作。**
> 本文件是唯一 UI 规范，允许后续替换内容，但入口路径固定为 `web/rules/UI-wlhu.md`。
> 不得凭历史记忆、摘要或旧对话内容跳过读取。

> 这是前端唯一规范文件。
>
> 任何 AI / 开发者修改前端之前，必须先读本文件。
>
> 所有页面、组件、图表、图标、布局、菜单和三维场景，必须严格按本文件开发。
>
> 本文件是死规则，不得绕过、不得私自定义第二套 UI 规范。

---

## 0. 适用范围

适用于：

```text
web/webapp/src
```

其中：

```text
webapp/src/business     业务层，可替换
webapp/src/layouts      应用壳，属于 UI 底座
webapp/src/router       路由装载，属于 UI 底座
webapp/src/store        登录与用户状态
webapp/src/views/_core  登录、404、个人中心
webapp/public           静态资源
```

业务代码只能放在：

```text
webapp/src/business
```

不得把业务逻辑写进：

```text
packages/
internal/
webapp/src/layouts/
webapp/src/router/
webapp/src/store/
webapp/src/views/_core/
```

---

## 1. 技术栈死规定

```text
Vue 3
Vite
TypeScript
Element Plus
Tailwind CSS
Vue Router
Pinia
CesiumJS
Three.js
```

禁止：

- 引入 Ant Design Vue、Naive UI、TDesign、Arco 等第二套组件库
- 引入第二套 CSS 方案
- 引入 jQuery、Bootstrap
- 在页面内重新写一套设计 Token

---

## 2. 页面容器规范

所有后台页面统一使用：

```vue
<Page content-class="flex h-full min-h-0 flex-col gap-3">
  ...
</Page>
```

禁止：

- 页面内容区重复放页面级大标题
- 页面内容区重复放页面说明
- 页面自己写 padding / 背景
- 每个页面自建一套页面头

页面名称由面包屑和标签页展示。

---

## 3. 页面结构固定顺序

所有业务页面统一按以下顺序：

```text
1. 查询条件
2. 统计卡片（可选，一行）
3. 表格
4. 分页
```

### 查询条件

- 查询条件放在页面内容最上方。
- 查询条件使用一个卡片容器。
- 重置、查询、刷新、导出、新建等按钮统一放在查询按钮右侧。
- 查询条件卡片禁止放到统计卡片下面。

### 统计卡片

- 只保留典型大类，不要铺很多行。
- 默认一行排列：

```text
grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4
```

- 统计卡片可点击联动筛选时，必须给点击态：

```text
cursor-pointer
border-primary bg-primary/10
```

- 非联动统计卡片不要做成按钮。

### 表格

- 表格容器必须占满页面剩余高度：

```vue
<div class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card">
  <div class="min-h-0 flex-1">
    <ElTable height="100%" ... />
  </div>
  <div class="shrink-0 border-t border-border">分页</div>
</div>
```

- 表格无数据时必须保留高度，显示“暂无数据”。
- 分页固定在表格底部。
- 表格默认使用 `stripe`。
- 操作列固定右侧。
- 状态列使用 `ElTag`，不要自绘圆点标签。

---

## 4. 卡片规范

标准卡片：

```html
<div class="rounded-lg border border-border bg-card p-4">
  ...
</div>
```

卡片标题：

```html
<div class="text-sm font-semibold text-foreground">标题</div>
```

卡片说明：

```html
<div class="mt-1 text-xs text-muted-foreground">说明</div>
```

禁止：

- 每个页面自创渐变卡片
- 发光边框
- 彩色阴影
- 大圆角营销风
- 与底座不一致的玻璃拟态

---

## 5. 颜色与 Token 规范

统一使用语义类：

```text
bg-card
bg-muted
border-border
text-foreground
text-muted-foreground
text-primary
bg-primary/10
```

状态色只使用 Element Plus：

```text
success
warning
danger
info
primary
```

禁止：

- 页面写死十六进制颜色
- 页面私有主色
- 页面私有渐变
- 直接写 `#409eff` 这类色值

图表色板除外，图表色板统一使用：

```text
#409eff
#67c23a
#e6a23c
#f56c6c
#909399
```

---

## 6. 字号、间距、圆角

- 字号只用 Tailwind 标准刻度：`text-[11px]`、`text-xs`、`text-sm`、`text-base`、`text-lg`、`text-xl`
- 卡片圆角统一 `rounded-lg`
- 小控件圆角统一 `rounded-md`
- 间距只用标准间距：`gap-2`、`gap-3`、`gap-4`、`p-3`、`p-4`、`px-4`、`py-3`
- 禁止行内 style 写 padding / margin
- 禁止页面私有间距体系

---

## 7. 组件使用规范

### Button

- 主操作：`type="primary"`
- 次操作：默认按钮
- 表格操作：`link` + `size="small"`
- 删除、停用：`type="danger"`
- 导出、刷新、重置：普通按钮
- 禁止自绘按钮

### Input / Select

- 统一 `size="small"`
- 查询条件宽度控制在：
  ```text
  w-32 / w-36 / w-40 / w-56 / w-64
  ```
- 下拉框统一使用 `ElSelect` + `ElOption`
- 不引入第三方下拉组件

### Table

- 必须使用 `ElTable` + `ElTableColumn`
- 空状态使用 Element Plus 默认空状态
- 启用 `v-loading`
- 操作列固定右侧
- 长文本列使用 `min-width`，不使用固定过宽 width

### Dialog / Drawer

- 新增、编辑使用 `ElDialog`
- 详情使用 `ElDrawer`
- 禁止自己实现弹层
- 表单校验使用 `ElForm` + `ElFormItem`
- 删除确认使用 `ElMessageBox`

### Tag

- 状态使用 `ElTag`
- 标签风格统一 `effect="light"` 或 `effect="plain"`
- 禁止页面私有状态颜色体系

### Pagination

- 表格底部分页统一：

```vue
<ElPagination
  v-model:current-page="page"
  v-model:page-size="pageSize"
  :total="total"
  background
  layout="prev, pager, next"
  small
/>
```

---

## 8. 图表规范

- 图表统一使用 ECharts。
- 仪表盘、趋势图、环形图优先复用：

```text
webapp/src/business/components/MiniChart.vue
```

- 复杂图表使用 `@vben/plugins/echarts` 的 `EchartsUI` + `useEcharts`。
- 禁止在页面中直接 `echarts.init`。
- 图表必须自适应容器宽度。
- 图表高度使用固定类，不允许无限拉伸。
- 图表色板统一使用本文件第 5 节的五种颜色。

---

## 9. 图标规范

### 菜单图标

- 所有一级、二级及后续菜单都必须配置图标。
- 图标名使用 `lucide:*`。
- 路由必须写：

```ts
meta: {
  icon: 'lucide:clipboard-check',
  title: '巡检任务',
}
```

### 页面图标

- 优先使用 `@element-plus/icons-vue`
- 或使用 `@vben/icons` 的 `createIconifyIcon('lucide:*')`
- 禁止直接使用 emoji 当业务图标
- 禁止使用来源不明的 SVG

### Logo / 品牌

- 平台名称统一：

```text
智能巡检平台
```

- 不允许页面自己写其他平台品牌名
- Logo 使用 `webapp/public/logo.svg`
- 默认头像使用 `webapp/public/avatar.svg`

---

## 10. 菜单与路由规范

- 业务菜单注册在：

```text
webapp/src/business/routes.ts
```

- 路由装载入口固定为：

```text
webapp/src/router/routes/modules/business.ts
```

- 每个菜单必须配置：

```text
name
path
meta.title
meta.icon
meta.order
```

- 删除或修改菜单路径必须保留旧路径重定向。
- 菜单分组保持业务分组，不要平铺所有页面。

---

## 11. 布局规范

应用壳：

```text
webapp/src/layouts
```

属于 UI 底座，业务开发不得随意修改。

- 顶部右侧业务入口放到：

```text
webapp/src/business/HeaderActions.vue
```

- 默认首页和业务显示名称放到：

```text
webapp/src/business/config.ts
```

- 业务路由放到：

```text
webapp/src/business/routes.ts
```

- 页面内容使用底座布局，不要自己重新实现顶栏、侧栏、标签页。

---

## 12. 三维与 720 规范

- 三维大屏使用原生 CesiumJS / Three.js。
- 实景三维使用原生 CesiumJS。
- 720° 全景使用原生 Three.js。
- 禁止使用 iframe。
- 三维页面资源放在：

```text
webapp/public/models
webapp/public/panorama
webapp/public/cesium
```

- 三维相关页面放在：

```text
webapp/src/business/views
```

- 三维页面不使用 UI 规范的表格、卡片皮肤，但必须保留统一字体、按钮和图标规范。

---

## 13. 文件与命名规范

- 页面文件使用大驼峰：`InspectionPage.vue`
- 组件文件使用大驼峰：`HeaderActions.vue`
- 工具文件使用小驼峰：`dict.js`
- API 文件按业务命名：`index.js`
- 页面目录按业务模块划分：

```text
business/views
business/views/v2
```

- 禁止在 `webapp/src` 根目录放业务页面。
- 禁止在 `webapp` 根目录放临时文件、截图、脚本。

---

## 14. 业务替换边界

以后别人拿这套 UI 底座开发自己的业务：

只允许替换：

```text
webapp/src/business
webapp/public
```

不得修改：

```text
packages/
internal/
rules/
webapp/src/layouts/
webapp/src/router/
webapp/src/store/
webapp/src/views/_core/
```

业务替换入口：

```text
business/views
business/routes.ts
business/config.ts
business/HeaderActions.vue
business/api
business/components
business/data
business/stores
business/twin
business/utils
```

---

## 15. 开发验收

任何前端改动完成后必须执行：

```powershell
cd web
pnpm check:ui-rules
pnpm build
```

验收标准：

- `pnpm check:ui-rules` 通过
- `pnpm build` 通过
- 页面在 `http://localhost:5777` 可打开
- 浏览器控制台 0 错误
- 查询、统计、表格、分页结构正确
- 表格占满剩余高度，空数据不塌陷
- 所有菜单都有图标
- 三维页面无 iframe

---

## 16. 绝对禁止

- 另起 UI 设计规范
- 页面私有 CSS
- 页面私有色板
- 页面私有字体
- 页面私有按钮皮肤
- 引入第二套 UI 库
- 页面内直接初始化 ECharts
- 使用 iframe 承载 3D / 720
- 在 base 应用壳里写具体业务
- 把业务代码写进 packages
- 把临时文件放进 webapp/src
- 改完不跑 UI 检查和构建

---

## 唯一结论

```text
所有前端开发，以本文件为准。
本文件没有允许的，就按 UI 底座现有实现处理。
```
