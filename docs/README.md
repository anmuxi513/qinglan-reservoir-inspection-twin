# 文档中心 · 索引与阅读指南

> 系统：水利工程智能巡检与数字孪生平台（暂定名，LOGO 未定）
> 目录：docs/ ｜ 版本 V1.5 ｜ 日期 2026-10-21 ｜ 维护：文档工程师 ｜ 状态：与可运行 MVP + 生产化增强同步

## 0. 一页纸结论

1. 本目录含 **14 份中文 Markdown 文档（合计 12,451 行）** 与 **20 张 MVP/生产化实测截图**，覆盖「需求 → 专项方案 → 系统设计 → 模块/权限 → 技术选型 → 实现手册 → 生产化增强」全链路。
2. 评审只需读 4 份：**01（需求与指标）+ 04（验收口径）+ 12（MVP 现状）+ design/preview 截图**；技术评审加 05/08/09；开发落地看 08/09/10/12 与 web/、server/ 代码。
3. 文档编号 01-14 固定，新增顺延；整套版本 V1.5，单篇版本见各文档头；统一 UTF-8 无 BOM，每篇结尾附「假设与待确认事项」。
4. 目录已按行业习惯归位：文档 docs/、设计 design/、前端 web/、后端 server/、算法 ai/、数据 data/、部署 deploy/、脚本 scripts/、测试 tests/。旧的根级前端/后端/原型目录与预览图路径已全量清零。

## 1. 文档索引（01-13）

| 编号 | 文件 | 内容 | 适合读者 | 行数 |
|---|---|---|---|---|
| 01 | [01-产品需求文档-PRD.md](01-产品需求文档-PRD.md) | 产品定位、90% 指标拆解、角色与场景、功能架构、页面清单 P-01~P-36、数据与技术架构、实施计划、预算、风险、验收标准 | 甲方、领导、产品、研发、商务 | 1,754 |
| 02 | [02-病害智能识别专项方案.md](02-病害智能识别专项方案.md) | 病害分类体系（9 类）、采集规范、标注与数据集、算法链路、精度保障四道防线、达标路径、实施计划 | 算法、技术负责人、评审专家 | 674 |
| 03 | [03-数字孪生平台专项方案.md](03-数字孪生平台专项方案.md) | 12 地标清单与建模规范、倾斜摄影/BIM/点云/白模产线、三维交互、数据挂接、性能优化、建模工作量 | 三维/前端、技术负责人 | 675 |
| 04 | [04-识别精度指标与验收方案.md](04-识别精度指标与验收方案.md) | 90% 口径拆解、指标公式矩阵、冻结测试集与盲测流程、判据、报告模板、合同条款建议、持续监控 | 甲方验收人、商务、算法、产品 | 362 |
| 05 | [05-系统总体设计-架构与技术选型.md](05-系统总体设计-架构与技术选型.md) | 分层架构、技术栈、Cesium+Three 双引擎前端、后端模块、AI 服务、数据架构、部署、安全、性能、实施 | 技术负责人、架构师、研发 | 1,316 |
| 06 | [06-无人机巡检与病害识别技术方案.md](06-无人机巡检与病害识别技术方案.md) | 大疆机型/载荷、土石坝航线、DJI 上云 API、AI 识别与裂缝量化、像素→三维落点、POC 与验收 | 无人机/AI/测绘工程师 | 1,193 |
| 07 | [07-三维孪生与炫酷渲染技术方案.md](07-三维孪生与炫酷渲染技术方案.md) | 双引擎架构、资产管线、病害贴花/脉冲/剖切/VR、性能预算与降级、关键代码、测试方法 | 三维/前端工程师 | 979 |
| 08 | [08-接口与数据模型设计.md](08-接口与数据模型设计.md) | 领域模型、24 张表 DDL、62 个 REST API、WebSocket/MQTT、DJI 字段映射、AI 结果 Schema、三维落点与坐标转换 | 后端/数据工程师 | 904 |
| 09 | [09-功能模块详细设计.md](09-功能模块详细设计.md) | 14 个模块逐一设计（目标/角色/页面/功能点/状态机/接口/数据/权限/异常/验收）、主链路 11 步、13 个领域事件、交付批次 | 产品、研发、测试 | 1,944 |
| 10 | [10-用户、组织与权限设计.md](10-用户、组织与权限设计.md) | 五级组织、8 类角色、RBAC + 五档数据范围、权限矩阵、登录/SSO、sys_* 表 DDL、42 个接口、演示账号 | 后端、实施、甲方管理员 | 1,121 |
| 11 | [11-技术选型说明.md](11-技术选型说明.md) | 候选技术对比、8 维加权评分、版本锁定矩阵、许可与 TCO、信创适配、PoC 验证、替换路径 | 架构、采购、法务 | 1,025 |
| 12 | [12-MVP实现说明与运行手册.md](12-MVP实现说明与运行手册.md) | MVP 范围、代码结构、启动方式、演示账号、21 个接口、MVP 与正式设计差异、实测记录与截图 | 开发、实施、评审 | 192 |
| 13 | [13-生产化增强说明.md](13-生产化增强说明.md) | 真实数据库持久化（H2/MySQL）、真实 OpenCV 检测、Cesium+3D Tiles、RBAC 强制、DJI 桥接、实测边界 | 技术负责人、后端/AI/三维、实施 | 169 |
| 14 | [14-前端视觉规范.md](14-前端视觉规范.md) | 通透烟玻璃 + 参考后台壳层：HuDialog、面包屑、标签页、暗色主题与多级后台 | 产品、UI/前端、实施 | 133 |
| — | **合计 14 份** | 设计 + 实现 + 生产化 + 视觉规范 | — | **12,451** |

