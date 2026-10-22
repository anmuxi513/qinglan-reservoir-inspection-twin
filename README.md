# 水利工程智能巡检与数字孪生平台（暂定名，LOGO 未定）
## 产品设计方案总览（交付物索引）

> **命名说明**：系统正式名称与 LOGO 尚未确定。本文档与界面暂用中性名「水利工程智能巡检与数字孪生平台」，不设置品牌标识；文档编号前缀 HC 仅为项目内部编号，不代表正式产品名。

> **一句话**：以「AI 病害识别 + 数字孪生一张图」为核心，让水利工程巡检从「人工看、纸质记」升级为「自动识、三维看、闭环管」。
>
> 版本 V2.1（设计文档 + 全栈平台 + 数据库/AI/Cesium/权限/DJI + 免登录/VR/全球地球）｜ 日期 2026-10-21 ｜ 状态：可运行、可演示、可继续生产化 ｜ 适用：水库、水闸、堤防、灌区渠道

---

## 0. 项目目录结构（行业命名）

```text
水利智能巡检/
├─ web/          前端：Vue3 + Vite5 + Element Plus + ECharts + Three.js + CesiumJS
│                大屏/巡检/病害/监测/用户/AI 服务/DJI 接入/Three 孪生/Cesium 实景/VR 漫游
├─ server/       后端：Spring Boot 2.7.18（JDK8），21 API，token+RBAC，H2/MySQL 持久化
├─ ai/           AI 服务：FastAPI（8100），OpenCV 真实检测 + mock 兜底，模型注册表
├─ integration/  接入：integration/dji（FastAPI 8101 桥接 + 模拟器）
├─ data/         数据库：MySQL 8 schema.sql + seed.sql + 校验脚本
├─ deploy/       部署：Docker Compose、Dockerfile、Nginx、环境变量模板
├─ design/       设计：design/prototype（4 个离线原型）、design/preview（原型截图）
├─ docs/         文档：01-14 + docs/images/mvp（20 张实测截图）
├─ scripts/      脚本：start-dev / build-all / smoke-test / reset-data / capture
├─ tests/        测试：接口冒烟 + RBAC 权限矩阵 + E2E 规划
├─ README.md
└─ .env.example  端口/数据库/AI 环境变量模板
```

**模块入口**：[web](web/) ｜ [server](server/) ｜ [ai](ai/) ｜ [integration/dji](integration/dji/) ｜ [data](data/) ｜ [deploy](deploy/) ｜ [design](design/) ｜ [docs](docs/) ｜ [scripts](scripts/) ｜ [tests](tests/)

每个目录下都有对应的 README，说明职责、启动方式与扩展点。

---

## 1. 这套材料回答了什么

用户的原始需求只有两条：

1. **病害识别要高精度：识别完成率 90%**；
2. **搭建数字孪生平台：地标三维建模展示 + 对应数据信息**。

本套材料把这两句话展开成一套**可评审、可报价、可实施、可验收**的产品方案：

| 原始需求 | 本方案的落地方式 |
|---|---|
| 病害识别 90% | 拆成「质量层（准确率/召回率 ≥90%）+ 任务层（任务完成率 ≥95%）+ 价值层（闭环率 ≥90%）」三层可盲测指标，配套独立测试集、验收流程与合同条款建议（PRD 2.3 / 文档 04） |
| 数字孪生平台 | 12 个地标建模规范（倾斜摄影 + BIM + 点云 + 白模四条产线）、数据挂接模型、三维交互、性能指标与建模工作量（PRD 5.2 / 文档 03） |
| 「设计出来这个产品」 | 产品定位、用户角色、场景剧本、功能架构、页面清单、数据/技术架构、实施计划、预算、风险、验收标准（PRD 全文 + 高保真原型） |
| 系统怎么实现 | 总体架构、技术选型、前后端/三维/AI 模块、接口与数据模型、部署与安全、无人机→识别→三维联动技术方案（文档 05-08） |

---

## 2. 交付物清单

