# 文档索引

当前版本：V5.0（2026-10-23）

本目录共 **14 份中文 Markdown 文档**（合计 12,433 行）和 **17 张实测截图**，只对应当前系统版本。

---

## 1. 文档清单

| 文档 | 行数 | 内容 |
|---|---:|---|
| [01 产品需求文档 PRD](01-产品需求文档-PRD.md) | 1754 | 产品定位、指标、场景、功能架构、验收 |
| [02 病害智能识别专项方案](02-病害智能识别专项方案.md) | 675 | 病害分类、采集、标注、算法链路 |
| [03 数字孪生平台专项方案](03-数字孪生平台专项方案.md) | 676 | 地标建模、三维交互、数据挂接 |
| [04 识别精度指标与验收方案](04-识别精度指标与验收方案.md) | 363 | 90% 口径、测试集、盲测、合同条款 |
| [05 系统总体设计](05-系统总体设计-架构与技术选型.md) | 1315 | 总体架构、技术选型、部署 |
| [06 无人机巡检与病害识别技术方案](06-无人机巡检与病害识别技术方案.md) | 1194 | 航线、DJI 上云、识别、落点 |
| [07 三维孪生与渲染技术方案](07-三维孪生与炫酷渲染技术方案.md) | 980 | Cesium + Three.js、模型、VR |
| [08 接口与数据模型设计](08-接口与数据模型设计.md) | 905 | DDL、REST/WS/MQTT、Schema |
| [09 功能模块详细设计](09-功能模块详细设计.md) | 1944 | 模块、状态机、接口、权限 |
| [10 用户、组织与权限设计](10-用户、组织与权限设计.md) | 1111 | 组织、角色、RBAC、数据范围 |
| [11 技术选型说明](11-技术选型说明.md) | 1026 | 候选对比、评分、版本、TCO |
| [12 当前版本实现说明与运行手册](12-当前版本实现说明与运行手册.md) | 182 | 当前页面、启动、接口、验证 |
| [13 生产化能力说明](13-生产化能力说明.md) | 166 | 数据、AI、三维、权限、DJI |
| [14 前端视觉规范](14-前端视觉规范.md) | 142 | 大屏、后台、三维场景规范 |

合计：**12,433 行**。

---

## 2. 当前系统对应关系

### 大屏

- 页面：`web/src/views/CockpitView.vue`
- 文档：01 §5.1、09 M11、14
- 场景：`web/src/twin/DamScene.js`、`CesiumTwinView.vue`、`PanoramaScene.js`

### 后台

| 页面 | 路由 | 文档 |
|---|---|---|
| 智能巡检 | `/inspection` | 02、06、09 |
| 病害管理 | `/defects` | 02、09 |
| 监测预警 | `/monitor` | 03、09 |
| DJI 接入 | `/dji-bridge` | 06、13 |
| AI 服务 | `/ai-service` | 02、04、13 |
| 用户与权限 | `/users` | 10 |

### 嵌入场景

- `/embed/twin`
- `/embed/cesium`
- `/embed/vr`

---

## 3. 建议阅读路径

| 读者 | 建议顺序 | 重点 |
|---|---|---|
| 领导 / 甲方 | 01 → 04 → 12 → 大屏截图 | 指标、范围、演示边界 |
| 业务部门 | 01 §3/5/6 → 09 M04-M10 → 10 §8 | 巡检、复核、工单、告警流程 |
| 技术 / 架构 | 05 → 06 → 07 → 08 → 09 → 11 → 12 → 13 | 架构、三维、接口、权限、部署 |
| 商务 | 01 §1/9/10 → 04 §7 → 11 §7/§9 → 12 | 范围、验收、许可、TCO |
| 开发 / 实施 | 12 → 08 → 09 → 10 → web/ 与 server/ | 启动、接口、表、权限、路由 |

---

## 4. 截图资源

目录：[images/mvp](images/mvp)（17 张，全部对应当前版本）

### 大屏

| 文件 | 内容 |
|---|---|
| [preview-mvp-dashboard.png](images/mvp/preview-mvp-dashboard.png) | 三维孪生大屏总览 |
| [preview-mvp-dashboard-detail.png](images/mvp/preview-mvp-dashboard-detail.png) | 病害详情弹窗 |
| [preview-mvp-dashboard-cesium.png](images/mvp/preview-mvp-dashboard-cesium.png) | Cesium 实景模式 |
| [preview-mvp-dashboard-vr.png](images/mvp/preview-mvp-dashboard-vr.png) | 720° 全景模式 |

### 巡检

| 文件 | 内容 |
|---|---|
| [preview-mvp-inspection.png](images/mvp/preview-mvp-inspection.png) | 巡检任务列表 |
| [preview-mvp-inspection-dark.png](images/mvp/preview-mvp-inspection-dark.png) | 巡检暗色主题 |
| [preview-mvp-inspection-detail.png](images/mvp/preview-mvp-inspection-detail.png) | 任务详情 |
| [preview-mvp-inspection-settings.png](images/mvp/preview-mvp-inspection-settings.png) | 系统设置 |
| [preview-mvp-inspection-settings-dark.png](images/mvp/preview-mvp-inspection-settings-dark.png) | 暗色设置 |
| [preview-mvp-inspection-profile.png](images/mvp/preview-mvp-inspection-profile.png) | 个人中心 |

### 业务

| 文件 | 内容 |
|---|---|
| [preview-mvp-defects.png](images/mvp/preview-mvp-defects.png) | 病害管理 |
| [preview-mvp-monitor.png](images/mvp/preview-mvp-monitor.png) | 监测预警 |
| [preview-mvp-users.png](images/mvp/preview-mvp-users.png) | 用户与权限 |

### AI / DJI

| 文件 | 内容 |
|---|---|
| [preview-mvp-ai-service.png](images/mvp/preview-mvp-ai-service.png) | AI 服务 |
| [preview-mvp-ai-service-demo.png](images/mvp/preview-mvp-ai-service-demo.png) | AI 在线检测 |
| [preview-mvp-dji-bridge.png](images/mvp/preview-mvp-dji-bridge.png) | DJI 接入 |
| [preview-mvp-dji-bridge-demo.png](images/mvp/preview-mvp-dji-bridge-demo.png) | DJI 事件/媒体演示 |

---

## 5. 维护约定

- 只保留当前版本截图与文档；
- 新增页面时同步更新路由、菜单、本文档和截图；
- 不再保留历史设计原型、旧版大屏截图或废弃页面说明。
