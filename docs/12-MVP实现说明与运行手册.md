# 12 MVP 实现说明与运行手册

> 本文件对应“按设计实现可运行平台功能”的 MVP 版本。
> 版本 V1.3 ｜ 日期 2026-10-21 ｜ 状态：MVP + 生产化增强 + 免登录/VR/全球地球（数据库/AI/Cesium/RBAC/DJI 已实现，详见 docs/13）

## 1. 本轮实现范围

以“登录 → 巡检任务 → 影像上传 → mock AI 识别 → 病害台账/复核 → 三维病害联动 → 大屏”为主链路，交付可启动、可点击、可演示的全栈 MVP：

| 层 | 实现 | 说明 |
|---|---|---|
| 后端 | Spring Boot 2.7.18（JDK8）+ 内存数据仓库 + 文件上传 + mock AI 任务 | 目录 server/，端口 8080 |
| 前端 | Vue3 + Vite5 + Vue Router + Pinia + Element Plus + ECharts + axios | 目录 web/，开发端口 5173 |
| 三维 | Three.js 程序化土石坝场景、12 地标、病害标记联动、扫描/热红外、VR/全景 | 目录 web/src/twin/ 与 TwinView.vue |
| AI 服务 | FastAPI（8100）：/health、/v1/models、/v1/infer（mock；可替换真实模型） | 目录 ai/；server 可选远程调用 |
| 鉴权 | 登录 token + Bearer 校验 + 演示账号 | 生产替换为 Sa-Token + MySQL |
| 数据 | 内存种子数据 + MySQL 8 schema/seed（生产） | 目录 data/；MVP 重启后数据复位 |
| 部署 | Docker Compose/Nginx/Dockerfile（6 服务） | 目录 deploy/；本机 Docker daemon 未运行，仅静态校验 |

**不在本轮范围**：Cesium/3D Tiles 实景模型、MySQL 持久化接入（仅提供 schema/seed 与部署编排）、DJI 上云 API、真实 AI 模型权重、真实 WebXR 头显适配、完整工单流转页面（接口已留）。

## 2. 代码结构

```text
水利智能巡检/
├─ web/                    前端 Vue3 + Vite5 + Element Plus + ECharts + Three.js（开发 5173）
│  ├─ src/views/           登录/大屏/巡检/病害/监测/用户/三维
│  ├─ src/twin/            Three.js 场景、效果、全景与 VR
│  ├─ src/api/             axios 封装（Bearer + 统一解包 + mock 兜底）
│  └─ dist/                生产构建产物
├─ server/                 后端 Spring Boot 2.7.18（JDK8，8080）
│  ├─ src/main/java/com/hydro/inspect/
│  │  ├─ controller/       认证、大屏、地标、任务、影像、AI、病害、告警、用户、工单
│  │  ├─ service/          业务逻辑、mock AI、可选远程 AI
│  │  ├─ store/            内存数据仓库 + 种子数据
│  │  └─ model/ config/
│  ├─ uploads/             上传影像（运行时）
│  └─ target/              jar 产物
├─ ai/                     AI 推理服务 FastAPI（8100）：main.py、app/、selftest.py
├─ data/                   数据库：schema.sql、seed.sql、check_sql.py、README.md
├─ deploy/                 部署：docker-compose.yml、Dockerfile.server/web/ai、nginx、.env.example
├─ design/                 design/prototype（4 个原型）、design/preview（原型截图）
├─ docs/                   01-12 文档 + docs/images/mvp（平台截图）
├─ scripts/                start-dev / build-all / smoke-test / capture
├─ tests/                  测试说明与冒烟入口
├─ README.md
├─ .env.example
└─ .dockerignore
```

## 3. 启动方式

### 3.1 后端

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检\server
mvn -q -DskipTests package
java -jar target\hydro-inspect-backend.jar
# 或：mvn spring-boot:run
```

健康检查：http://localhost:8080/api/v1/health

### 3.2 前端

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检\web
npm install
npm run dev
```

浏览器打开 http://localhost:5173，登录页使用演示账号。