| 文件 | 内容 | 适合谁看 |
|---|---|---|
| [docs/01-产品需求文档-PRD.md](docs/01-产品需求文档-PRD.md) | 产品定位、目标与指标、用户场景、功能架构、核心模块需求、信息架构与页面清单、数据架构、技术架构、实施计划、预算、风险、验收标准 | 甲方、领导、产品/研发/商务 |
| [docs/02-病害智能识别专项方案.md](docs/02-病害智能识别专项方案.md) | 病害分类体系（9 类）、采集规范、标注与数据集、算法链路、精度保障四道防线、达标路径、功能页面、实施计划 | 算法、技术负责人、评审专家 |
| [docs/03-数字孪生平台专项方案.md](docs/03-数字孪生平台专项方案.md) | 地标清单与建模规范、倾斜摄影/BIM/点云/白模产线、三维交互、数据挂接、性能优化、可视化、建模工作量、风险 | 三维/前端、技术负责人 |
| [docs/04-识别精度指标与验收方案.md](docs/04-识别精度指标与验收方案.md) | 90% 口径拆解、指标公式矩阵、测试集构建、盲测流程、判据、报告模板、合同验收条款建议、持续监控 | 甲方验收人、商务、算法、产品 |
| [docs/05-系统总体设计-架构与技术选型.md](docs/05-系统总体设计-架构与技术选型.md) | 总体架构、技术栈、双引擎前端、后端模块、AI 服务、数据架构、部署、安全、性能、实施计划 | 技术负责人、架构师、研发 |
| [docs/06-无人机巡检与病害识别技术方案.md](docs/06-无人机巡检与病害识别技术方案.md) | 大疆机型/载荷、土石坝航线、DJI 上云 API、AI 识别、裂缝量化、像素→三维落点、POC 与验收 | 无人机/AI/测绘工程师 |
| [docs/07-三维孪生与炫酷渲染技术方案.md](docs/07-三维孪生与炫酷渲染技术方案.md) | Cesium+Three.js 双引擎、精细模型管线、病害贴花与特效、VR/WebXR、性能预算、关键代码 | 三维/前端工程师 |
| [docs/08-接口与数据模型设计.md](docs/08-接口与数据模型设计.md) | 领域模型与 DDL、REST/WS/MQTT 接口、DJI 字段映射、AI 结果 Schema、三维落点、坐标转换 | 后端/数据工程师 |
| [docs/09-功能模块详细设计.md](docs/09-功能模块详细设计.md) | 14 个模块逐一设计：页面、功能点、状态机、接口、数据实体、权限码、异常、验收；跨模块主链路与 13 个领域事件 | 产品/研发/测试 |
| [docs/10-用户、组织与权限设计.md](docs/10-用户、组织与权限设计.md) | 五级组织、8 类角色、RBAC+五档数据范围、权限矩阵、登录/SSO、sys_* 表 DDL、42 个接口、演示账号 | 后端/实施/甲方管理员 |
| [docs/11-技术选型说明.md](docs/11-技术选型说明.md) | 候选对比、8 维加权评分、版本锁定矩阵、许可与 TCO、信创、PoC 验证、替换路径 | 架构/采购/法务 |
| [docs/12-MVP实现说明与运行手册.md](docs/12-MVP实现说明与运行手册.md) | 可运行 MVP 的范围、代码结构、启动方式、API 契约、实测记录与限制 | 开发/实施/评审 |
| [docs/13-生产化增强说明.md](docs/13-生产化增强说明.md) | 真实数据库、OpenCV 检测、Cesium 3D Tiles、RBAC、DJI 桥接与实测边界 | 技术负责人/研发/实施 |
| [docs/14-前端视觉规范.md](docs/14-前端视觉规范.md) | 通透烟玻璃 + sass-patrol 同款后台壳层：HuDialog、面包屑、标签页、暗色主题 | 产品/UI/前端 |
| [server/](server/) + [web/](web/) + [ai/](ai/) + [integration/dji/](integration/dji/) | 可运行全栈：Spring Boot 21 接口 + Vue3 七页面 + Three/Cesium 双三维 + FastAPI AI/DJI 桥接 | 开发/演示 |
| [design/prototype/index.html](design/prototype/index.html) | 离线高保真原型：大屏、三维地标详情、识别工作台、病害台账、监测预警、报表分析、系统管理 7 个页面，双击浏览器打开即可 | 甲方、领导、产品、前端 |
| [design/prototype/defect-linkage.html](design/prototype/defect-linkage.html) | 核心场景演示：无人机照片识别 → 病害三维联动 → 扫描特效 → VR 模拟 | 甲方、领导、产品 |
| [design/prototype/login.html](design/prototype/login.html) | 登录页：6 个演示账号一键填充、图形验证码、按角色跳转 | 甲方、领导、演示人员 |
| [design/prototype/user-admin.html](design/prototype/user-admin.html) | 用户与权限管理：用户/角色权限/组织架构/登录日志 4 个 Tab 可交互演示 | 甲方管理员、后端、实施 |
| [design/prototype/README.md](design/prototype/README.md) | 原型页面说明、演示账号与操作指引 | 演示人员 |

