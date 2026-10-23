# 水利工程智能巡检与数字孪生平台

当前版本：V5.0（2026-10-23）  
状态：可运行、可演示、可继续生产化  
定位：水库 / 水闸 / 堤防 / 灌区巡检 × AI 病害识别 × 数字孪生大屏

> 系统名称与 LOGO 暂未定稿，界面统一使用中性名「水利工程智能巡检与数字孪生平台」。

---

## 1. 当前系统包含什么

### 1.1 数字孪生大屏

入口：`/dashboard`

- 三种场景：**三维孪生 / Cesium 实景 / 720° 全景**
- 六张业务卡片：
  1. 工程运行：水雨情 / 工情
  2. 巡查任务：任务 / 进度
  3. 病害分布：部位 / 等级
  4. 病害统计：状态 / 类别
  5. 风险分级：等级 / 部位
  6. 监测告警：告警 / 状态
- 日期范围查询
- 卡片增强：水位仪表、任务完成环、病害闭环环、风险指数、告警趋势
- ECharts 图表：水位趋势、任务柱状、病害闭环环图、告警趋势
- 病害等级图例
- 场景控件：扫描、热红外、图层、全球视角、病害/水面显隐、自动旋转、VR 分屏、场景切换、复位、全屏
- 病害标记：红/橙/青三色病害图标 + 呼吸脉冲，悬浮信息卡，点击打开病害档案弹窗
- 外接工程模型：坝后电站、泄水闸室、管理区建筑，三维与 Cesium 同步展示
- 弹窗内容：现场图片 + 识别框、编号、类别、等级、部位、桩号、状态、置信度、发现时间、尺寸、风险、关联监测、处置时间线、场景定位、生成工单
- AI 示例识别：AI 服务页内置现场照片样本，支持 OpenCV 识别与定位框展示

### 1.2 后台管理

左侧 4 个分组、6 个业务页面：

| 分组 | 页面 | 路由 |
|---|---|---|
| 巡检业务 | 智能巡检 | `/inspection` |
| 巡检业务 | 病害管理 | `/defects` |
| 监测与告警 | 监测预警 | `/monitor` |
| 监测与告警 | DJI 接入 | `/dji-bridge` |
| 智能服务 | AI 服务 | `/ai-service` |
| 系统管理 | 用户与权限 | `/users` |

后台壳层包含：蓝色顶栏、白色多级侧栏、标签页、面包屑、KPI 卡片、筛选表格、公共 HuDialog、亮/暗主题。

### 1.3 嵌入场景

大屏 iframe 内部使用，不在后台菜单中：

- `/embed/twin`：Three.js 三维孪生
- `/embed/cesium`：Cesium 实景
- `/embed/vr`：720° 全景

### 1.4 服务端

| 服务 | 端口 | 说明 |
|---|---|---|
| Spring Boot 后端 | 8080 | 登录、大屏、任务、病害、工单、告警、地标、用户、AI/DJI 代理 |
| FastAPI AI 服务 | 8100 | OpenCV 裂缝检测、健康检查、模型注册表、在线推理 |
| FastAPI DJI 桥接 | 8101 | simulator 设备/事件流、媒体回传识别 |
| Vue 前端 | 5173 | 大屏 + 后台 |

---

## 2. 技术栈

- 前端：Vue 3 + Vite 5 + Vue Router + Pinia + Element Plus + Three.js + CesiumJS
- 后端：Spring Boot 2.7.18 / JDK 8 / Spring Data JPA
- AI：Python FastAPI + OpenCV
- 接入：DJI 上云 API 桥接（当前 simulator 模式）
- 数据：默认 H2 文件数据库；提供 MySQL profile 与 Docker 部署
- 测试：接口冒烟、RBAC 权限矩阵、页面审计、Playwright/Chrome 截图

---

## 3. 目录结构

```text
水利智能巡检/
├─ web/          前端（大屏、后台、三维/Cesium/720 嵌入页）
├─ server/       Spring Boot 后端
├─ ai/           FastAPI AI 服务
├─ integration/  DJI 桥接与模拟器
├─ data/         schema.sql / seed.sql / 校验脚本
├─ deploy/       Docker、Nginx、环境变量
├─ docs/         14 份中文文档 + 17 张实测截图
├─ scripts/      启动、构建、冒烟、重置数据、截图、页面审计
├─ tests/        接口与权限测试
└─ README.md
```

---

## 4. 启动

在仓库根目录执行：

```powershell
.\scripts\start-dev.ps1
```

或分别启动：

