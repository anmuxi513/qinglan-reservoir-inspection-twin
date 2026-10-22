# 设计资产 · 原型与预览

> 目录：design/ ｜ 版本 V1.3 ｜ 日期 2026-10-21 ｜ 状态：与可运行 MVP 对齐
> 组成：design/prototype/（4 个离线 HTML 原型 + README）＋ design/preview/（6 张原型截图）

## 0. 一页纸说明

1. `design/` 只放**设计资产**，不放实现代码；实现代码在 [web/](../web/)（Vue3 前端）与 [server/](../server/)（Spring Boot 后端）。
2. 原型三件套用途：**评审演示**（离线双击即可）、**交互基线**（页面结构/状态/文案/权限展示）、**开发对照**（web/ 实现的视觉与交互参考）。
3. 原型全部使用 mock 数据、不连后端；MVP 实测截图在 [docs/images/mvp/](../docs/images/mvp/)，两套截图不要混用。
4. 打开方式：双击 HTML 或拖入 Chrome/Edge，无需安装、无需联网；按 1920×1080 设计，自动等比缩放适配 1366×768 / 1920×1080 / 2560×1440。

## 1. design/prototype（4 个 HTML + README）

| 文件 | 页面/内容 | 主要演示点 | 对应设计文档 |
|---|---|---|---|
| [prototype/index.html](prototype/index.html) | 综合后台 7 页：数字孪生驾驶舱、三维孪生场景/地标详情、智能巡检·识别工作台、病害管理·台账与工单、监测预警、报表分析、系统管理（占位） | hash 深链 `#dash`/`#twin`/`#inspect`/`#defects`/`#monitor`/`#report`/`#system`；地标切换、检测框联动、状态时间轴 | 01 §5-6、09 M03/M06/M07/M11 |
| [prototype/defect-linkage.html](prototype/defect-linkage.html) | 核心场景 1 页：无人机照片识别 → 三维病害联动 → 扫描巡检 → 热红外 → VR 全景模拟 | 病害列表 ↔ 三维热点双向联动、镜头聚焦、扫描光带、VR 热点数据卡 | 01 §5.2/5.4、06 §11、07 §6 |
| [prototype/login.html](prototype/login.html) | 登录页 1 页：中性系统名、动态背景、6 个演示账号一键填充、图形验证码、按角色跳转 | 账号卡填充、空值/验证码/密码错误提示、loading 后跳转对应首页 | 10 §7/§15、01 §3.1 |
| [prototype/user-admin.html](prototype/user-admin.html) | 用户与权限 4 个 Tab：用户管理、角色权限矩阵、组织架构、登录日志 | 筛选/新增抽屉/启停二次确认、8 类角色权限矩阵、五档数据范围、登录日志筛选 | 10 §8/§9/§11、01 P-29~P-31 |
| [prototype/README.md](prototype/README.md) | 页面清单、演示账号、操作脚本与自检结论 | 演示人员入口 | 10、12 |

### 1.1 打开与演示

- 四个 HTML 需放在同一目录 `design/prototype/` 下；`login.html` 登录成功后跳转 `index.html` 对应 hash 页面，依赖同目录文件存在。
- 演示账号（`login.html` 可一键填充）：admin/admin123（超级管理员）、manager/demo123（工程管理员）、inspector/demo123（巡检员）、duty/demo123（值班调度员）、leader/demo123（单位领导）、expert/demo123（只读专家）。
- 建议演示顺序：`login.html`（2 分钟）→ `index.html`（5 分钟）→ `defect-linkage.html`（3 分钟）→ `user-admin.html`（2 分钟）。详细脚本见 [prototype/README.md](prototype/README.md) 第四节。

## 2. design/preview（6 张原型截图）

| 文件 | 内容 | 来源原型 | 用途 |
|---|---|---|---|
| [preview/preview-dashboard.png](preview/preview-dashboard.png) | 数字孪生驾驶舱 | index.html#dash | 评审/汇报首页 |
| [preview/preview-inspect.png](preview/preview-inspect.png) | 智能巡检·识别工作台 | index.html#inspect | 识别与复核评审 |
| [preview/preview-defect-linkage.png](preview/preview-defect-linkage.png) | 三维病害联动核心场景 | defect-linkage.html | 核心场景演示 |
| [preview/preview-vr.png](preview/preview-vr.png) | VR 全景模拟 | defect-linkage.html VR 模式 | 方案亮点演示 |
| [preview/preview-login.png](preview/preview-login.png) | 登录页 | login.html | 用户体系评审 |
| [preview/preview-user-admin.png](preview/preview-user-admin.png) | 用户与权限管理 | user-admin.html | 用户体系评审 |