---

## 3. 5 分钟读懂产品

### 3.1 定位

面向**市县水利局、水库管理单位、灌区管理中心**的私有化平台。首期标杆工程为「青岚水库」（虚构中型水库：总库容 1.28 亿 m³、均质土坝坝高 46.8 m、3 孔溢洪道、输水洞、坝后电站）。

### 3.2 两个闭环（产品的骨架）

```mermaid
flowchart LR
  subgraph AI["闭环一：AI 识别"]
    A1["采集影像"] --> A2["AI 识别"] --> A3["人工复核"] --> A4["工单处置"] --> A5["复检归档"] --> A6["模型迭代"] --> A2
  end
  subgraph TWIN["闭环二：数字孪生"]
    B1["地标建模"] --> B2["数据挂接"] --> B3["告警定位"] --> B4["预演预案"] --> B5["决策留痕"] --> B1
  end
  A3 -. "病害三维落点" .-> B3
  B3 -. "巡检任务触发" .-> A1
```

### 3.3 功能架构

| 一级模块 | 核心能力 | 一期 |
|---|---|---|
| 数字孪生大屏 | 工程态势、水雨情、告警、病害统计、巡检进度、三模式与场景控制卡 | ✅ |
| 三维孪生（大屏嵌入） | 12 地标模型、扫描/热红外/图层、病害联动 | ✅ |
| 智能巡检 | 计划、任务、航线、影像库、AI 识别、复核 | ✅ |
| 病害管理 | 台账、一处一档、工单闭环、趋势 | ✅ |
| 监测预警 | 数据接入、阈值、分级告警、通知处置 | ✅ |
| 报表分析 | 巡检报告自动生成、统计报表、健康评价 | ✅ 基础版 |
| 系统管理 | 组织权限、工程档案、地标/模型、数据源、审计 | ✅ |
| 移动端 | 任务、采集、AI 初判、上报、消息 | ✅ |
| 四预 / VR / 多工程 | 预演预案、VR 全景+热点/模型 VR、县域复制 | 四预二期；VR 一期全景 PoC、二期模型 VR；多工程三期 |

### 3.4 「90%」到底怎么算

| 层级 | 指标 | 目标 |
|---|---|---|
| 质量层（核心） | 综合识别准确率、综合召回率 | 均 ≥ 90%（独立测试集盲测） |
| 质量层（分档） | 裂缝召回 ≥90%、渗漏召回 ≥85%、其余单类 ≥85% | 分档达标 |
| 质量层（定位/量化） | mAP@0.5 ≥0.90；IoU≥0.5 合格率 ≥90%；裂缝宽度：机载 ≤±0.5 mm（≥2 mm 裂缝），±0.2 mm 需 GSD≤0.3 mm/px 手持微距 | — |
| 任务层 | 有效影像完成识别并输出结论的比例 | ≥ 95% |
| 价值层 | 病害处置闭环率 ≥90%；人工复核工作量下降 ≥50% | — |

> 建议合同写「综合准确率与综合召回率均不低于 90%（独立测试集盲测）」，不要写无法举证的「识别完成率 90%」。详见 PRD 2.3 与文档 04。

### 3.5 实施节奏与预算

| 阶段 | 时间 | 目标 |
|---|---|---|
| 一期 MVP | M1-M3 | 单座水库核心场景上线试运行，裂缝召回 ≥85%、渗漏 ≥80%；VR 全景+热点 PoC |
| 二期达标 | M4-M6 | 全指标达标、四预基础版、模型 VR/六自由度、通过验收 |
| 三期扩展 | M7-M12 | 县域多工程、灌区/堤防、平台化 |

**预算参考**：单座中型水库一次性投入 **360-630 万元**（建议按 450-500 万立项），首年运维约合同额 15%/年。轻量版（倾斜摄影 + 白模、先做 4 类病害）约 280-380 万元。详见 PRD 9.4。

### 3.6 落地路径

1. **先确认 10 个问题**（PRD 12.3）：工程对象、已有系统接口、影像与样本、三维资料、部署/信创、预算工期、验收主体等。
2. **现场踏勘 + 数据摸底**：决定 AI 能否达标、三维怎么做、接口怎么接。
3. **一期先跑通「巡检—识别—复核—工单」闭环**，同时并行三维建模。
4. **二期用独立测试集盲测**，指标达标后验收；不达标按合同整改/扣款。
5. **三期复制到县域其他工程**，摊薄成本。

