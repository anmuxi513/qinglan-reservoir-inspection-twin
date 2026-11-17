# 图标规范 Skill

## 用途

页面、菜单、按钮需要图标时，使用本技能选择图标并确定尺寸和用法。

## 来源页面

    路由：/icons
    文件：webapp/src/views/spec/icons/index.vue

## 图标来源

- 页面图标：@element-plus/icons-vue
- 菜单图标：lucide:*
- 统一在线性图标体系内选择
- 不引入第二套图标库

## 标准用法

    import { Search } from '@element-plus/icons-vue';
    import { ElIcon } from 'element-plus';

    <ElIcon><Search /></ElIcon>

菜单路由：

    meta: {
      icon: 'lucide:settings',
      title: '系统管理'
    }

## 尺寸

| 位置 | 尺寸 |
|---|---|
| 菜单一级图标 | 16px |
| 菜单二级图标 | 14px |
| 顶栏图标按钮 | 16px |
| 普通按钮 | 14px |
| 表格操作 | 14px |
| 标签内图标 | 12px |
| 图标库展示 | 22px |

## 颜色

- 图标颜色跟随文字颜色。
- 默认使用 foreground 或 muted-foreground。
- 选中态、主操作使用 primary。
- 禁止给图标单独写私有颜色。

## 禁止

- emoji 当业务图标
- 来源不明的 SVG
- 同一页面混用多套图标风格
- 用图片代替可复用图标
- 给图标设置私有尺寸体系

## 验收

- 图标在 /icons 可搜索到
- 点击图标可以复制用法
- 菜单每级都有图标
- 图标尺寸符合上表
- 图标颜色跟随主题
- 亮色 / 暗色正常

## 维护

新增或替换图标体系时，同步更新：

    webapp/src/views/spec/icons/index.vue
    本 SKILL.md
