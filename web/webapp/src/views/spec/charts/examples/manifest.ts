// 自动生成：ECharts 官方示例清单。勿手改。
export interface ExampleMeta {
  cats: string[];
  difficulty: number;
  gl: boolean;
  id: string;
  title: string;
  titleCN: string;
}

export interface CategoryMeta {
  count: number;
  key: string;
  label: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    "key": "animation",
    "label": "动画",
    "count": 3
  },
  {
    "key": "animtion",
    "label": "动画",
    "count": 1
  },
  {
    "key": "bar",
    "label": "柱状图",
    "count": 46
  },
  {
    "key": "bar3D",
    "label": "3D 柱状图",
    "count": 11
  },
  {
    "key": "boxplot",
    "label": "盒须图",
    "count": 4
  },
  {
    "key": "calendar",
    "label": "日历坐标系",
    "count": 9
  },
  {
    "key": "candlestick",
    "label": "K 线图",
    "count": 10
  },
  {
    "key": "chord",
    "label": "chord",
    "count": 4
  },
  {
    "key": "custom",
    "label": "自定义系列",
    "count": 20
  },
  {
    "key": "dataZoom",
    "label": "数据区域缩放",
    "count": 5
  },
  {
    "key": "dataset",
    "label": "数据集",
    "count": 9
  },
  {
    "key": "flowGL",
    "label": "GL 流场",
    "count": 2
  },
  {
    "key": "funnel",
    "label": "漏斗图",
    "count": 4
  },
  {
    "key": "gauge",
    "label": "仪表盘",
    "count": 12
  },
  {
    "key": "geo",
    "label": "地理坐标系",
    "count": 1
  },
  {
    "key": "geo3D",
    "label": "3D 地理坐标系",
    "count": 2
  },
  {
    "key": "globe",
    "label": "3D 地球",
    "count": 10
  },
  {
    "key": "graph",
    "label": "关系图",
    "count": 13
  },
  {
    "key": "graphic",
    "label": "图形元素",
    "count": 5
  },
  {
    "key": "heatmap",
    "label": "热力图",
    "count": 5
  },
  {
    "key": "line",
    "label": "折线图",
    "count": 40
  },
  {
    "key": "line3D",
    "label": "3D 折线",
    "count": 1
  },
  {
    "key": "lines",
    "label": "路径图",
    "count": 2
  },
  {
    "key": "lines3D",
    "label": "3D 路径",
    "count": 4
  },
  {
    "key": "linesGL",
    "label": "GL 路径",
    "count": 1
  },
  {
    "key": "map",
    "label": "地图",
    "count": 18
  },
  {
    "key": "map3D",
    "label": "3D 地图",
    "count": 4
  },
  {
    "key": "matrix",
    "label": "矩阵坐标系",
    "count": 13
  },
  {
    "key": "parallel",
    "label": "平行坐标系",
    "count": 4
  },
  {
    "key": "pictorialBar",
    "label": "象形柱图",
    "count": 8
  },
  {
    "key": "pie",
    "label": "饼图",
    "count": 19
  },
  {
    "key": "radar",
    "label": "雷达图",
    "count": 5
  },
  {
    "key": "rich",
    "label": "富文本",
    "count": 3
  },
  {
    "key": "sankey",
    "label": "桑基图",
    "count": 7
  },
  {
    "key": "scatter",
    "label": "散点图",
    "count": 32
  },
  {
    "key": "scatter3D",
    "label": "3D 散点",
    "count": 3
  },
  {
    "key": "scatterGL",
    "label": "GL 散点",
    "count": 1
  },
  {
    "key": "sunburst",
    "label": "旭日图",
    "count": 7
  },
  {
    "key": "surface",
    "label": "3D 曲面",
    "count": 11
  },
  {
    "key": "themeRiver",
    "label": "主题河流图",
    "count": 2
  },
  {
    "key": "transform",
    "label": "transform",
    "count": 2
  },
  {
    "key": "tree",
    "label": "树图",
    "count": 7
  },
  {
    "key": "treemap",
    "label": "矩形树图",
    "count": 7
  },
  {
    "key": "visualMap",
    "label": "视觉映射",
    "count": 1
  }
];