> 行数为 Markdown 行统计（截至 2026-10-21），随文档更新可能变动；以文件实际内容为准。

## 2. 建议阅读路径

| 读者 | 建议顺序 | 重点 | 预计用时 |
|---|---|---|---|
| 领导 / 甲方决策 | 01 §0/2/4 → 04 §2/3/7 → 12 §1/§6 → [design/preview](../design/preview/) 截图 | 指标口径（准确率/召回率 ≥90%）、一期范围与边界、MVP 现状与验收口径 | 约 30 分钟 |
| 业务部门（工管/防办/巡查） | 01 §3/5/6 → 09 的 M04-M10 → 10 §8 | 场景剧本、巡检任务/识别复核/病害工单/监测告警流程、角色分工 | 约 60 分钟 |
| 技术 / 架构 | 05 → 06 → 07 → 08 → 09 → 11 → 12 | 架构与非功能约束、双引擎与落点、接口/表契约、模块边界、选型依据 | 约 2.5 小时 |
| 商务 / 招投标 | 01 §1/9/10 → 04 §7 → 11 §7/§9 → 12 §6 | 报价范围与交付物、验收与扣款条款、许可与 TCO、MVP 可演示边界 | 约 40 分钟 |
| 开发 / 实施 | 12 → 08 → 09 → 10 → [web/](../web/) 与 [server/](../server/) → [design/prototype](../design/prototype/) | 环境启动、接口契约、表与权限码、权限矩阵、前端路由与页面 | 约 1.5 小时 |

> 时间充裕时按 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10 → 11 → 12 顺序通读；每篇先看文档头与结论先行章节。

## 3. 图片资源（docs/images/）

### 3.1 mvp/（MVP/生产化实测截图，20 张）