### 3.7 技术实现地图（系统设计摘要）

| 领域 | 选型 | 说明 |
|---|---|---|
| 三维大场景 | CesiumJS 1.129 + 3D Tiles | 地形/影像/倾斜摄影/点云，大范围流式加载 |
| 精细模型/特效/VR | Three.js r170 + WebXR | PBR、贴花、后处理、Bloom/描边/扫描、VR 头显 |
| 前端框架 | Vue3.4 + TypeScript + Vite5 + Pinia + Element Plus | 与现有前端沉淀一致 |
| 无人机 | DJI Mavic 3E/3T、M350 RTK + P1/H20T/L2、Dock 2/3；Pilot 2 + 上云 API + DJI Terra | 机手巡检 + 机场自动化双路线 |
| AI 识别 | FastAPI + PyTorch + YOLOv8-seg/RT-DETR + SAM 2 + TensorRT + Celery | GPU 异步推理，识别与业务解耦 |
| 后端 | Spring Boot 2.7.18 + Sa-Token + MyBatis-Plus | 模块化单体，JDK8，复用现有骨架 |
| 数据 | MySQL8 + Redis + MinIO + TDengine + RabbitMQ | 业务/缓存/对象存储/时序/消息 |
| 部署 | Docker Compose + Nginx + Prometheus/Grafana | 私有化离线部署，等保二级 |
| 病害联动 | 离线射线-网格求交 → defect_3d → 前端贴花/高亮/聚焦 | 落点误差：面域 ≤0.5m、精查+GCP ≤0.1m |
| 选型论证 | 独立文档《11-技术选型说明》 | 候选对比、加权评分、版本锁定、许可风险、信创与 PoC |
| VR / 全景 | Three.js + WebXR（Pico 4/Quest 3 浏览器） | 一期全景+热点 PoC；二期模型 VR/六自由度；VR 内不跑 Cesium |
| 用户与权限 | Sa-Token + RBAC + 五档数据范围（ALL/UNIT/DEPT/SELF/PROJECT） | 8 类角色、72 个权限位、登录/SSO、审计与字段脱敏 |

### 3.8 用户体系一页纸

| 角色 | 定位 | 默认数据范围 | 关键权限 |
|---|---|---|---|
| 超级管理员 | 平台配置与账号安全 | 全部数据 | 系统配置、用户/角色、模型发布审批 |
| 单位管理员 | 本单位人与组织 | 本单位 | 用户管理、组织调整、工程授权 |
| 工程管理员（技术负责人） | 业务复核与闭环 | 指定工程 | 复核、改类、派单、报告、阈值确认 |
| 巡检员（含飞手） | 现场采集与初判 | 本人任务 | 任务执行、影像上传、病害上报 |
| 值班调度员 | 汛期值守与告警处置 | 本单位 | 告警确认/解除、三维定位、四预 |
| 单位领导 | 决策与汇报 | 本单位/多工程 | 大屏、报表、健康评价（只读） |
| 算法工程师 | 模型与指标 | 全部工程（只读业务） | 数据集、模型版本、灰度发布、指标看板 |
| 只读专家/访客 | 评审与鉴定 | 指定工程 | 只读台账、影像、三维与报告，禁止导出敏感坐标 |

- **数据范围五档**：ALL（全部）/ UNIT（本单位）/ DEPT（本部门）/ SELF（本人）/ PROJECT（指定工程），最终可见范围取「角色范围 ∩ 工程授权 ∩ 数据归属」。
- **演示账号**：admin/admin123、manager/demo123、inspector/demo123、duty/demo123、leader/demo123、expert/demo123；登录页一键填充，按角色跳转不同首页。
- 完整组织模型、权限码、DDL、接口与测试用例见《10-用户、组织与权限设计》。

---

## 4. 建议阅读顺序

| 角色 | 建议路径 | 时间 |
|---|---|---|
| 领导/甲方 | 本 README → PRD 0.1 / 2.3 / 4.1 / 9 / 10 → 原型演示 | 20 分钟 |
| 业务部门 | PRD 1.2 / 3 / 5 / 6 → 原型 | 45 分钟 |
| 技术/算法 | PRD 2.3 / 7 / 8 → 02 / 03 / 04 → 05 / 06 / 07 / 08 / 09 / 10 → 11（版本锁定与许可） | 200 分钟 |
| 管理员/实施 | 10 → design/prototype/login.html → design/prototype/user-admin.html → 运行 scripts/start-dev.ps1 | 60 分钟 |
| 开发/联调 | docs/12 → server/README.md → web/README.md → docs/08 | 90 分钟 |
| 商务/招投标 | README 3.5 → PRD 1.3 / 1.4 / 9.4 / 9.7 / 10 → 04 第 7 章 | 30 分钟 |

