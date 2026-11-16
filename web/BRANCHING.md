# 分支与底座同步规则

## 分支角色

| 分支 | 作用 | 是否修改 |
|---|---|---|
| `main` | 已发布版本 | 不直接开发 |
| `ui-base` | UI 规范底座 | ★ 只在这里改底座 |
| `business/water` | 当前水利业务 | ★ 只在这里改业务 |
| `business/<客户>` | 其它业务 | 从 ui-base 新建 |

## 文件边界

UI 底座（只在 ui-base 修改）：

```text
web/packages/
web/internal/
web/rules/UI-wlhu.md
web/webapp/src/layouts/
web/webapp/src/router/routes/modules/business.ts
web/webapp/src/router/routes/modules/spec.ts
web/webapp/src/store/
web/webapp/src/api/core/
web/webapp/src/views/_core/
```

业务（只在业务分支修改）：

```text
web/webapp/src/business/
web/webapp/public/
```

## 修改底座

```powershell
git switch ui-base
# 修改 UI 底座
git add ...
git commit -m "feat(ui-base): ..."
git push origin ui-base
```

## 同步底座到业务分支

```powershell
git switch business/water
git fetch origin
git merge origin/ui-base
```

如果没有业务和底座的交叉改动，合并不会删除或覆盖业务代码。

## 新建业务分支

```powershell
git switch ui-base
git pull
git switch -c business/<name>
# 替换 webapp/src/business 和 webapp/public
# 修改 .env 中的 VITE_SHOW_UI_SPEC=false
git add ...
git commit -m "feat(business): ..."
git push origin business/<name>
```

## 访问 UI 规范

ui-base 分支默认显示：

```text
/design
/components
/icons
/charts
/map
```

业务分支默认隐藏这些菜单，但页面仍可通过地址访问；业务分支的 `VITE_SHOW_UI_SPEC=false`。
