# 图表规范 Skill

## 用途

新增图表、修改图表样式、增加图表示例时，使用本技能。

## 来源页面

    路由：/charts
    文件：webapp/src/views/spec/charts/index.vue
    卡片：webapp/src/components/spec/example-card.vue
    渲染：webapp/src/components/spec/example-chart.vue
    清单：webapp/src/views/spec/charts/examples/manifest.ts
    缩略图：webapp/public/echarts-thumbs/

## 图表规则

- 统一使用 ECharts。
- 图表示例来自 ECharts 官方示例清单。
- 卡片优先显示官方缩略图。
- 缩略图缺失时回退实时渲染。
- 点击卡片打开图表和代码弹窗。
- 3D / GL 示例只提供代码，不强依赖运行环境。

## 样式

- 图表色板顺序：

    #006BE6
    #57D188
    #EFBD48
    #FF4D4F
    #909399

- 图表高度 240~320px。
- 坐标轴文字 12px，颜色 muted-foreground。
- 网格线 border 40%。
- 线条宽度 2px。
- 数据点 3px。
- 图表必须跟随亮色 / 暗色主题。
- 禁止图表写死页面私有颜色。

## 实现要求

- 页面禁止直接 echarts.init。
- 使用 @vben/plugins/echarts 的 EchartsUI + useEcharts。
- 图表宽度自适应，高度固定。
- 图表外部卡片使用统一卡片样式。
- 图表内文字、图例、坐标轴不抢主视觉。

## 新增图表示例

1. 在 charts/examples 中加入示例代码。
2. 重新生成 manifest.ts。
3. 准备缩略图，放到 public/echarts-thumbs/。
4. 在 /charts 页面验证分类、搜索、缩略图、弹窗。
5. 同步更新本 SKILL.md。

## 禁止

- 直接 echarts.init。
- 页面私有图表色板。
- 图表高度无限拉伸。
- 图表卡片脱离统一卡片样式。
- 图表文字和坐标轴使用高对比私有色。
- 破坏缩略图回退逻辑。

## 验收

- /charts 页面分类和搜索正常
- 缩略图显示正常
- 点击图表可查看代码和实时渲染
- 亮色 / 暗色主题正常
- 图表颜色符合色板
- 控制台 0 错误

## 维护

图表示例、分类、缩略图变化时同步更新本文件。