export const EXAMPLES: ExampleMeta[] = [
  {
    "id": "bar-histogram",
    "title": "Histogram with Custom Series",
    "titleCN": "直方图（自定义系列）",
    "cats": [
      "custom"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "bar-simple",
    "title": "Basic Bar",
    "titleCN": "基础柱状图",
    "cats": [
      "bar"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "bar-tick-align",
    "title": "Axis Align with Tick",
    "titleCN": "坐标轴刻度与标签对齐",
    "cats": [
      "bar"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "calendar-simple",
    "title": "Simple Calendar",
    "titleCN": "基础日历图",
    "cats": [
      "calendar"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "candlestick-simple",
    "title": "Basic Candlestick",
    "titleCN": "基础 K 线图",
    "cats": [
      "candlestick"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "chord-simple",
    "title": "Basic Chord",
    "titleCN": "基础和弦图",
    "cats": [
      "chord"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "data-transform-sort-bar",
    "title": "Sort Data in Bar Chart",
    "titleCN": "柱状图排序",
    "cats": [
      "dataset",
      "bar",
      "transform"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "heatmap-cartesian",
    "title": "Heatmap on Cartesian",
    "titleCN": "笛卡尔坐标系上的热力图",
    "cats": [
      "heatmap"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "line-simple",
    "title": "Basic Line Chart",
    "titleCN": "基础折线图",
    "cats": [
      "line"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "line-smooth",
    "title": "Smoothed Line Chart",
    "titleCN": "基础平滑折线图",
    "cats": [
      "line"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "pie-simple",
    "title": "Referer of a Website",
    "titleCN": "某站点用户访问来源",
    "cats": [
      "pie"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "radar",
    "title": "Basic Radar Chart",
    "titleCN": "基础雷达图",
    "cats": [
      "radar"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "sankey-simple",
    "title": "Basic Sankey",
    "titleCN": "基础桑基图",
    "cats": [
      "sankey"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "scatter-simple",
    "title": "Basic Scatter Chart",
    "titleCN": "基础散点图",
    "cats": [
      "scatter"
    ],
    "difficulty": 0,
    "gl": false
  },
  {
    "id": "area-basic",
    "title": "Basic area chart",
    "titleCN": "基础面积图",
    "cats": [
      "line"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "bar-background",
    "title": "Bar with Background",
    "titleCN": "带背景色的柱状图",
    "cats": [
      "bar"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "bar-data-color",
    "title": "Set Style of Single Bar.",
    "titleCN": "自定义单个柱子颜色",
    "cats": [
      "bar"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "bar-waterfall",
    "title": "Waterfall Chart",
    "titleCN": "瀑布图（柱状图模拟）",
    "cats": [
      "bar"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "calendar-heatmap",
    "title": "Calendar Heatmap",
    "titleCN": "日历热力图",
    "cats": [
      "calendar",
      "heatmap"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "calendar-vertical",
    "title": "Calendar Heatmap Vertical",
    "titleCN": "纵向日历图",
    "cats": [
      "calendar",
      "heatmap"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "chord-minAngle",
    "title": "Chord minAngle",
    "titleCN": "和弦图 minAngle",
    "cats": [
      "chord"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "custom-ohlc",
    "title": "OHLC Chart",
    "titleCN": "OHLC 图（使用自定义系列）",
    "cats": [
      "candlestick"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "custom-profit",
    "title": "Profit",
    "titleCN": "利润分布直方图",
    "cats": [
      "custom"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "dataset-encode0",
    "title": "Simple Encode",
    "titleCN": "指定数据到坐标轴的映射",
    "cats": [
      "dataset",
      "bar"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "gauge",
    "title": "Gauge Basic chart",
    "titleCN": "基础仪表盘",
    "cats": [
      "gauge"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "gauge-simple",
    "title": "Simple Gauge",
    "titleCN": "带标签数字动画的基础仪表盘",
    "cats": [
      "gauge"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "graph-force2",
    "title": "Force Layout",
    "titleCN": "力引导布局",
    "cats": [
      "graph"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "line-stack",
    "title": "Stacked Line Chart",
    "titleCN": "堆叠折线图",
    "cats": [
      "line"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "matrix-simple",
    "title": "Simple Matrix",
    "titleCN": "简单的矩阵图",
    "cats": [
      "matrix"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "parallel-simple",
    "title": "Basic Parallel",
    "titleCN": "基础平行坐标",
    "cats": [
      "parallel"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "pie-borderRadius",
    "title": "Doughnut Chart with Rounded Corner",
    "titleCN": "圆角环形图",
    "cats": [
      "pie"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "pie-doughnut",
    "title": "Doughnut Chart",
    "titleCN": "环形图",
    "cats": [
      "pie"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "pie-half-donut",
    "title": "Half Doughnut Chart",
    "titleCN": "半环形图",
    "cats": [
      "pie"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "pie-padAngle",
    "title": "Pie with padAngle",
    "titleCN": "饼图扇区间隙",
    "cats": [
      "pie"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "radar-aqi",
    "title": "AQI - Radar Chart",
    "titleCN": "AQI - 雷达图",
    "cats": [
      "radar"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "sankey-vertical",
    "title": "Sankey Orient Vertical",
    "titleCN": "垂直方向的桑基图",
    "cats": [
      "sankey"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "scatter-anscombe-quartet",
    "title": "Anscomb's quartet",
    "titleCN": "安斯库姆四重奏",
    "cats": [
      "scatter"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "scatter-clustering",
    "title": "Clustering Process",
    "titleCN": "数据聚合",
    "cats": [
      "scatter"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "scatter-clustering-process",
    "title": "Clustering Process",
    "titleCN": "聚合过程可视化",
    "cats": [
      "scatter"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "scatter-exponential-regression",
    "title": "Exponential Regression",
    "titleCN": "指数回归（使用统计插件）",
    "cats": [
      "scatter"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "sunburst-simple",
    "title": "Basic Sunburst",
    "titleCN": "基础旭日图",
    "cats": [
      "sunburst"
    ],
    "difficulty": 1,
    "gl": false
  },
  {
    "id": "area-stack",
    "title": "Stacked Area Chart",
    "titleCN": "堆叠面积图",
    "cats": [
      "line"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "area-stack-gradient",
    "title": "Gradient Stacked Area Chart",
    "titleCN": "渐变堆叠面积图",
    "cats": [
      "line"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "bar-negative2",
    "title": "Bar Chart with Negative Value",
    "titleCN": "交错正负轴标签",
    "cats": [
      "bar"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "bar-polar-label-radial",
    "title": "Radial Polar Bar Label Position",
    "titleCN": "极坐标柱状图标签",
    "cats": [
      "bar"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "bar-polar-label-tangential",
    "title": "Tangential Polar Bar Label Position",
    "titleCN": "极坐标柱状图标签",
    "cats": [
      "bar"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "bar-y-category",
    "title": "World Population",
    "titleCN": "世界人口总量 - 条形图",
    "cats": [
      "bar"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "bump-chart",
    "title": "Bump Chart (Ranking)",
    "titleCN": "凹凸图",
    "cats": [
      "line"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "calendar-horizontal",
    "title": "Calendar Heatmap Horizontal",
    "titleCN": "横向日历图",
    "cats": [
      "calendar"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "candlestick-sh",
    "title": "ShangHai Index",
    "titleCN": "上证指数",
    "cats": [
      "candlestick"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "custom-error-scatter",
    "title": "Error Scatter on Catesian",
    "titleCN": "使用自定系列给散点图添加误差范围",
    "cats": [
      "custom",
      "dataZoom"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "gauge-speed",
    "title": "Speed Gauge",
    "titleCN": "速度仪表盘",
    "cats": [
      "gauge"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "graph-grid",
    "title": "Graph on Cartesian",
    "titleCN": "笛卡尔坐标系上的 Graph",
    "cats": [
      "graph"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "graph-simple",
    "title": "Simple Graph",
    "titleCN": "Graph 简单示例",
    "cats": [
      "graph"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "heatmap-large",
    "title": "Heatmap - 20K data",
    "titleCN": "热力图 - 2w 数据",
    "cats": [
      "heatmap"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "heatmap-large-piecewise",
    "title": "Heatmap - Discrete Mapping of Color",
    "titleCN": "热力图 - 颜色的离散映射",
    "cats": [
      "heatmap"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "line-marker",
    "title": "Temperature Change in the Coming Week",
    "titleCN": "未来一周气温变化",
    "cats": [
      "line"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "matrix-correlation-heatmap",
    "title": "Correlation Matrix (Heatmap)",
    "titleCN": "相关矩阵（热力图）",
    "cats": [
      "matrix"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "matrix-correlation-scatter",
    "title": "Correlation Matrix (Scatter)",
    "titleCN": "相关矩阵（散点图）",
    "cats": [
      "matrix"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "matrix-covariance",
    "title": "Covariance Matrix",
    "titleCN": "协方差矩阵",
    "cats": [
      "matrix"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "matrix-graph",
    "title": "Graph Chart in Matrix",
    "titleCN": "矩阵布局下的关系图",
    "cats": [
      "matrix"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "matrix-pie",
    "title": "Pie Charts in Matrix",
    "titleCN": "矩阵布局下的饼图",
    "cats": [
      "matrix"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "parallel-aqi",
    "title": "Parallel Aqi",
    "titleCN": "AQI 分布（平行坐标）",
    "cats": [
      "parallel"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "pie-custom",
    "title": "Customized Pie",
    "titleCN": "饼图自定义样式",
    "cats": [
      "pie"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "pie-pattern",
    "title": "Texture on Pie Chart",
    "titleCN": "饼图纹理",
    "cats": [
      "pie"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "pie-roseType",
    "title": "Nightingale Chart",
    "titleCN": "南丁格尔玫瑰图",
    "cats": [
      "pie"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "pie-roseType-simple",
    "title": "Nightingale Chart",
    "titleCN": "基础南丁格尔玫瑰图",
    "cats": [
      "pie"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "polar-endAngle",
    "title": "Polar endAngle",
    "titleCN": "极坐标系 endAngle",
    "cats": [
      "bar"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "radar-custom",
    "title": "Customized Radar Chart",
    "titleCN": "自定义雷达图",
    "cats": [
      "radar"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "sankey-itemstyle",
    "title": "Specify ItemStyle for Each Node in Sankey",
    "titleCN": "桑基图节点自定义样式",
    "cats": [
      "sankey"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "sankey-levels",
    "title": "Sankey with Levels Setting",
    "titleCN": "桑基图层级自定义样式",
    "cats": [
      "sankey"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "scatter-effect",
    "title": "Effect Scatter Chart",
    "titleCN": "涟漪特效散点图",
    "cats": [
      "scatter"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "scatter-linear-regression",
    "title": "Linear Regression",
    "titleCN": "线性回归（使用统计插件）",
    "cats": [
      "scatter"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "scatter-polynomial-regression",
    "title": "Polynomial Regression",
    "titleCN": "多项式回归（使用统计插件）",
    "cats": [
      "scatter"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "sunburst-borderRadius",
    "title": "Sunburst with Rounded Corner",
    "titleCN": "圆角旭日图",
    "cats": [
      "sunburst"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "sunburst-label-rotate",
    "title": "Sunburst Label Rotate",
    "titleCN": "旭日图标签旋转",
    "cats": [
      "sunburst"
    ],
    "difficulty": 2,
    "gl": false
  },
  {
    "id": "area-pieces",
    "title": "Area Pieces",
    "titleCN": "折线图区域高亮",
    "cats": [
      "line",
      "visualMap"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "bar-breaks-simple",
    "title": "Bar Chart with Axis Breaks",
    "titleCN": "断轴上的柱状图",
    "cats": [
      "bar"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "bar-gradient",
    "title": "Clickable Column Chart with Gradient",
    "titleCN": "特性示例：渐变色 阴影 点击缩放",
    "cats": [
      "bar"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "bar-label-rotation",
    "title": "Bar Label Rotation",
    "titleCN": "柱状图标签旋转",
    "cats": [
      "bar"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "bar-stack",
    "title": "Stacked Column Chart",
    "titleCN": "堆叠柱状图",
    "cats": [
      "bar"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "bar-stack-borderRadius",
    "title": "Stacked Bar with borderRadius",
    "titleCN": "带圆角的堆积柱状图",
    "cats": [
      "bar"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "bar-stack-normalization",
    "title": "Stacked Bar Normalization",
    "titleCN": "堆叠柱状图的归一化",
    "cats": [
      "bar"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "bar-stack-normalization-and-variation",
    "title": "Stacked Bar Normalization and Variation",
    "titleCN": "堆叠柱状图的归一化和变化",
    "cats": [
      "bar"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "bar-waterfall2",
    "title": "Waterfall Chart",
    "titleCN": "阶梯瀑布图（柱状图模拟）",
    "cats": [
      "bar"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "bar-y-category-stack",
    "title": "Stacked Horizontal Bar",
    "titleCN": "堆叠条形图",
    "cats": [
      "bar"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "candlestick-large",
    "title": "Large Scale Candlestick",
    "titleCN": "大数据量K线图",
    "cats": [
      "candlestick"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "chord-lineStyle-color",
    "title": "Chord lineStyle.color",
    "titleCN": "和弦图边的颜色",
    "cats": [
      "chord"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "custom-bar-trend",
    "title": "Custom Bar Trend",
    "titleCN": "使用自定义系列添加柱状图趋势",
    "cats": [
      "custom"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "custom-cartesian-polygon",
    "title": "Custom Cartesian Polygon",
    "titleCN": "自定义多边形图",
    "cats": [
      "custom"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "custom-error-bar",
    "title": "Error Bar on Catesian",
    "titleCN": "使用自定系列给柱状图添加误差范围",
    "cats": [
      "custom"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "custom-profile",
    "title": "Profile",
    "titleCN": "性能分析图",
    "cats": [
      "custom"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "cycle-plot",
    "title": "Cycle Plot",
    "titleCN": "周期图",
    "cats": [
      "custom"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "data-transform-filter",
    "title": "Data Transform Filter",
    "titleCN": "数据过滤",
    "cats": [
      "line"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "data-transform-multiple-pie",
    "title": "Partition Data to Pies",
    "titleCN": "分割数据到数个饼图",
    "cats": [
      "dataset",
      "pie",
      "transform"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "dataset-default",
    "title": "Default arrangement",
    "titleCN": "默认 encode 设置",
    "cats": [
      "dataset",
      "pie"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "dataset-encode1",
    "title": "Encode and Matrix",
    "titleCN": "指定数据到坐标轴的映射",
    "cats": [
      "dataset"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "gauge-progress",
    "title": "Progress Gauge",
    "titleCN": "进度仪表盘",
    "cats": [
      "gauge"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "gauge-stage",
    "title": "Stage Speed Gauge",
    "titleCN": "阶段速度仪表盘",
    "cats": [
      "gauge"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "geo-graph",
    "title": "Geo Graph",
    "titleCN": "地理坐标系上的关系图",
    "cats": [
      "map",
      "graph"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "graph-force",
    "title": "Force Layout",
    "titleCN": "力引导布局",
    "cats": [
      "graph"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "graph-label-overlap",
    "title": "Hide Overlapped Label",
    "titleCN": "关系图自动隐藏重叠标签",
    "cats": [
      "graph"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "line-gradient",
    "title": "Line Gradient",
    "titleCN": "折线图的渐变",
    "cats": [
      "line"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "line-sections",
    "title": "Distribution of Electricity",
    "titleCN": "一天用电量分布",
    "cats": [
      "line"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "matrix-confusion",
    "title": "Confusion Matrix",
    "titleCN": "混淆矩阵",
    "cats": [
      "matrix"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "matrix-grid-layout",
    "title": "Responsive grid layout based on matrix",
    "titleCN": "矩阵中响应式网格布局",
    "cats": [
      "matrix"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "matrix-stock",
    "title": "Matrix Stock Application",
    "titleCN": "股市矩阵图",
    "cats": [
      "matrix",
      "candlestick"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "pie-alignTo",
    "title": "Pie Label Align",
    "titleCN": "饼图标签对齐",
    "cats": [
      "pie"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "pie-labelLine-adjust",
    "title": "Label Line Adjust",
    "titleCN": "饼图引导线调整",
    "cats": [
      "pie"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "radar2",
    "title": "Proportion of Browsers",
    "titleCN": "浏览器占比变化",
    "cats": [
      "radar"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "sankey-energy",
    "title": "Gradient Edge",
    "titleCN": "桑基图渐变色边",
    "cats": [
      "sankey"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "sankey-nodeAlign-left",
    "title": "Node Align Left in Sankey",
    "titleCN": "桑基图左对齐布局",
    "cats": [
      "sankey"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "sankey-nodeAlign-right",
    "title": "Node Align Right in Sankey",
    "titleCN": "桑基图右对齐布局",
    "cats": [
      "sankey"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "scatter-jitter",
    "title": "Scatter with Jittering",
    "titleCN": "带抖动的散点图",
    "cats": [
      "scatter"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "scatter-punchCard",
    "title": "Punch Card of Github",
    "titleCN": "GitHub 打卡气泡图",
    "cats": [
      "scatter"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "scatter-single-axis",
    "title": "Scatter on Single Axis",
    "titleCN": "单轴散点图",
    "cats": [
      "scatter"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "scatter-weight",
    "title": "Distribution of Height and Weight",
    "titleCN": "男性女性身高体重分布",
    "cats": [
      "scatter"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "sunburst-monochrome",
    "title": "Monochrome Sunburst",
    "titleCN": "单色旭日图",
    "cats": [
      "sunburst"
    ],
    "difficulty": 3,
    "gl": false
  },
  {
    "id": "area-simple",
    "title": "Large scale area chart",
    "titleCN": "大数据量面积图",
    "cats": [
      "line",
      "dataZoom"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "bar-brush",
    "title": "Brush Select on Column Chart",
    "titleCN": "柱状图框选",
    "cats": [
      "bar"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "bar-negative",
    "title": "Bar Chart with Negative Value",
    "titleCN": "正负条形图",
    "cats": [
      "bar"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "bar1",
    "title": "Rainfall and Evaporation",
    "titleCN": "某地区蒸发量和降水量",
    "cats": [
      "bar"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "calendar-graph",
    "title": "Calendar Graph",
    "titleCN": "日历关系图",
    "cats": [
      "calendar",
      "graph"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "calendar-lunar",
    "title": "Calendar Lunar",
    "titleCN": "农历日历图",
    "cats": [
      "calendar"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "candlestick-touch",
    "title": "Axis Pointer Link and Touch",
    "titleCN": "触屏上的坐标轴指示器",
    "cats": [
      "candlestick"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "confidence-band",
    "title": "Confidence Band",
    "titleCN": "置信带",
    "cats": [
      "line"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "custom-gantt-flight",
    "title": "Gantt Chart of Airport Flights",
    "titleCN": "机场航班甘特图",
    "cats": [
      "custom",
      "dataZoom"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "custom-polar-heatmap",
    "title": "Polar Heatmap",
    "titleCN": "极坐标热力图（自定义系列）",
    "cats": [
      "custom"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "data-transform-aggregate",
    "title": "Data Transform Simple Aggregate",
    "titleCN": "简单的数据聚合",
    "cats": [
      "boxplot"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "flame-graph",
    "title": "Flame graph",
    "titleCN": "火焰图",
    "cats": [
      "custom"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "gauge-grade",
    "title": "Grade Gauge",
    "titleCN": "等级仪表盘",
    "cats": [
      "gauge"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "gauge-multi-title",
    "title": "Multi Title Gauge",
    "titleCN": "多标题仪表盘",
    "cats": [
      "gauge"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "gauge-temperature",
    "title": "Temperature Gauge chart",
    "titleCN": "气温仪表盘",
    "cats": [
      "gauge"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "graph",
    "title": "Les Miserables",
    "titleCN": "悲惨世界人物关系图",
    "cats": [
      "graph"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "grid-multiple",
    "title": "Rainfall vs Evaporation",
    "titleCN": "雨量蒸发量关系图",
    "cats": [
      "line"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "intraday-breaks-1",
    "title": "Intraday Chart with Breaks",
    "titleCN": "断轴上的日内走势图",
    "cats": [
      "candlestick",
      "line"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "intraday-breaks-2",
    "title": "Intraday Chart with Breaks (II)",
    "titleCN": "断轴上的日内走势图 (II)",
    "cats": [
      "candlestick",
      "line"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "line-aqi",
    "title": "Beijing AQI",
    "titleCN": "北京 AQI 可视化",
    "cats": [
      "line"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "mix-line-bar",
    "title": "Mixed Line and Bar",
    "titleCN": "折柱混合",
    "cats": [
      "bar"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "mix-zoom-on-value",
    "title": "Mix Zoom On Value",
    "titleCN": "多数值轴轴缩放",
    "cats": [
      "bar"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "multiple-x-axis",
    "title": "Multiple X Axes",
    "titleCN": "多 X 轴",
    "cats": [
      "line"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "multiple-y-axis",
    "title": "Multiple Y Axes",
    "titleCN": "多 Y 轴示例",
    "cats": [
      "bar"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "parallel-nutrients",
    "title": "Parallel Nutrients",
    "titleCN": "营养结构（平行坐标）",
    "cats": [
      "parallel"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "pictorialBar-bar-transition",
    "title": "Transition between pictorialBar and bar",
    "titleCN": "象形主图变形为柱状图",
    "cats": [
      "pictorialBar",
      "animation"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "pie-legend",
    "title": "Pie with Scrollable Legend",
    "titleCN": "可滚动的图例",
    "cats": [
      "pie"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "pie-rich-text",
    "title": "Pie Special Label",
    "titleCN": "富文本标签",
    "cats": [
      "pie",
      "rich"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "scatter-aggregate-bar",
    "title": "Aggregate Scatter to Bar",
    "titleCN": "散点图聚合为柱状图动画",
    "cats": [
      "scatter",
      "animation"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "scatter-label-align-right",
    "title": "Align Label on the Top",
    "titleCN": "散点图标签顶部对齐",
    "cats": [
      "scatter"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "scatter-label-align-top",
    "title": "Align Label on the Top",
    "titleCN": "散点图标签顶部对齐",
    "cats": [
      "scatter"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "scatter-symbol-morph",
    "title": "Symbol Shape Morph",
    "titleCN": "散点图变形动画",
    "cats": [
      "scatter"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "sunburst-visualMap",
    "title": "Sunburst VisualMap",
    "titleCN": "旭日图使用视觉编码",
    "cats": [
      "sunburst"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "treemap-sunburst-transition",
    "title": "Transition between Treemap and Sunburst",
    "titleCN": "矩形树图和旭日图的动画过渡",
    "cats": [
      "treemap"
    ],
    "difficulty": 4,
    "gl": false
  },
  {
    "id": "area-rainfall",
    "title": "Rainfall",
    "titleCN": "雨量流量关系图",
    "cats": [
      "line"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "area-time-axis",
    "title": "Area Chart with Time Axis",
    "titleCN": "时间轴折线图",
    "cats": [
      "line"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "bar-animation-delay",
    "title": "Animation Delay",
    "titleCN": "柱状图动画延迟",
    "cats": [
      "bar"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "bar-drilldown",
    "title": "Bar Chart Drilldown Animation",
    "titleCN": "柱状图下钻动画",
    "cats": [
      "bar"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "bar-large",
    "title": "Large Scale Bar Chart",
    "titleCN": "大数据量柱图",
    "cats": [
      "bar"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "bar-race",
    "title": "Bar Race",
    "titleCN": "动态排序柱状图",
    "cats": [
      "bar"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "dataset-link",
    "title": "Share Dataset",
    "titleCN": "联动和共享数据集",
    "cats": [
      "dataset",
      "line",
      "pie"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "dataset-series-layout-by",
    "title": "Series Layout By Column or Row",
    "titleCN": "系列按行和按列排布",
    "cats": [
      "dataset",
      "bar"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "dataset-simple0",
    "title": "Simple Example of Dataset",
    "titleCN": "最简单的数据集（dataset）",
    "cats": [
      "dataset",
      "bar"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "dataset-simple1",
    "title": "Dataset in Object Array",
    "titleCN": "对象数组的输入格式",
    "cats": [
      "dataset",
      "bar"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "dynamic-data2",
    "title": "Dynamic Data + Time Axis",
    "titleCN": "动态数据 + 时间坐标轴",
    "cats": [
      "line"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "gauge-ring",
    "title": "Ring Gauge",
    "titleCN": "得分环",
    "cats": [
      "gauge"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "geo-choropleth-scatter",
    "title": "Geo Choropleth and Scatter",
    "titleCN": "地理坐标系上的等值区划图和散点图",
    "cats": [
      "map",
      "scatter"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "graph-circular-layout",
    "title": "Les Miserables",
    "titleCN": "悲惨世界人物关系图(环形布局)",
    "cats": [
      "graph"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "graphic-stroke-animation",
    "title": "Stroke Animation",
    "titleCN": "关键帧描边动画",
    "cats": [
      "graphic"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "line-function",
    "title": "Function Plot",
    "titleCN": "函数绘图",
    "cats": [
      "line"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "line-race",
    "title": "Line Race",
    "titleCN": "动态排序折线图",
    "cats": [
      "line"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "map-iceland-pie",
    "title": "Pie Charts on GEO Map",
    "titleCN": "在地图上显示饼图",
    "cats": [
      "map",
      "pie"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "matrix-sparkline",
    "title": "Mini Line Charts (Sparkline) in Matrix",
    "titleCN": "矩阵中的微型折线图",
    "cats": [
      "matrix",
      "line"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "pie-nest",
    "title": "Nested Pies",
    "titleCN": "嵌套环形图",
    "cats": [
      "pie",
      "rich"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "scatter-large",
    "title": "Large Scatter",
    "titleCN": "大规模散点图",
    "cats": [
      "scatter"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "scatter-nebula",
    "title": "Scatter Nebula",
    "titleCN": "大规模星云散点图",
    "cats": [
      "scatter"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "scatter-stream-visual",
    "title": "Visual interaction with stream",
    "titleCN": "流式渲染和视觉映射操作",
    "cats": [
      "scatter"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "sunburst-drink",
    "title": "Drink Flavors",
    "titleCN": "饮品风味分类",
    "cats": [
      "sunburst"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "wind-barb",
    "title": "Wind Barb",
    "titleCN": "风向图",
    "cats": [
      "custom",
      "dataZoom"
    ],
    "difficulty": 5,
    "gl": false
  },
  {
    "id": "bar-multi-drilldown",
    "title": "Bar Chart Multi-level Drilldown Animation",
    "titleCN": "柱状图多层下钻动画",
    "cats": [
      "bar"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "bar-race-country",
    "title": "Bar Race",
    "titleCN": "动态排序柱状图 - 人均收入",
    "cats": [
      "bar"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "bar-rich-text",
    "title": "Weather Statistics",
    "titleCN": "天气统计（富文本）",
    "cats": [
      "bar",
      "rich"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "bubble-gradient",
    "title": "Bubble Chart",
    "titleCN": "气泡图",
    "cats": [
      "scatter"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "calendar-pie",
    "title": "Calendar Pie",
    "titleCN": "日历饼图",
    "cats": [
      "calendar",
      "pie"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "custom-hexbin",
    "title": "Hexagonal Binning",
    "titleCN": "六边形分箱图（自定义系列）",
    "cats": [
      "custom",
      "map"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "dynamic-data",
    "title": "Dynamic Data",
    "titleCN": "动态数据",
    "cats": [
      "bar"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "gauge-barometer",
    "title": "Gauge Barometer chart",
    "titleCN": "气压表",
    "cats": [
      "gauge"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "graph-force-dynamic",
    "title": "Graph Dynamic",
    "titleCN": "动态增加图节点",
    "cats": [
      "graph"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "graphic-loading",
    "title": "Customized Loading Animation",
    "titleCN": "加载动画",
    "cats": [
      "graphic"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "line-markline",
    "title": "Line with Marklines",
    "titleCN": "折线图的标记线",
    "cats": [
      "line"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "line-style",
    "title": "Line Style and Item Style",
    "titleCN": "自定义折线图样式",
    "cats": [
      "line"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "matrix-mini-bar-geo",
    "title": "Mini Bars and Geo in Matrix",
    "titleCN": "矩阵坐标系下的微型条形图和地图",
    "cats": [
      "matrix",
      "bar",
      "geo"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "mix-timeline-finance",
    "title": "Finance Indices 2002",
    "titleCN": "2002全国宏观经济指标",
    "cats": [
      "bar"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "sunburst-book",
    "title": "Book Records",
    "titleCN": "书籍分布",
    "cats": [
      "sunburst"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "watermark",
    "title": "Watermark - ECharts Download",
    "titleCN": "水印 - ECharts 下载统计",
    "cats": [
      "bar"
    ],
    "difficulty": 6,
    "gl": false
  },
  {
    "id": "bar-polar-real-estate",
    "title": "Bar Chart on Polar",
    "titleCN": "极坐标系下的柱状图",
    "cats": [
      "bar"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "bar-polar-stack",
    "title": "Stacked Bar Chart on Polar",
    "titleCN": "极坐标系下的堆叠柱状图",
    "cats": [
      "bar"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "bar-polar-stack-radial",
    "title": "Stacked Bar Chart on Polar(Radial)",
    "titleCN": "极坐标系下的堆叠柱状图",
    "cats": [
      "bar"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "custom-calendar-icon",
    "title": "Custom Calendar Icon",
    "titleCN": "日历图自定义图标",
    "cats": [
      "custom",
      "calendar"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "custom-wind",
    "title": "Use custom series to draw wind vectors",
    "titleCN": "使用自定义系列绘制风场",
    "cats": [
      "custom"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "gauge-clock",
    "title": "Clock",
    "titleCN": "时钟仪表盘",
    "cats": [
      "gauge"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "graph-life-expectancy",
    "title": "Graph Life Expectancy",
    "titleCN": "预期寿命",
    "cats": [
      "graph"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "line-in-cartesian-coordinate-system",
    "title": "Line Chart in Cartesian Coordinate System",
    "titleCN": "双数值轴折线图",
    "cats": [
      "line"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "line-log",
    "title": "Log Axis",
    "titleCN": "对数轴示例",
    "cats": [
      "line"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "line-step",
    "title": "Step Line",
    "titleCN": "阶梯折线图",
    "cats": [
      "line"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "polar-roundCap",
    "title": "Rounded Bar on Polar",
    "titleCN": "圆角环形图",
    "cats": [
      "bar"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "scatter-aqi-color",
    "title": "Scatter Aqi Color",
    "titleCN": "AQI 气泡图",
    "cats": [
      "scatter"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "scatter-nutrients",
    "title": "Scatter Nutrients",
    "titleCN": "营养分布散点图",
    "cats": [
      "scatter"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "scatter-nutrients-matrix",
    "title": "Scatter Nutrients Matrix",
    "titleCN": "营养分布散点矩阵",
    "cats": [
      "scatter"
    ],
    "difficulty": 7,
    "gl": false
  },
  {
    "id": "bar-breaks-brush",
    "title": "Bar Chart with Axis Breaks (Brush-enabled)",
    "titleCN": "断轴上的柱状图（可刷选）",
    "cats": [
      "bar"
    ],
    "difficulty": 8,
    "gl": false
  },
  {
    "id": "gauge-car",
    "title": "Gauge Car",
    "titleCN": "汽车仪表盘",
    "cats": [
      "gauge"
    ],
    "difficulty": 8,
    "gl": false
  },
  {
    "id": "graph-webkit-dep",
    "title": "Graph Webkit Dep",
    "titleCN": "WebKit 模块关系依赖图",
    "cats": [
      "graph"
    ],
    "difficulty": 8,
    "gl": false
  },
  {
    "id": "line-easing",
    "title": "Line Easing Visualizing",
    "titleCN": "缓动函数可视化",
    "cats": [
      "line"
    ],
    "difficulty": 8,
    "gl": false
  },
  {
    "id": "line-fisheye-lens",
    "title": "Fisheye Lens on Line Chart",
    "titleCN": "折线图鱼眼放大",
    "cats": [
      "line"
    ],
    "difficulty": 8,
    "gl": false
  },
  {
    "id": "line-y-category",
    "title": "Line Y Category",
    "titleCN": "垂直折线图（Y轴为类目轴）",
    "cats": [
      "line"
    ],
    "difficulty": 8,
    "gl": false
  },
  {
    "id": "scatter-polar-punchCard",
    "title": "Punch Card of Github",
    "titleCN": "GitHub 打卡气泡图（极坐标）",
    "cats": [
      "scatter"
    ],
    "difficulty": 8,
    "gl": false
  },
  {
    "id": "custom-gauge",
    "title": "Custom Gauge",
    "titleCN": "自定义仪表",
    "cats": [
      "custom"
    ],
    "difficulty": 9,
    "gl": false
  },
  {
    "id": "graph-npm",
    "title": "NPM Dependencies",
    "titleCN": "NPM 依赖关系图",
    "cats": [
      "graph"
    ],
    "difficulty": 9,
    "gl": false
  },
  {
    "id": "line-graphic",
    "title": "Custom Graphic Component",
    "titleCN": "自定义图形组件",
    "cats": [
      "line",
      "graphic"
    ],
    "difficulty": 9,
    "gl": false
  },
  {
    "id": "line-pen",
    "title": "Click to Add Points",
    "titleCN": "点击添加折线图拐点",
    "cats": [
      "line"
    ],
    "difficulty": 9,
    "gl": false
  },
  {
    "id": "scatter-life-expectancy-timeline",
    "title": "Life Expectancy and GDP",
    "titleCN": "各国人均寿命与GDP关系演变",
    "cats": [
      "scatter"
    ],
    "difficulty": 9,
    "gl": false
  },
  {
    "id": "scatter-painter-choice",
    "title": "Master Painter Color Choices Throughout History",
    "titleCN": "历代绘画大师的色彩运用",
    "cats": [
      "scatter"
    ],
    "difficulty": 9,
    "gl": false
  },
  {
    "id": "boxplot-light-velocity",
    "title": "Boxplot Light Velocity",
    "titleCN": "基础盒须图",
    "cats": [
      "boxplot"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "boxplot-light-velocity2",
    "title": "Boxplot Light Velocity2",
    "titleCN": "垂直方向盒须图",
    "cats": [
      "boxplot"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "boxplot-multi",
    "title": "Multiple Categories",
    "titleCN": "多系列盒须图",
    "cats": [
      "boxplot"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "candlestick-brush",
    "title": "Candlestick Brush",
    "titleCN": "K 线图刷选",
    "cats": [
      "candlestick"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "candlestick-sh-2015",
    "title": "ShangHai Index, 2015",
    "titleCN": "2015 年上证指数",
    "cats": [
      "candlestick"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "chord-style",
    "title": "Chord Style",
    "titleCN": "和弦图样式",
    "cats": [
      "chord"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "effectScatter-bmap",
    "title": "Air Quality - Baidu Map",
    "titleCN": "全国主要城市空气质量 - 百度地图",
    "cats": [
      "scatter",
      "map"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "funnel",
    "title": "Funnel Chart",
    "titleCN": "漏斗图",
    "cats": [
      "funnel"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "funnel-align",
    "title": "Funnel Compare",
    "titleCN": "漏斗图(对比)",
    "cats": [
      "funnel"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "funnel-customize",
    "title": "Customized Funnel",
    "titleCN": "漏斗图",
    "cats": [
      "funnel"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "funnel-mutiple",
    "title": "Multiple Funnels",
    "titleCN": "多漏斗图",
    "cats": [
      "funnel"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "geo-beef-cuts",
    "title": "GEO Beef Cuts",
    "titleCN": "庖丁解牛",
    "cats": [
      "map"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "geo-organ",
    "title": "Organ Data with SVG",
    "titleCN": "内脏数据（SVG）",
    "cats": [
      "map"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "geo-seatmap-flight",
    "title": "Flight Seatmap with SVG",
    "titleCN": "航班选座（SVG）",
    "cats": [
      "map"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "geo-svg-custom-effect",
    "title": "GEO SVG with Customized Effect",
    "titleCN": "自定义特效",
    "cats": [
      "custom"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "geo-svg-lines",
    "title": "GEO SVG Lines",
    "titleCN": "GEO 路径图（SVG）",
    "cats": [
      "map"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "geo-svg-map",
    "title": "GEO SVG Map",
    "titleCN": "地图（SVG）",
    "cats": [
      "map"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "geo-svg-scatter-simple",
    "title": "GEO SVG Scatter",
    "titleCN": "散点图（SVG）",
    "cats": [
      "map"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "geo-svg-traffic",
    "title": "GEO SVG Traffic",
    "titleCN": "交通（SVG）",
    "cats": [
      "map"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "graphic-wave-animation",
    "title": "Wave Animation",
    "titleCN": "波浪动画",
    "cats": [
      "graphic"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "line-polar",
    "title": "Two Value-Axes in Polar",
    "titleCN": "极坐标双数值轴",
    "cats": [
      "line"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "line-polar2",
    "title": "Two Value-Axes in Polar",
    "titleCN": "极坐标双数值轴",
    "cats": [
      "line"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "line-tooltip-touch",
    "title": "Tooltip and DataZoom on Mobile",
    "titleCN": "移动端上的 dataZoom 和 tooltip",
    "cats": [
      "line",
      "dataZoom"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "lines-airline",
    "title": "65k+ Airline",
    "titleCN": "65k+ 飞机航线",
    "cats": [
      "map",
      "lines"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "lines-ny",
    "title": "Use lines to draw 1 million New York streets",
    "titleCN": "使用线图绘制近100万纽约街道数据",
    "cats": [
      "map",
      "lines"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "map-bar-morph",
    "title": "Morphing between Map and Bar",
    "titleCN": "地图柱状图变形动画",
    "cats": [
      "map",
      "animation"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "map-HK",
    "title": "Population Density of HongKong (2011)",
    "titleCN": "香港18区人口密度 （2011）",
    "cats": [
      "map"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "map-usa",
    "title": "USA Population Estimates (2012)",
    "titleCN": "2012 年美国人口统计",
    "cats": [
      "map"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "map-usa-projection",
    "title": "USA Choropleth Map with Projection",
    "titleCN": "自定义地图投影",
    "cats": [
      "map"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "matrix-periodic-table",
    "title": "Periodic Table",
    "titleCN": "元素周期表",
    "cats": [
      "matrix"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "pictorialBar-body-fill",
    "title": "Water Content",
    "titleCN": "人体含水量",
    "cats": [
      "pictorialBar"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "pictorialBar-dotted",
    "title": "Dotted bar",
    "titleCN": "虚线柱状图效果",
    "cats": [
      "pictorialBar"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "pictorialBar-forest",
    "title": "Expansion of forest",
    "titleCN": "森林的增长",
    "cats": [
      "pictorialBar"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "pictorialBar-hill",
    "title": "Wish List and Mountain Height",
    "titleCN": "圣诞愿望清单和山峰高度",
    "cats": [
      "pictorialBar"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "pictorialBar-spirit",
    "title": "Spirits",
    "titleCN": "精灵",
    "cats": [
      "pictorialBar"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "pictorialBar-vehicle",
    "title": "Vehicles",
    "titleCN": "交通工具",
    "cats": [
      "pictorialBar"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "pictorialBar-velocity",
    "title": "Velocity of Christmas Reindeers",
    "titleCN": "驯鹿的速度",
    "cats": [
      "pictorialBar"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "pie-parliament-transition",
    "title": "Transition of Parliament and Pie Chart",
    "titleCN": "自定义议会图与饼图过渡动画",
    "cats": [
      "custom",
      "animtion"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "radar-multiple",
    "title": "Multiple Radar",
    "titleCN": "多雷达图",
    "cats": [
      "radar"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "scatter-matrix",
    "title": "Scatter Matrix",
    "titleCN": "散点矩阵和平行坐标",
    "cats": [
      "parallel",
      "scatter"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "scatter-world-population",
    "title": "World Population (2011)",
    "titleCN": "World Population (2011)",
    "cats": [
      "scatter"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "themeRiver-basic",
    "title": "ThemeRiver",
    "titleCN": "主题河流图",
    "cats": [
      "themeRiver"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "themeRiver-lastfm",
    "title": "ThemeRiver Lastfm",
    "titleCN": "Lastfm 主题河流图",
    "cats": [
      "themeRiver"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "tree-basic",
    "title": "From Left to Right Tree",
    "titleCN": "从左到右树状图",
    "cats": [
      "tree"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "tree-legend",
    "title": "Multiple Trees",
    "titleCN": "多棵树",
    "cats": [
      "tree"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "tree-orient-bottom-top",
    "title": "From Bottom to Top Tree",
    "titleCN": "从下到上树状图",
    "cats": [
      "tree"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "tree-orient-right-left",
    "title": "From Right to Left Tree",
    "titleCN": "从右到左树状图",
    "cats": [
      "tree"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "tree-polyline",
    "title": "Tree with Polyline Edge",
    "titleCN": "折线树图",
    "cats": [
      "tree"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "tree-radial",
    "title": "Radial Tree",
    "titleCN": "径向树状图",
    "cats": [
      "tree"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "tree-vertical",
    "title": "From Top to Bottom Tree",
    "titleCN": "从上到下树状图",
    "cats": [
      "tree"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "treemap-disk",
    "title": "Disk Usage",
    "titleCN": "磁盘占用",
    "cats": [
      "treemap"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "treemap-drill-down",
    "title": "ECharts Option Query",
    "titleCN": "ECharts 配置项查询分布",
    "cats": [
      "treemap"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "treemap-obama",
    "title": "How $3.7 Trillion is Spent",
    "titleCN": "3.7 万亿美元支出构成",
    "cats": [
      "treemap"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "treemap-show-parent",
    "title": "Show Parent Labels",
    "titleCN": "显示父层级标签",
    "cats": [
      "treemap"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "treemap-simple",
    "title": "Basic Treemap",
    "titleCN": "基础矩形树图",
    "cats": [
      "treemap"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "treemap-visual",
    "title": "Gradient Mapping",
    "titleCN": "映射为渐变色",
    "cats": [
      "treemap"
    ],
    "difficulty": 10,
    "gl": false
  },
  {
    "id": "calendar-charts",
    "title": "Calendar Charts",
    "titleCN": "日历图",
    "cats": [
      "calendar",
      "scatter"
    ],
    "difficulty": 11,
    "gl": false
  },
  {
    "id": "circle-packing-with-d3",
    "title": "Circle Packing with d3",
    "titleCN": "基于 d3 的圆形包络图",
    "cats": [
      "custom"
    ],
    "difficulty": 11,
    "gl": false
  },
  {
    "id": "custom-spiral-race",
    "title": "Custom Spiral Race",
    "titleCN": "自定义螺旋线竞速",
    "cats": [
      "custom"
    ],
    "difficulty": 11,
    "gl": false
  },
  {
    "id": "matrix-mbti",
    "title": "MBTI Partner Compatibility",
    "titleCN": "MBTI 伴侣相容性",
    "cats": [
      "matrix"
    ],
    "difficulty": 11,
    "gl": false
  },
  {
    "id": "line-draggable",
    "title": "Draggable Points",
    "titleCN": "可拖拽点",
    "cats": [
      "line",
      "graphic"
    ],
    "difficulty": 12,
    "gl": false
  },
  {
    "id": "scatter-logarithmic-regression",
    "title": "Logarithmic Regression",
    "titleCN": "对数回归（使用统计插件）",
    "cats": [
      "scatter"
    ],
    "difficulty": 16,
    "gl": false
  },
  {
    "id": "globe-echarts-gl-hello-world",
    "title": "ECharts-GL Hello World",
    "titleCN": "ECharts GL 入门",
    "cats": [
      "globe"
    ],
    "difficulty": 0,
    "gl": true
  },
  {
    "id": "globe-atmosphere",
    "title": "Globe with Atmosphere",
    "titleCN": "大气层显示",
    "cats": [
      "globe"
    ],
    "difficulty": 1,
    "gl": true
  },
  {
    "id": "globe-layers",
    "title": "Globe Layers",
    "titleCN": "地球图层",
    "cats": [
      "globe"
    ],
    "difficulty": 1,
    "gl": true
  },
  {
    "id": "animating-contour-on-globe",
    "title": "Animating Contour on Globe",
    "titleCN": "地球等值线动画",
    "cats": [
      "globe"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "bar3d-dataset",
    "title": "3D Bar with Dataset",
    "titleCN": "使用 dataset 为三维柱状图设置数据",
    "cats": [
      "bar3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "bar3d-global-population",
    "title": "Bar3D - Global Population",
    "titleCN": "Bar3D - 全球人口分布",
    "cats": [
      "bar3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "bar3d-myth",
    "title": "Bar3D - Myth",
    "titleCN": "Bar3D - 星云",
    "cats": [
      "bar3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "bar3d-noise-modified-from-marpi-demo",
    "title": "Noise modified from marpi's demo",
    "titleCN": "基于 marpi 示例修改的噪声效果",
    "cats": [
      "bar3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "bar3d-punch-card",
    "title": "Bar3D - Punch Card",
    "titleCN": "Bar3D - 打卡统计柱状图",
    "cats": [
      "bar3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "bar3d-voxelize-image",
    "title": "Voxelize image",
    "titleCN": "图像体素化",
    "cats": [
      "bar3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "geo3d",
    "title": "Geo3D",
    "titleCN": "Geo3D",
    "cats": [
      "geo3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "geo3d-with-different-height",
    "title": "Geo3D with Different Height",
    "titleCN": "Geo3D with Different Height",
    "cats": [
      "geo3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "global-population-bar3d-on-globe",
    "title": "Global Population - Bar3D on Globe",
    "titleCN": "全球人口分布 - 地球上的 Bar3D",
    "cats": [
      "bar3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "global-wind-visualization",
    "title": "Global wind visualization",
    "titleCN": "Global wind visualization",
    "cats": [
      "flowGL"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "global-wind-visualization-2",
    "title": "Global Wind Visualization 2",
    "titleCN": "Global Wind Visualization 2",
    "cats": [
      "flowGL"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "globe-contour-paint",
    "title": "Contour Paint",
    "titleCN": "等值线渲染",
    "cats": [
      "globe"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "globe-country-carousel",
    "title": "Country Carousel",
    "titleCN": "Country Carousel",
    "cats": [
      "globe"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "globe-displacement",
    "title": "Globe Displacement",
    "titleCN": "地形位移",
    "cats": [
      "globe"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "globe-moon",
    "title": "Moon",
    "titleCN": "月球",
    "cats": [
      "globe"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "globe-with-echarts-surface",
    "title": "Globe with ECharts Surface",
    "titleCN": "Globe with ECharts Surface",
    "cats": [
      "globe"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "image-surface-sushuang",
    "title": "Image Surface Sushuang",
    "titleCN": "Image Surface Sushuang",
    "cats": [
      "surface"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "image-to-bar3d",
    "title": "Image to Bar3D",
    "titleCN": "图像转三维柱状图",
    "cats": [
      "bar3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "iron-globe",
    "title": "Iron globe",
    "titleCN": "铁质感地球",
    "cats": [
      "globe"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "line3d-orthographic",
    "title": "Line3D - Orthographic Projection",
    "titleCN": "三维折线图 - 正交投影",
    "cats": [
      "line3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "lines3d-airline-on-globe",
    "title": "Airline on Globe",
    "titleCN": "Airline on Globe",
    "cats": [
      "lines3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "lines3d-flights",
    "title": "Flights",
    "titleCN": "Flights",
    "cats": [
      "lines3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "lines3d-flights-gl",
    "title": "Flights GL",
    "titleCN": "Flights GL",
    "cats": [
      "lines3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "lines3d-flights-on-geo3d",
    "title": "Flights on Geo3D",
    "titleCN": "Flights on Geo3D",
    "cats": [
      "lines3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "linesGL-ny",
    "title": "Use linesGL to draw 1 million New York streets",
    "titleCN": "LinesGL - 实时交互的纽约街道可视化",
    "cats": [
      "linesGL"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "map3d-alcohol-consumption",
    "title": "Map3D - Alcohol Consumption",
    "titleCN": "Map3D - Alcohol Consumption",
    "cats": [
      "map3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "map3d-buildings",
    "title": "Buildings",
    "titleCN": "三维建筑",
    "cats": [
      "map3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "map3d-wood-city",
    "title": "Wood City",
    "titleCN": "木质风格城市",
    "cats": [
      "map3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "map3d-wood-map",
    "title": "木质世界地图",
    "titleCN": "木质世界地图",
    "cats": [
      "map3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "metal-bar3d",
    "title": "Metal Bar3D",
    "titleCN": "三维柱状图 - 金属质感",
    "cats": [
      "bar3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "metal-surface",
    "title": "Metal Surface",
    "titleCN": "Metal Surface",
    "cats": [
      "surface"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "parametric-surface-rose",
    "title": "Parametric Surface Rose",
    "titleCN": "Parametric Surface Rose",
    "cats": [
      "surface"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "scatter3D-dataset",
    "title": "3D Scatter with Dataset",
    "titleCN": "使用 dataset 为三维散点图设置数据",
    "cats": [
      "scatter3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "scatter3d-globe-population",
    "title": "Scatter3D - Global Population",
    "titleCN": "三维散点图 - 全球人口分布",
    "cats": [
      "scatter3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "scatter3d-scatter",
    "title": "3D Scatter with Scatter Matrix",
    "titleCN": "三维散点图和散点矩阵结合使用",
    "cats": [
      "scatter3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "scatterGL-gps",
    "title": "10 million Bulk GPS points",
    "titleCN": "1 千万 GPS 点可视化",
    "cats": [
      "scatterGL"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "simple-surface",
    "title": "Simple Surface",
    "titleCN": "Simple Surface",
    "cats": [
      "surface"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "sphere-parametric-surface",
    "title": "Sphere Parametric Surface",
    "titleCN": "Sphere Parametric Surface",
    "cats": [
      "surface"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "stacked-bar3d",
    "title": "Stacked Bar3D",
    "titleCN": "三维堆叠柱状图",
    "cats": [
      "bar3D"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "surface-breather",
    "title": "Breather",
    "titleCN": "Breather",
    "cats": [
      "surface"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "surface-golden-rose",
    "title": "Golden Rose",
    "titleCN": "Golden Rose",
    "cats": [
      "surface"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "surface-leather",
    "title": "Leather Material",
    "titleCN": "皮革材质",
    "cats": [
      "surface"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "surface-mollusc-shell",
    "title": "Mollusc Shell",
    "titleCN": "Mollusc Shell",
    "cats": [
      "surface"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "surface-theme-roses",
    "title": "Theme Roses",
    "titleCN": "Theme Roses",
    "cats": [
      "surface"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "surface-wave",
    "title": "Surface Wave",
    "titleCN": "Surface Wave",
    "cats": [
      "surface"
    ],
    "difficulty": 10,
    "gl": true
  },
  {
    "id": "transparent-bar3d",
    "title": "Transparent Bar3D",
    "titleCN": "三维柱状图 - 透明效果",
    "cats": [
      "bar3D"
    ],
    "difficulty": 10,
    "gl": true
  }
];

export const LOADERS: Record<string, () => Promise<Record<string, string>>> = {
  "animation": () => import('./cat-0').then((m) => m.codes),
  "animtion": () => import('./cat-1').then((m) => m.codes),
  "bar": () => import('./cat-2').then((m) => m.codes),
  "bar3D": () => import('./cat-3').then((m) => m.codes),
  "boxplot": () => import('./cat-4').then((m) => m.codes),
  "calendar": () => import('./cat-5').then((m) => m.codes),
  "candlestick": () => import('./cat-6').then((m) => m.codes),
  "chord": () => import('./cat-7').then((m) => m.codes),
  "custom": () => import('./cat-8').then((m) => m.codes),
  "dataZoom": () => import('./cat-9').then((m) => m.codes),
  "dataset": () => import('./cat-10').then((m) => m.codes),
  "flowGL": () => import('./cat-11').then((m) => m.codes),
  "funnel": () => import('./cat-12').then((m) => m.codes),
  "gauge": () => import('./cat-13').then((m) => m.codes),
  "geo": () => import('./cat-14').then((m) => m.codes),
  "geo3D": () => import('./cat-15').then((m) => m.codes),
  "globe": () => import('./cat-16').then((m) => m.codes),
  "graph": () => import('./cat-17').then((m) => m.codes),
  "graphic": () => import('./cat-18').then((m) => m.codes),
  "heatmap": () => import('./cat-19').then((m) => m.codes),
  "line": () => import('./cat-20').then((m) => m.codes),
  "line3D": () => import('./cat-21').then((m) => m.codes),
  "lines": () => import('./cat-22').then((m) => m.codes),
  "lines3D": () => import('./cat-23').then((m) => m.codes),
  "linesGL": () => import('./cat-24').then((m) => m.codes),
  "map": () => import('./cat-25').then((m) => m.codes),
  "map3D": () => import('./cat-26').then((m) => m.codes),
  "matrix": () => import('./cat-27').then((m) => m.codes),
  "parallel": () => import('./cat-28').then((m) => m.codes),
  "pictorialBar": () => import('./cat-29').then((m) => m.codes),
  "pie": () => import('./cat-30').then((m) => m.codes),
  "radar": () => import('./cat-31').then((m) => m.codes),
  "rich": () => import('./cat-32').then((m) => m.codes),
  "sankey": () => import('./cat-33').then((m) => m.codes),
  "scatter": () => import('./cat-34').then((m) => m.codes),
  "scatter3D": () => import('./cat-35').then((m) => m.codes),
  "scatterGL": () => import('./cat-36').then((m) => m.codes),
  "sunburst": () => import('./cat-37').then((m) => m.codes),
  "surface": () => import('./cat-38').then((m) => m.codes),
  "themeRiver": () => import('./cat-39').then((m) => m.codes),
  "transform": () => import('./cat-40').then((m) => m.codes),
  "tree": () => import('./cat-41').then((m) => m.codes),
  "treemap": () => import('./cat-42').then((m) => m.codes),
  "visualMap": () => import('./cat-43').then((m) => m.codes),
};
