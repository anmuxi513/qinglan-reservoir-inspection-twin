# WlhuTableCard

## 用途

统一表格和分页组件，负责表格、剩余高度和分页一体布局。

## 来源页面

    路由：/wlhu/table
    组件：webapp/src/components/wlhu/WlhuTableCard.vue
    示例：webapp/src/views/spec/wlhu/TableCardDemo.vue

## 何时使用

页面需要展示列表、表格、分页时，默认使用本组件。

## 引入

```ts
import { WlhuTableCard } from '#/components/wlhu';
```

## Props

| 属性 | 默认 | 说明 |
|---|---|---|
| `data` | 必填 | 表格数据 |
| `total` | 必填 | 总条数 |
| `page` | 必填 | 当前页 |
| `pageSize` | 必填 | 每页条数 |
| `pageSizes` | `[10,20,50]` | 每页条数选项 |
| `showPagination` | `true` | 是否显示分页 |
| `border` | `false` | 是否显示表格竖线 |
| `stripe` | `false` | 是否显示斑马纹 |

## 事件

- `update:page`
- `update:pageSize`
- `page-change`
- `size-change`

## 插槽

- 默认插槽：传入 `ElTableColumn`
- `#empty`：自定义空状态

## 推荐用法

```vue
<WlhuTableCard
  v-model:page="page"
  v-model:page-size="pageSize"
  :data="rows"
  :total="total"
>
  <ElTableColumn label="编号" prop="id" />
  <ElTableColumn label="名称" prop="name" />
</WlhuTableCard>
```

## 约束

- 表格和分页必须在同一个卡片内
- 表格默认撑满页面剩余高度
- 分页固定在卡片底部
- 分页左侧显示总条数和每页条数，右侧显示页码
- 表格默认无竖线、浅色横线、无斑马纹
- 表格区域不再重复标题和导出按钮
- 不得在页面中手写 `ElPagination` 外壳