- 均为 **1920×1080 PNG** 静态截图；不随原型自动更新，修改原型后需重新截图并更新本表。
- 截图用于评审材料与文档引用；**MVP 实测截图**（登录/驾驶舱/三维/巡检/病害/监测/用户）见 [docs/images/mvp/](../docs/images/mvp/)。

## 3. 与 web/ 实现的关系

设计原型是**交互与视觉基线**，web/ 是**可运行实现**（MVP）。两者对应关系如下：

| 原型页面 | web/ 路由 | Vue 视图 | 说明 |
|---|---|---|---|
| index.html 驾驶舱 | `/dashboard` | [DashboardView.vue](../web/src/views/DashboardView.vue) | KPI + ECharts + 告警 + 最近病害，接真实接口 |
| index.html 三维场景 | `/twin` | [TwinView.vue](../web/src/views/TwinView.vue) + [web/src/twin/](../web/src/twin/) | Three.js 程序化土石坝、12 地标、病害标记、扫描/热红外/VR 按钮 |
| index.html 智能巡检 | `/inspection` | [InspectionView.vue](../web/src/views/InspectionView.vue) | 任务列表 + 影像上传 + mock AI 识别进度 |
| index.html 病害台账 | `/defects` | [DefectsView.vue](../web/src/views/DefectsView.vue) | 台账筛选 + 复核 + 三维落点 |
| index.html 监测预警 | `/monitor` | [MonitorView.vue](../web/src/views/MonitorView.vue) | 告警列表与确认处置 |
| index.html 报表分析 | 未单独实现 | — | MVP 合并入驾驶舱指标卡，完整报表见 01 §5.7 |
| index.html 系统管理（占位） | `/users`（部分） | [UsersView.vue](../web/src/views/UsersView.vue) | MVP 先做用户与权限，其余系统管理待后续实现 |
| login.html | `/login` | [LoginView.vue](../web/src/views/LoginView.vue) | 演示账号对应真实 `/api/v1/auth/login` |
| user-admin.html | `/users` | UsersView.vue | MVP 实现用户列表/启停等子集，权限矩阵交互以后端 RBAC 为准 |
| defect-linkage.html | `/twin` | TwinView.vue | 三维病害联动核心场景 |

**关键差异**：原型为单文件原生 HTML/CSS/JS + Canvas 伪三维 + mock 数据；web/ 为 Vue3 + Vite5 + Element Plus + ECharts + Three.js，调用 server/ 接口并带 token 鉴权，三维为程序化场景而非 Canvas 示意。正式实现（Cesium 3D Tiles + Three 精细模型）见 [07-三维孪生与炫酷渲染技术方案](../docs/07-三维孪生与炫酷渲染技术方案.md)。

### 3.1 启动实现版（与原型对照）

```powershell
# 一键启动（后端 8080 + 前端 5173）
cd C:\Users\cc\Desktop\CC\水利智能巡检
.\scripts/start-dev.ps1
```

- 前端：`web/`（`npm install && npm run dev`，默认 5173）；后端：`server/`（端口 8080）；详见 [12-MVP 实现说明与运行手册](../docs/12-MVP实现说明与运行手册.md) 第 3 章。
- 演示账号统一为 6 个（同上），角色与权限矩阵见 [10-用户、组织与权限设计](../docs/10-用户、组织与权限设计.md)。

## 4. 维护约定

| 项 | 约定 |
|---|---|
| 新增原型 | 放 `design/prototype/<name>.html`，单文件、无外链/CDN；同步更新 [prototype/README.md](prototype/README.md) 与本文档第 1 节 |
| 截图 | 命名 `design/preview/preview-<name>.png`，1920×1080，评审用；修改原型后重新截图并更新第 2 节 |
| 与实现的关系 | 原型与 web/ 不一致时，以设计文档（[01](../docs/01-产品需求文档-PRD.md)/[09](../docs/09-功能模块详细设计.md)/[10](../docs/10-用户、组织与权限设计.md)）为准，先改原型与文档，再同步实现 |
| 目录迁移 | 原型已从根级原型目录迁至 `design/prototype/`、截图迁至 `design/preview/`；旧的根级原型与预览图引用已清零，新增文档请使用新路径 |