| 文件 | 页面 | 对应文档 | 说明 |
|---|---|---|---|
| [preview-mvp-dashboard.png](images/mvp/preview-mvp-dashboard.png) | 数字孪生大屏 | 01 §5.1、09 M11 | 6 项 KPI + 三模式 + 场景控制卡 + 图层/复位/全屏 |
| [preview-mvp-dashboard-cesium.png](images/mvp/preview-mvp-dashboard-cesium.png) | 大屏 · Cesium 模式 | 14 §2/§7 | 三模式切换、通透玻璃卡片 |
| [preview-mvp-dashboard-vr.png](images/mvp/preview-mvp-dashboard-vr.png) | 大屏 · 720° 模式 | 14 §2/§7 | 高亮场景下的烟玻璃可读性 |
| [preview-mvp-twin.png](images/mvp/preview-mvp-twin.png) | 三维孪生 | 01 §5.2、07、09 M03/M08 | Three.js 程序化土石坝、12 地标、病害标记、扫描/热红外/VR |
| [preview-mvp-inspection.png](images/mvp/preview-mvp-inspection.png) | 智能巡检 | 01 §5.3/5.4、09 M05/M06 | 任务列表 + 影像上传 + 真实/回退 AI 识别 |
| [preview-mvp-inspection-dark.png](images/mvp/preview-mvp-inspection-dark.png) | 后台暗色模式 | 14 §5 | 蓝色顶栏 + 暗色侧栏/内容/表格 |
| [preview-mvp-inspection-settings.png](images/mvp/preview-mvp-inspection-settings.png) | 后台系统设置弹窗 | 14 §5/§7 | 主题切换、刷新间隔、版本 |
| [preview-mvp-inspection-settings-dark.png](images/mvp/preview-mvp-inspection-settings-dark.png) | 后台系统设置弹窗 · 暗色 | 14 §5/§7 | 暗色标题条与表单 |
| [preview-mvp-inspection-profile.png](images/mvp/preview-mvp-inspection-profile.png) | 后台账号信息弹窗 | 14 §5/§7 | 姓名/账号/角色/部门 |
| [preview-mvp-defects.png](images/mvp/preview-mvp-defects.png) | 病害管理 | 01 §5.5、09 M07 | 病害台账、复核、三维落点入口 |
| [preview-mvp-monitor.png](images/mvp/preview-mvp-monitor.png) | 监测预警 | 01 §5.6、09 M10 | 告警列表、确认处置、趋势 |
| [preview-mvp-users.png](images/mvp/preview-mvp-users.png) | 用户与权限 | 10、09 M01 | 用户列表、启停、角色展示 |
| [preview-mvp-cesium.png](images/mvp/preview-mvp-cesium.png) | Cesium 实景 | 07、13 §5 | CesiumJS + 3D Tiles 1.1、坝体/溢洪道、8 个病害点位 |
| [preview-mvp-cesium-globe.png](images/mvp/preview-mvp-cesium-globe.png) | Cesium 全球地球 | 13 §9 | 离线 NaturalEarthII 全球底图 + 中国区工程点 |
| [preview-mvp-vr.png](images/mvp/preview-mvp-vr.png) | 720° 全景漫游 | 13 §9 | 桌面单屏全景、拖拽/滚轮/自动旋转、热点、可选 Cardboard 分屏 |
| [preview-mvp-inspection-detail.png](images/mvp/preview-mvp-inspection-detail.png) | 真实 AI 识别详情 | 13 §4 | 上传真实裂缝 JPG，OpenCV 检出 CR/Ⅱ/0.97 |
| [preview-mvp-ai-service.png](images/mvp/preview-mvp-ai-service.png) | AI 服务页 | 13 §9.6 | 状态/模型注册表/在线测试入口 |
| [preview-mvp-ai-service-demo.png](images/mvp/preview-mvp-ai-service-demo.png) | AI 服务识别结果 | 13 §9.6 | OpenCV 检出 CR 97%，bbox/尺寸 |
| [preview-mvp-dji-bridge.png](images/mvp/preview-mvp-dji-bridge.png) | DJI 接入页 | 13 §9.6 | 设备列表/事件流/模拟接入测试 |
| [preview-mvp-dji-bridge-demo.png](images/mvp/preview-mvp-dji-bridge-demo.png) | DJI 模拟媒体识别 | 13 §9.6 | taskId/mediaJobId/jobId/病害数 |