---

## 5. 关键决策与边界（评审重点）

1. **不做「一句话 90%」**：拆成可盲测的质量/任务/价值三层指标，测试集独立冻结、关键类别分档、置信区间下限判定。
2. **一期不承诺全类别 90%**：一期裂缝召回 85%、渗漏 80% 左右并跑通闭环，二期盲测达标；样本不足时需联合采集 6 周以上。
3. **数字孪生一期只做 12 个地标**：关键地标 BIM LOD300 + 倾斜摄影 3-5 cm，其余白模兜底；不做全测区精细建模的大而全承诺。
4. **不自研专业模型**：洪水演进、结构安全反演不做，预留接口；四预一期只做阈值告警 + 三维可视化，二期做简化预演。
5. **私有化交付、单工程快速上线**：4-8 周见效果，6 个月达标验收；县域复制是三期目标。

---

## 6. 原型怎么看

1. 双击 design/prototype/index.html（综合后台）、design/prototype/defect-linkage.html（无人机识别→三维联动）、design/prototype/login.html（登录）、design/prototype/user-admin.html（用户与权限），无需联网、无需安装。
2. 后台左侧导航仅保留 4 个业务分组：巡检业务 / 监测与告警 / 智能服务 / 系统管理；数字孪生大屏从顶栏进入，三维、Cesium、720° 已迁移为大屏三模式与场景控制卡。
3. 大屏可鼠标移动看视差、点击地标查看数据；识别工作台可点击结果联动检测框、执行复核；表格行可打开病害详情。
4. defect-linkage.html 演示「点击病害列表/三维热点 → 无人机照片+检测框+三维落点 → 扫描巡检与 VR 模拟」，是本次需求的主场景。
5. login.html 用 6 个演示账号体验「按角色进入不同首页」；user-admin.html 演示用户/角色权限/组织/登录日志 4 个 Tab。
6. 原型数据为模拟数据（青岚水库），仅用于设计评审，不作为最终前端实现。

---

## 7. 可运行平台（MVP + 生产化增强）

| 部分 | 实现 | 入口 |
|---|---|---|
| 前端 | Vue3 + Vite5 + Element Plus + ECharts，数字孪生大屏 + 后台 + 双三维 + 720° 全景 | web/，5173 |
| 后端 | Spring Boot 2.7.18（JDK8），21 API，token + RBAC，文件上传 | server/，8080 |
| 三维 | Three.js 程序化土石坝（/twin）；CesiumJS + 3D Tiles 1.1 + 离线全球底图（/cesium） | web/src/twin、web/public/tiles |
| VR | 大屏 720° 全景模式：拖拽/滚轮/自动旋转/热点/全屏；可选 Cardboard 分屏 | /embed/vr?embed=1 |
| AI | FastAPI（8100）OpenCV 真实检测，失败回退 mock；server 默认远程调用 | ai/，/docs |
| 数据库 | 默认 H2 文件库（重启不丢）；mysql profile 接 MySQL 8 | server/data、data/ |
| 权限 | 后端接口强制 + 前端菜单/路由/按钮三级控制（6 角色） | web/src/utils/permission.js |
| AI 页面 | /ai-service：服务状态、模型注册表、在线识别测试 | web/src/views/AiServiceView.vue |
| DJI 页面 | /dji-bridge：设备列表、事件流、模拟上线/媒体识别 | web/src/views/DjiBridgeView.vue |
| DJI 桥接 | 服务（8101）：设备/事件/媒体/触发识别 + 模拟器 | integration/dji/ |
| 部署 | Docker Compose（mysql/redis/minio/ai/server/web/nginx） | deploy/ |
| 免登录 | 演示模式关闭登录/权限校验（后端 AUTH_ENABLED=false），前端直接注入演示管理员；无数据自动使用 mock | 自动 |
| 鉴权 | 当前演示模式关闭（生产设 AUTH_ENABLED=true 恢复 Bearer + 6 角色矩阵） | - |

