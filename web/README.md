# 水利工程智能巡检与数字孪生平台 · Web 前端（web/，Vue3 + Vite5）

> 版本：V1.0 ｜ 日期：2026-10-21 ｜ 状态：MVP 可运行
> 说明：系统名称与 LOGO 待定，界面不设置品牌标识；统一使用中性系统名「水利工程智能巡检与数字孪生平台」。

## 一、技术栈与环境

| 类别 | 选型 |
| --- | --- |
| 框架 | Vue 3.4 + Vite 5（JavaScript，未启用 TS） |
| 路由 / 状态 | Vue Router 4 / Pinia 2 |
| UI | Element Plus 2.8 + @element-plus/icons-vue（暗色主题覆盖） |
| 图表 | ECharts 5 |
| 请求 | axios（统一响应解包 + Bearer Token 拦截） |
| 三维依赖 | three（仅安装依赖供三维同学使用；不引入 Cesium） |
| Node | Node 22（建议 ≥18） |

## 二、启动方式

> 所有命令均在仓库根目录下的 `web/` 目录执行（包名自本期起为 `hc-web`，不再沿用旧目录命名）。

```powershell
cd web
npm install          # 依赖已安装（node_modules 已存在，npm ls exit 0 时无需重复安装）
npm run dev          # 开发服务器 http://localhost:5173
npm run build        # 生产构建，输出 web/dist/
```

也可双击 / 运行 `start-web.ps1`（自动安装依赖并启动）。

代理配置（vite.config.js）：

- `/api` → `http://localhost:8080`
- `/uploads` → `http://localhost:8080`
- 别名 `@` → `src/`

## 三、演示账号与登录跳转

| 账号 | 密码 | 角色 | 登录后进入 |
| --- | --- | --- | --- |
| admin | admin123 | 超级管理员 | /dashboard |
| manager | demo123 | 工程管理员 | /inspection |
| inspector | demo123 | 巡检员（含飞手） | /inspection |
| duty | demo123 | 值班调度员 | /monitor |
| leader | demo123 | 单位领导 | /dashboard |
| expert | demo123 | 只读专家 / 访客 | /twin |

登录页含 Canvas 图形验证码（可点击刷新）与 6 张演示账号卡（点击自动填充）。登录成功后 token 与 user 写入 Pinia + localStorage；路由守卫对无 token 访问业务页统一跳转 /login。

## 四、页面清单

| 路由 | 页面 | 主要能力 | 对应接口 |
| --- | --- | --- | --- |
| /login | 登录 | 账号密码 + 图形验证码 + 演示账号 + 角色跳转 | POST /auth/login |
| /dashboard | 数字孪生大屏 | 6 项 KPI、工程/水雨情、病害类别柱状图、任务趋势折线、实时告警、最近病害 | GET /dashboard/overview、GET /defects |
| /twin | 三维孪生场景 | 全屏内容区（当前为占位页，由三维工程师用 Three.js 实现覆盖） | GET /landmarks、GET /defects/geo |
| /inspection | 智能巡检 | 任务表格、新建任务、任务详情抽屉、影像上传、开始识别、轮询识别进度、结果展示 | GET/POST /tasks、GET /tasks/{id}、POST /tasks/{id}/images、POST /tasks/{id}/recognize、GET /ai/jobs/{jobId} |
| /defects | 病害管理 | 类别/等级/状态筛选、分页台账、一处一档抽屉（原图/量化/置信度/三维坐标）、复核确认/驳回、生成工单 | GET /defects、GET /defects/{id}、POST /defects/{id}/review、POST /workorders |
| /monitor | 监测预警 | 告警统计、级别/状态筛选、告警确认 | GET /alarms、POST /alarms/{id}/ack |
| /users | 用户与权限 | 用户列表、角色标签、关键词/角色/状态筛选、启用/停用 | GET /users、PUT /users/{id}/status |

## 五、接口契约实现说明

