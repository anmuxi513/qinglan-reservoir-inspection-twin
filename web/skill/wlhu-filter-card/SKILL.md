# WlhuFilterCard

## 用途

统一筛选区组件，负责筛选条件、展开收起、查询重置和操作按钮。

## 来源页面

    路由：/wlhu/filter
    组件：webapp/src/components/wlhu/WlhuFilterCard.vue
    示例：webapp/src/views/spec/wlhu/FilterCardDemo.vue

## 何时使用

页面出现查询、筛选、重置、新增、导出等条件区域时，默认使用本组件。

## 引入

```ts
import { WlhuFilterCard } from '#/components/wlhu';
```

## Props

| 属性 | 默认 | 说明 |
|---|---|---|
| `title` | `筛选条件` | 收起状态显示的文字 |
| `collapsible` | `true` | 是否允许展开 / 收起 |
| `defaultExpanded` | `true` | 默认是否展开 |
| `showActions` | `true` | 是否显示底部操作区 |
| `searchText` | `查询` | 默认查询按钮文字 |
| `resetText` | `重置` | 默认重置按钮文字 |

## 事件

- `search`：点击默认查询
- `reset`：点击默认重置
- `update:expanded`：展开状态变化

## 插槽

- 默认插槽：筛选表单项
- `#actions`：自定义操作按钮
- `#collapsed`：自定义收起状态显示的一行条件

## 推荐用法

```vue
<WlhuFilterCard @reset="reset">
  <ElForm label-width="78px" :model="query">
    <div class="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-x-3 gap-y-3">
      <!-- 筛选条件，控件宽度 220px -->
    </div>
  </ElForm>

  <template #actions>
    <ElButton @click="reset">重置</ElButton>
    <ElButton type="primary">查询</ElButton>
    <ElButton type="primary">新增</ElButton>
    <ElButton>导出</ElButton>
  </template>
</WlhuFilterCard>
```

## 约束

- 筛选区只出现一处，不再单独加顶部筛选条
- 查询控件默认宽度 220px
- 日期控件 160px
- 查询按钮组保持单行，不换行
- 展开 / 收起图标在右上角，默认低调显示
- 收起后保留一行条件 + 按钮
- 不得复制本组件结构自己重写