**启动（推荐）：**

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检
.\scripts\start-dev.ps1          # 自动起 AI(8100)+server(8080)+web(5173)
# 打开 http://localhost:5173
```

**其他命令：**

```powershell
.\scripts\reset-data.ps1         # 重置 H2 演示数据（停止 server 后清库，重启写种子）
.\scripts\build-all.ps1          # 构建 server jar + web dist
.\scripts\smoke-test.ps1         # 健康/登录/8 个核心接口（PASS=10）
.\tests\rbac-test.ps1            # 6 角色越权矩阵（PASS=12）
cd ai; python selftest.py         # AI 13 项自检
cd data; python check_sql.py      # MySQL schema/seed 校验
cd deploy; docker compose --env-file .env.example config -q
```

MySQL 模式：先启动 MySQL（deploy 内 compose 的 mysql 服务），再在 server 下设置 MYSQL_HOST/PORT/DB/USER/PASSWORD 并用 `--spring.profiles.active=mysql` 启动。AI 服务：`cd ai; python main.py`（或 `ai/start-ai.ps1`）。DJI 桥接：`integration/dji/start-dji.ps1`。

**已实现主链路**：自动登录（免登录）→ 大屏（KPI/水雨情/告警/场景控制卡）→ 新建巡检任务 → 上传真实 JPG → OpenCV 识别（进度轮询）→ 病害台账/复核/工单 → Three.js/Cesium/VR 联动；用户启停、告警确认、角色越权拦截均可用。已用无头浏览器审计 7 个后台页面 + 3 个嵌入页：接口失败/控制台错误均为 0。

**演示账号**：admin/admin123（超管）、manager/demo123（工程管理员）、inspector/demo123（巡检员）、duty/demo123（值班）、leader/demo123（领导）、expert/demo123（只读专家）。

**当前真实边界**：OpenCV 是传统 CV 基线，不是训练好的深度学习模型（精度不等同 docs/04 验收口径）；Cesium 使用离线 NaturalEarthII 低分辨率全球底图 + 自生成简化 tileset，未接实景倾斜摄影/高精地形；VR 默认使用 CC0 照片全景（可替换现场实拍），无头显时可选 Cardboard 分屏，WebXR 需支持的头显/浏览器；DJI 为模拟器 + 真实 API 配置位；数据库全量刷新适合单工程小数据；上传落本地盘；当前登录/权限校验已按演示要求暂时关闭（AUTH_ENABLED=false），后端接口不校验 token；组织/数据范围权限未启用。详见 [docs/13-生产化增强说明.md](docs/13-生产化增强说明.md)。

![大屏（免登录）](docs/images/mvp/preview-mvp-dashboard.png)
![Three.js 三维孪生](docs/images/mvp/preview-mvp-twin.png)
![Cesium 实景](docs/images/mvp/preview-mvp-cesium.png)
![Cesium 全球地球](docs/images/mvp/preview-mvp-cesium-globe.png)
![VR 全景分屏](docs/images/mvp/preview-mvp-vr.png)
![AI 服务模块](docs/images/mvp/preview-mvp-ai-service-demo.png)
![DJI 接入模块](docs/images/mvp/preview-mvp-dji-bridge-demo.png)

---

## 8. 下一步建议（生产上线前）

1. **真实模型**：用现场样本训练/采购 YOLOv8-seg/RT-DETR 权重，按 docs/04 冻结测试集盲测，替换 OpenCV 基线。
2. **DJI 实机**：接真实机场/AppKey/上云 API，打通 MQTT、媒体 STS、直播转流，替换 integration/dji 模拟器。
3. **实景三维**：DJI Terra 倾斜摄影生成 B3DM/3D Tiles + 本地 quantized-mesh 地形与 DOM 影像，替换演示 tileset。
4. **数据与部署**：MySQL 行级 upsert/单写实例、MinIO 对象存储、Redis 缓存、多实例与备份监控。
5. **权限与安全**：组织/五档数据范围、SSO、审计日志、字段脱敏、HTTPS 与网关限流。
6. **评审与投标**：以 PRD 为技术标主体，02/03 为专项附件，04 为验收条款，05-10 为系统设计，11 为选型依据，13 为生产化增强说明。

---

> 本套材料为产品设计方案 V2.1（产品设计 + 系统设计 + 全模块与用户体系 + 技术选型 + 全栈平台 + 生产化增强 + 免登录/VR/全球地球），所有金额、工期、指标均为基于行业经验的估算/建议值，需结合现场踏勘、客户资料与合同谈判校准。政策与标准引用以最新正式文本为准。