```powershell
# 后端
cd server
mvn spring-boot:run

# 前端
cd web
npm run dev

# AI 服务
cd ai
.\start-ai.ps1

# DJI 桥接
cd integration\dji
.\start-dji.ps1
```

---

## 5. 访问地址

| 入口 | 地址 |
|---|---|
| 数字孪生大屏 | http://localhost:5173/dashboard |
| 智能巡检 | http://localhost:5173/inspection |
| 病害管理 | http://localhost:5173/defects |
| 监测预警 | http://localhost:5173/monitor |
| AI 服务 | http://localhost:5173/ai-service |
| DJI 接入 | http://localhost:5173/dji-bridge |
| 用户与权限 | http://localhost:5173/users |
| 后端 API | http://localhost:8080/api/v1 |
| AI 服务 | http://localhost:8100/docs |
| DJI 桥接 | http://localhost:8101/docs |

---

## 6. 当前演示模式边界

- 登录鉴权：`AUTH_ENABLED=false`，自动使用本地演示管理员，不跳登录页
- 角色权限：RBAC 与数据范围代码保留；管理员页面按角色拦截
- AI：真实 OpenCV 检测 + mock 回退，不是生产训练模型
- DJI：simulator 模拟模式，真实上云需配置 AppID/AppKey/MQTT
- 720°：CC0 示例全景，可替换为项目实景
- Cesium：本地 3D Tiles / 离线场景
- 数据：默认 H2 + seed 数据；生产建议 MySQL 8
- 工单：在病害详情内生成，不设独立菜单
- 报表分析：当前版本没有独立报表页面

---

## 7. 文档索引

| 文档 | 内容 |
|---|---|
| [01 产品需求文档](docs/01-产品需求文档-PRD.md) | 产品定位、指标、场景、功能架构、验收 |
| [02 病害智能识别专项方案](docs/02-病害智能识别专项方案.md) | 病害分类、采集、标注、算法链路 |
| [03 数字孪生平台专项方案](docs/03-数字孪生平台专项方案.md) | 地标建模、三维交互、数据挂接、性能 |
| [04 识别精度指标与验收方案](docs/04-识别精度指标与验收方案.md) | 90% 口径、测试集、盲测、合同条款 |
| [05 系统总体设计](docs/05-系统总体设计-架构与技术选型.md) | 总体架构、技术选型、部署与安全 |
| [06 无人机巡检与病害识别技术方案](docs/06-无人机巡检与病害识别技术方案.md) | 航线、DJI 上云、识别、落点 |
| [07 三维孪生与渲染技术方案](docs/07-三维孪生与炫酷渲染技术方案.md) | Cesium + Three.js、模型管线、VR |
| [08 接口与数据模型设计](docs/08-接口与数据模型设计.md) | DDL、REST/WS/MQTT、AI Schema |
| [09 功能模块详细设计](docs/09-功能模块详细设计.md) | 模块、状态机、接口、权限、异常 |
| [10 用户、组织与权限设计](docs/10-用户、组织与权限设计.md) | 组织、角色、RBAC、数据范围 |
| [11 技术选型说明](docs/11-技术选型说明.md) | 候选对比、评分、版本锁定、TCO |
| [12 当前版本实现说明与运行手册](docs/12-当前版本实现说明与运行手册.md) | 当前运行方式、页面、接口、验证 |
| [13 生产化能力说明](docs/13-生产化能力说明.md) | 真实数据库、CV、Cesium、权限、DJI |
| [14 前端视觉规范](docs/14-前端视觉规范.md) | 大屏、后台、三维场景视觉规范 |

完整索引见 [docs/README.md](docs/README.md)。

---

## 8. 当前截图

![数字孪生大屏](docs/images/mvp/preview-mvp-dashboard.png)

![智能巡检](docs/images/mvp/preview-mvp-inspection.png)

![病害管理](docs/images/mvp/preview-mvp-defects.png)

![监测预警](docs/images/mvp/preview-mvp-monitor.png)

更多截图见 [docs/images/mvp](docs/images/mvp)。

---

## 9. 验证

```powershell
# 页面审计：7 个主页面 + 3 个嵌入页
node scripts/audit-pages.mjs
```

当前基线：

- 构建通过
- 7 个主页面 + 3 个嵌入页审计 0 issues
- 后端 / AI / DJI / 前端四服务可启动
- 病害标记悬浮与详情弹窗已实测

---

## 10. 说明

本仓库只保留当前 V5.0 版本的代码、文档与截图。  
历史设计原型、旧版大屏截图、旧后台页面和废弃路由已清理。