### 3.3 AI 服务（可选）

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检\ai
python -m pip install -r requirements.txt
python main.py            # 或 .\start-ai.ps1
```

健康检查：http://localhost:8100/health；接口文档：http://localhost:8100/docs。
server 默认不调用远程 AI；如需启用，设置环境变量 AI_REMOTE_ENABLED=true、AI_REMOTE_BASE_URL=http://localhost:8100 后重启 server，失败会自动回退本地 mock。

### 3.4 数据与部署

- 数据库脚本：data/schema.sql、data/seed.sql（MySQL 8，首次启动由 compose 自动初始化）。
- 部署：cd deploy; cp .env.example .env; docker compose up -d --build（需 Docker daemon；本机未运行，仅做配置静态校验）。
- 编排服务：mysql / redis / minio / ai / server / web（Nginx 反代）。

### 3.5 一键启动（可选）

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检
.\scripts/start-dev.ps1
```

## 4. 演示账号

| 账号 | 密码 | 角色 | 建议入口 |
|---|---|---|---|
| admin | admin123 | 超级管理员 | 大屏/用户与权限 |
| manager | demo123 | 工程管理员 | 智能巡检/病害管理 |
| inspector | demo123 | 巡检员 | 智能巡检 |
| duty | demo123 | 值班调度员 | 监测预警 |
| leader | demo123 | 单位领导 | 大屏 |
| expert | demo123 | 只读专家 | 三维孪生 |

## 5. API 契约（MVP）

统一响应：{code:0,msg:"success",data:...}；Header：Authorization: Bearer token。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | /api/v1/auth/login | 登录，返回 token 与 user |
| GET | /api/v1/auth/user-info | 当前用户 |
| POST | /api/v1/auth/logout | 退出 |
| GET | /api/v1/dashboard/overview | 大屏聚合数据 |
| GET | /api/v1/landmarks | 12 地标 |
| GET | /api/v1/tasks | 巡检任务列表 |
| POST | /api/v1/tasks | 新建任务 |
| GET | /api/v1/tasks/{id} | 任务详情（影像/病害） |
| POST | /api/v1/tasks/{id}/images | 上传影像 |
| POST | /api/v1/tasks/{id}/recognize | 启动识别（OpenCV 优先，mock 兜底） |
| GET | /api/v1/ai/jobs/{jobId} | 识别进度 |
| GET | /api/v1/defects | 病害分页/筛选 |
| GET | /api/v1/defects/{id} | 病害详情 |
| POST | /api/v1/defects/{id}/review | 复核（确认/驳回） |
| GET | /api/v1/defects/geo | 三维落点集合 |
| GET | /api/v1/alarms | 告警列表 |
| POST | /api/v1/alarms/{id}/ack | 确认告警 |
| GET | /api/v1/users | 用户列表 |
| PUT | /api/v1/users/{id}/status | 启停用户 |
| POST | /api/v1/workorders | 生成工单 |
| GET | /api/v1/workorders | 工单列表 |

完整字段见各 Controller 与 docs/08，前端接口封装见 web/src/api。

## 6. MVP 与正式设计的差异

| 项 | MVP | 正式版 |
|---|---|---|
| 数据库 | H2 文件库（默认）/ MySQL 8 profile，已持久化 | MySQL 8 + TDengine + MinIO |
| 鉴权 | token + 后端 RBAC 矩阵 + 前端菜单/按钮 | Sa-Token + RBAC + 五档数据范围 |
| AI | FastAPI + OpenCV 真实检测（mock 兜底） | YOLOv8-seg/RT-DETR + TensorRT 权重 |
| 三维 | Three.js /twin + Cesium 3D Tiles /cesium | 实景倾斜摄影 + 精细模型 + 地形影像 |
| 无人机 | 手动上传 + integration/dji 桥接/模拟器 | DJI Pilot 2/上云 API + DJI Terra 实机 |
| VR | WebXR 按钮 + 全景降级 | Pico 4/Quest 3 浏览器 + 6DoF |
| 部署 | 本地双进程 | Docker Compose + Nginx + GPU 服务器 |