- 统一响应 `{ code, msg, data }`：axios 响应拦截器在 `code === 0` 时直接返回 `data`，否则抛出业务错误（页面以 ElMessage 提示）。
- 鉴权：登录后将 token 写入 localStorage（key：`hc_token`），请求拦截器统一加 `Authorization: Bearer <token>`；`/auth/login`、健康检查等公开接口不强制。
- 已实现契约接口：auth/login、auth/user-info、auth/logout、dashboard/overview、landmarks、tasks（列表/新建/详情/上传/识别）、ai/jobs/{jobId}、defects（列表/详情/复核/geo）、alarms（列表/确认）、users（列表/状态）、workorders（创建/列表）。
- 影像上传使用 axios + FormData（multipart 字段名 `files`），不手写 Content-Type，由浏览器生成 boundary。
- AI 识别为异步任务：提交识别后每 1s 轮询 `/ai/jobs/{jobId}`，进度 100% / DONE 后自动刷新任务与病害结果。

### 后端未启动时的演示兜底

前端默认直连 `/api`（代理到 8080）。当后端未启动（网络错误 / 网关 5xx）时，`src/api/mock.js` 会自动接管并返回内置演示数据，保证页面可评审、可交互；业务错误（code ≠ 0）不会触发兜底。页面会提示一次「当前使用内置演示数据」。后端启动后无需改代码，自动走真实接口。

## 六、目录结构

```text
web/
├─ package.json / vite.config.js / index.html / start-web.ps1
├─ src/
│  ├─ main.js / App.vue
│  ├─ api/           client.js（axios 拦截器）、index.js（契约接口）、mock.js（演示兜底）
│  ├─ router/        index.js（/login + 业务路由 + 守卫）
│  ├─ stores/        user.js（token、user、login/logout）
│  ├─ layout/        MainLayout.vue（220px 侧边导航 + 顶栏 + 全屏内容区）
│  ├─ views/         LoginView / DashboardView / InspectionView / DefectsView / MonitorView / UsersView / TwinView（占位）
│  ├─ utils/         dict.js（类别/等级/状态/告警字典与格式化）
│  └─ styles/        index.css（Ink & Brass 墨金主题 + Element Plus 暗色覆盖）
```

## 七、新路径校验、构建与联调自检结论

### 7.1 新路径（web/）校验

- `web/` 下的配置、入口、源码与说明中 **不存在** 旧前端目录名或相对旧目录的路径引用（grep 0 命中）。
- 包名更新为 `hc-web`（package.json 与 package-lock.json 同步）；启动脚本更名为 `start-web.ps1`（内部使用 `$PSScriptRoot`，与所在目录无关）。
- 代理配置：`/api` → `http://localhost:8080`，`/uploads` → `http://localhost:8080`，端口 `5173`，别名 `@` → `src/`。
- 说明：`docs/12`、仓库根 `README.md` 中仍存在旧目录路径描述，属文档负责人维护范围，本任务只改 `web/` 内文件。

### 7.2 依赖与构建

- `npm ls --depth=0`：exit 0，依赖完整（vue 3.5.44 / vite 5.4.21 / element-plus 2.14.7 / echarts 5.6.0 / three 0.170.0 等），无需重复安装。
- `npm run build`：**exit 0**，✓ built in 20.83s（2262 modules）。主要产物：`dist/index.html` 0.76 kB、`index-B7kAeBw1.js` 1279.45 kB（gzip 416.24）、`DashboardView` 1045.28 kB（gzip 347.57）、`TwinView-CEa7tQAU.js` 633.67 kB（gzip 168.35，三维同学实现，未回退/未覆盖）。

### 7.3 运行与实测（本机）

