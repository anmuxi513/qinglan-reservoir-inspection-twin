# WLHU UI 组件库

后台页面统一复用以下组件，不要在页面里重复实现筛选区、统计卡片、表格与分页的壳。

## WlhuFilterCard

可展开 / 收起的统一筛选区。

```vue
<WlhuFilterCard @search="onSearch" @reset="resetFilter">
  <ElForm ...>筛选条件</ElForm>
</WlhuFilterCard>
```

- 所有筛选条件都放在默认插槽内
- 查询、重置、新增、导出等按钮放在条件后面
- 展开 / 收起使用右上角隐蔽图标，悬停显示
- 收起后保留一行筛选条件 + 操作按钮
- 通过 `#collapsed` 插槽自定义收起时展示的条件
- 支持 `collapsible`、`defaultExpanded`、`title`
- 通过 `#actions` 自定义按钮
- 简化业务页面重复结构

## WlhuStatCards

一个组件实例渲染一组统计总览，模块之间保留间隔。

```vue
<WlhuStatCards :groups="groups" />
```

- `groups` 内配置多个统计模块
- 多个统计模块之间使用卡片间距分隔
- 支持总数主指标 + 子指标
- 支持 2 / 3 列子指标
- 整张总览只使用一个组件
- 简单模式 `items`：渲染为独立的单指标卡片组

```ts
interface WlhuStatGroup {
  key: string;
  title?: string;
  total?: number | string;
  totalLabel?: string;
  columns?: 2 | 3;
  items: WlhuStatItem[];
}
```

## WlhuTableCard

统一表格 + 分页壳，表格占满剩余高度，分页固定在底部。

```vue
<WlhuTableCard v-model:page="page" v-model:page-size="pageSize" :data="rows" :total="total">
  <ElTableColumn label="编号" prop="id" />
</WlhuTableCard>
```

- 表格和分页在同一个卡片内，分页固定在底部
- 表格默认撑满剩余页面高度
- 默认不显示表格标题和导出按钮
- 表格列通过默认插槽传入
- 支持 `empty` 插槽
