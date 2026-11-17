# WlhuStatCards

## 用途

统一统计卡片组件，负责简单指标卡和多组统计总览。

## 来源页面

    路由：/wlhu/stats
    组件：webapp/src/components/wlhu/WlhuStatCards.vue
    示例：webapp/src/views/spec/wlhu/StatCardsDemo.vue

## 何时使用

页面需要展示统计数字、分组指标、总数概览时，默认使用本组件。

## 引入

```ts
import { WlhuStatCards, type WlhuStatGroup } from '#/components/wlhu';
```

## Props

| 属性 | 默认 | 说明 |
|---|---|---|
| `groups` | `[]` | 多组统计，一个组件渲染整组 |
| `items` | `[]` | 简单单组统计（兼容用法） |
| `activeKey` | 空 | 简单模式下选中的指标 |
| `columns` | `4` | 简单模式列数 |
| `title` | 空 | 简单模式标题 |

## WlhuStatItem

```ts
{
  key: string;
  label: string;
  value: number | string;
  tone?: string;
}
```

## WlhuStatGroup

```ts
{
  key: string;
  title?: string;
  total?: number | string;
  totalLabel?: string;
  columns?: 2 | 3;
  items: WlhuStatItem[];
}
```

## 推荐用法

```vue
<WlhuStatCards :groups="groups" />
```

- 一个组件实例渲染一组统计总览
- 组与组之间保留卡片间距
- 第一组可以放总数 + 子指标
- 后续组放标题和子指标

## 约束

- 页面统计区优先使用本组件
- 不再手写多张统计卡片
- 指标颜色使用 `text-primary` / `text-success` / `text-warning` / `text-destructive`
- 数字统一使用等宽数字样式
- 亮色 / 暗色主题必须正常