- `npm run dev`：http://localhost:5173 启动成功（Vite ready in 756 ms），`/login` 返回 200；代理转发后端正常。
- 真实后端（8080 已运行，admin/admin123）：登录 `code=0`，用户「王超管 / 超级管理员」；大屏 6 项 KPI 为真实数据（病害 8 处、待复核 3 处、任务 3 项、告警未读 2 条、闭环率 25%、在线率 98.6%），库容 1.19 亿 m³ / 总库容 1.28 亿 m³，2 个 ECharts 图表、8 行最近病害、3 条实时告警均正常渲染。
- Mock 兜底（用 DevTools 阻断 `/api/*` 模拟后端未启动）：登录页正常；大屏显示提示「未检测到后端服务，当前使用内置演示数据」，6 KPI 切换为演示数据（23/5/4/3/90.4%/96.4%），2 个图表 / 8 行病害 / 4 条告警正常，验证兜底链路可用。
- 1366×768：无横向滚动条、无布局溢出；运行期无 JS 异常。
- 截图核对：登录页、大屏（真实数据）、大屏（mock 兜底）三张 1920×1080 截图均无空白/破版（临时截图用于自检，已清理；如需归档由 `docs/images/mvp` 统一整理）。

## 八、已知限制与待确认

- `src/views/TwinView.vue` 与 `src/twin/**` 由三维工程师用 Three.js 实现，本任务未改动；布局层提供全屏内容区（保留顶部与侧边导航），构建与运行已验证包含该页面。
- 演示兜底数据为静态 mock（任务/病害/告警/用户的内存状态），刷新后恢复初始；后端联调时以真实接口为准。
- 登录验证码为纯前端校验，正式版需后端下发验证码并校验；token 刷新、SSO、细粒度按钮级权限（权限码）待二期接入。
- 用户与权限页当前只实现列表、筛选与启停（后端的角色/权限矩阵接口未在本次 MVP 契约内）。
- 影像/三维落点在演示数据中使用 SVG 占位图；真实环境由后端返回 MinIO 签名 URL 与 Three.js 渲染。


## 8. 生产化增强（2026-10-21）

- CesiumJS + 3D Tiles：/cesium 加载 web/public/tiles/dam.glb + tileset.json，病害点位联动；原 /twin Three.js 保留。
- 角色权限：src/utils/permission.js + 路由 meta.roles + 菜单过滤 + 按钮 v-if；专家/领导只读，工程管理员可复核/工单，值班可确认告警，用户管理仅超管。
- 真实 AI：server 默认调用 ai/ OpenCV 检测，失败回退 mock；上传真实 JPG 可在巡检详情看到 detector 结果。

构建：npm run build（Cesium 会由 vite-plugin-cesium 拷贝静态资源，dist 体积增大属正常）。


## 9. 免登录 / VR / 全球地球（2026-10-21 补充）

- 免登录：启动或刷新自动以 admin 登录，路由守卫不再跳登录页；顶栏显示「演示模式 · 自动登录」。
- VR：/vr 为沉浸式桌面 720° 全景（整页、拖拽/滚轮/自动旋转/热点/全屏），可选 Cardboard 左右分屏；检测到头显时挂载 Three.js VRButton 进入 WebXR。全景照片为 Poly Haven CC0，可替换现场实拍。
- Cesium：/cesium 增加离线 NaturalEarthII 全球底图、全球/坝区视角切换，首次进入先展示地球。
- 接口审计：8 个页面 Network 4xx/5xx/console 错误均为 0。


## 10. 数字孪生大屏与后台（2026-10-22）

- /dashboard：全屏数字孪生大屏，布局机制参考 sass-patrol 的「全屏地图 + 左右浮层 + 底部信息条」，视觉改造为 Ink & Brass / 墨金静水；全屏三维 iframe 切换 /embed/twin、/embed/cesium、/embed/vr，可从大屏进入后台。
- 后台管理：/inspection、/defects、/monitor、/ai-service、/dji-bridge、/users，顶部极简导航 + 返回大屏；全项目 Element Plus 主题与 Token 统一切换为墨金视觉。
- 视觉规范：docs/14-前端视觉规范.md；全局 Token：src/styles/index.css；大屏 Token：src/styles/cockpit.css；嵌入样式：src/styles/embed.css。