### 3.2 采集与使用规则

- 来源：由 [scripts/capture.mjs](../scripts/capture.mjs) 自动登录后无头抓取；画布 1920×1080，Windows 显示缩放会使内容区为 1904×985。平台已启用免登录演示（自动 admin），不再保留登录页截图。
- 用途：验收留痕、根 README 与汇报材料引用；**不替代设计原型**（设计稿见 [design/](../design/README.md)）。
- 命名：`preview-mvp-<page>.png`（小写、连字符、不带空格）；新增页面时同步补图并更新本表。
- 其他图片：原型评审截图在 [design/preview/](../design/preview/)（1920×1080，6 张），说明见 [design/README.md](../design/README.md)。

## 4. 版本、命名与维护约定

| 项 | 约定 |
|---|---|
| 文件命名 | `NN-主题.md`（NN 为两位编号 01-13）；图片 `preview-mvp-<page>.png`；不新增中文目录、不使用空格 |
| 文档头 | 每篇含文档名称、编号、版本、日期、撰写角色、状态（待评审/MVP 已跑通）、适用范围与关联文档 |
| 编码格式 | UTF-8 无 BOM、LF 换行；Markdown（GFM 表格 + mermaid）；代码块标注语言 |
| 版本 | 整套 V1.5；单篇 V1.x，修订记录写在文档头；MVP 相关以 12 与代码为准 |
| 变更顺序 | 契约/接口以 08 为准 → 09/10/12 同步 → 截图与索引更新；不先改实现后改契约 |
| 链接规则 | 文档内相对链接按 **docs/ 为基准** 书写；跨目录用 `../design/`、`../web/`；禁止再写已废弃的旧目录名（对照见 §6） |
| 行数与统计 | 本文索引行数由脚本统计后手填，更新文档后同步；截图尺寸与数量变化时更新 §3 |
| 废弃处理 | 不删除旧文档；标注「已废弃，替代文档为 xx」并保留编号，避免引用断裂 |

## 5. 顶层目录速查

| 目录 | 用途 | 入口 |
|---|---|---|
| [docs/](../docs/) | 01-13 设计/实现文档、MVP 截图（本文件） | 本文件 |
| [design/](../design/) | 设计资产：4 个离线 HTML 原型 + 6 张原型截图 | [design/README.md](../design/README.md) |
| [web/](../web/) | Vue3 + Vite5 + Element Plus + Three.js 前端（MVP） | [web/README.md](../web/README.md) |
| [server/](../server/) | Spring Boot 2.7 后端（MVP，端口 8080） | [server/README.md](../server/README.md) |
| [ai/](../ai/) | FastAPI 识别推理服务（MVP 确定性 mock，端口 8100，接口契约即真实模型契约） | [ai/README.md](../ai/README.md) |
| [data/（已实现：schema.sql/seed.sql）） | 待补齐 |
| [deploy/](../deploy/) | Docker Compose 编排、三个镜像 Dockerfile、Nginx 配置与离线部署说明 | [deploy/README.md](../deploy/README.md) |
| [scripts/](../scripts/) | 一键启动、构建、冒烟测试、截图脚本 | [scripts/README.md](../scripts/README.md) |
| [tests/](../tests/) | 端到端与性能测试脚本（规划/建设中） | 待补齐 |

## 6. 一致性说明

- 本轮已全量扫描 `docs/*.md` 与 `design/prototype/README.md`：旧的根级前端/后端目录名、根级原型目录、根级预览图路径，已统一替换为 `web/`、`server/`、`design/prototype/`、`design/preview/` 或 `docs/images/mvp/`；扫描脚本确认残留 0 处。
- 文档与实现不一致时：**接口/表/权限码以 08/09/10 为准，运行方式以 12 为准**；发现偏差先修文档再改代码（契约先行）。
- 设计原型（design/prototype）与实现（web/）的关系见 [design/README.md](../design/README.md)，两套截图不要混用。