## 7. 验证记录（2026-10-21 实测）

- [x] 后端构建通过（mvn -q -DskipTests package EXIT=0），jar 约 17.9 MB，8080 健康检查返回 UP
- [x] 21 个接口自测通过：登录/401/overview/landmarks(12)/tasks(3)/任务详情/新建任务/上传/识别进度 0→100/病害分页与筛选/geo 落点/复核/告警确认/用户启停/工单/登出失效/静态上传/CORS
- [x] 前端 npm install 与 npm run build 通过（2262 modules，dist 生成）
- [x] 真实后端联调：登录 admin/admin123，Bearer token 通过；大屏 6 KPI + 2 图表 + 告警 + 最近病害；巡检任务、病害台账、监测告警、用户列表均加载真实数据
- [x] 无头 Chrome 1920×1080 截图：登录 / 大屏 / 智能巡检 / 病害管理 / 监测预警 / 用户与权限 / 三维孪生 均正常渲染，无空白与溢出
- [x] 三维页面：Three.js 程序化土石坝、12 地标、8 处病害标记、扫描/热红外/全景/VR 按钮、FPS 统计均可用
- [x] 修复：大屏容量单位统一亿m³（1.19 / 1.28）；mock AI 重复识别不再累加病害
- [x] AI 服务：8100 /health、/v1/models、/v1/infer 自测通过；server 可选远程 AI 调用与失败回退已验证
- [x] 数据：MySQL schema/seed 与 server 模型字段对齐；check_sql.py 校验通过
- [x] 部署：docker compose config 静态校验通过（本机无 Docker daemon，未实际起容器）
- [x] 目录重组：web/server/ai/data/deploy/design/docs/scripts/tests 归类完成，旧 frontend/backend/prototype 引用清零
- [x] 免登录：启动/刷新自动 admin 登录，8 个页面接口失败与控制台错误审计 0 条
- [x] VR：/vr Cardboard 左右分屏 + 热点 + 全屏；支持头显时挂载 WebXR VRButton
- [x] Cesium 全球地球：离线 NaturalEarthII 底图、最大缩放 25,000,000m、全球/坝区视角切换
- [x] 持久化：H2 重启不丢、MySQL profile 实测增删改查与重启恢复；启动一致性修复
- [x] 真实 AI：OpenCV 裂缝/渗漏检测，真实 JPG 识别 CR 0.97；SVG/失败回退 mock 并标记 detector
- [x] Cesium：/cesium 加载 3D Tiles 1.1 + 8 个病害点位 + 复位/显隐/全屏
- [x] 权限：后端 RBAC 12 项越权测试 PASS；前端 expert/duty 菜单与按钮验证
- [x] DJI：integration/dji 8101 桥接 + 模拟器上传/识别端到端
- [ ] 待完善：真实深度学习权重、DJI 实机、实景地形/影像、组织数据范围、多实例数据库

## 8. 实测截图

| 页面 | 文件 |
|---|---|
| 大屏 | images/mvp/preview-mvp-dashboard.png |
| 三维孪生 | images/mvp/preview-mvp-twin.png |
| 智能巡检 | images/mvp/preview-mvp-inspection.png |
| 病害管理 | images/mvp/preview-mvp-defects.png |
| 监测预警 | images/mvp/preview-mvp-monitor.png |
| 用户与权限 | images/mvp/preview-mvp-users.png |
| Cesium 实景 | images/mvp/preview-mvp-cesium.png |
| Cesium 全球地球 | images/mvp/preview-mvp-cesium-globe.png |
| VR 全景分屏 | images/mvp/preview-mvp-vr.png |
| 真实 AI 识别详情 | images/mvp/preview-mvp-inspection-detail.png |
| 专家只读视角 | images/mvp/preview-mvp-dashboard-expert.png |

> 截图位于 `docs/images/mvp/`，由 `scripts/capture.mjs` 自动登录后抓取（1920×1080 画布，Windows 缩放导致部分截图为 1904×985 可视区）。

