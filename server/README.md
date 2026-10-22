# 水利工程智能巡检与数字孪生平台 · MVP 后端

> 系统正式名称与 LOGO 待定，界面与文档统一使用中性名称。本文档中的"平台"指本仓库后端服务。

Spring Boot 2.7.18 + JDK8 + Maven 的 MVP 后端，严格实现前后端约定的 21 个接口。
数据存放在内存（ConcurrentHashMap + 种子数据），**不依赖数据库**，便于演示与联调；
生产环境按 README 末尾说明切换 MySQL/MyBatis-Plus。

## 1. 快速启动

环境：JDK 8+、Maven 3.6+（已在 JDK 1.8.0_502 + Maven 3.9.9 验证）。

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检\backend

# 方式一：脚本（推荐，首次会自动打包）
.\start-backend.ps1                 # 启动 jar，默认 8080
.\start-backend.ps1 -Build          # 强制重新打包后启动
.\start-backend.ps1 -Dev            # 用 mvn spring-boot:run 启动

# 方式二：手动
mvn -q -DskipTests package
java -Dfile.encoding=UTF-8 -jar target\hydro-inspect-backend.jar
```

- 端口：**8080**；健康检查：`GET http://localhost:8080/api/v1/health`
- 上传目录：`server/uploads`（启动时自动创建），通过 `/uploads/**` 静态访问
- 控制台/JSON 均为 UTF-8；Windows 下建议 `chcp 65001`

## 2. 统一响应与鉴权

```json
{ "code": 0, "msg": "success", "data": {} }
```

- 成功 `code = 0`；失败 `code != 0`（401 未登录、404 资源不存在、400 参数错误、500 服务异常）。
- 业务失败统一返回 HTTP 200 + 非 0 code（前端按 code 判断），与前后端契约一致。
- 登录后返回 token，后续请求加请求头：`Authorization: Bearer <token>`。
- 白名单：`POST /api/v1/auth/login`、`GET /api/v1/health`、`/uploads/**`、`/error`。
- CORS 允许 `http://localhost:5173`、`http://127.0.0.1:5173`。

## 3. 演示账号

| 账号 | 密码 | 姓名 | 角色 | 部门 |
| --- | --- | --- | --- | --- |
| admin | admin123 | 王超管 | SUPER_ADMIN 超级管理员 | 综合办公室 |
| manager | demo123 | 陈工 | PROJECT_ADMIN 工程管理员 | 工程技术科 |
| inspector | demo123 | 张巡检 | INSPECTOR 巡检员 | 无人机巡检班 |
| duty | demo123 | 李值班 | DUTY_DISPATCHER 值班调度员 | 防汛调度科 |
| leader | demo123 | 赵主任 | UNIT_LEADER 单位领导 | 单位领导 |
| expert | demo123 | 孙专家 | READONLY_EXPERT 只读专家 | 外部专家 |

## 3.1 可选远程 AI（默认关闭）

`ai.remote.enabled` 默认 **false**，此时使用内置 mock，**没有 AI 服务也能运行**。置为 true 后，每张影像先调用 `POST {ai.remote.base-url}/v1/infer`：

```yaml
ai:
  remote:
    enabled: ${AI_REMOTE_ENABLED:false}
    base-url: ${AI_REMOTE_BASE_URL:http://localhost:8100}
```

- 请求体：`{taskId, taskCode, image:{id,name,url}, index, project}`
- 响应：`{"defects":[...]}` 或裸数组，元素字段与本地 Defect 一致（category/level/confidence/part/station/size/geo/aiAdvice）
- 连接超时 1.5s、读取超时 4s；任何异常/超时仅该图回退本地 mock，并打印 WARN 日志，任务不失败
- 本地验证：`python deploy/dev/mock-ai.py` 后以 `AI_REMOTE_ENABLED=true` 启动本服务（详见 deploy/README.md）

## 3.2 数据持久化（H2 默认 / MySQL 可选）

**默认（无 Docker）**：H2 文件库，启动即在 `server/data/` 下建库建表并写入种子，重启后数据保留。

```powershell
cd server
java -jar target\hydro-inspect-backend.jar            # 默认 H2
```

- JDBC URL：`jdbc:h2:file:./data/hydro-inspect;MODE=MySQL;DATABASE_TO_LOWER=TRUE;AUTO_SERVER=TRUE`
- 数据文件：`server/data/hydro-inspect.mv.db`（相对启动目录）；建表脚本：`src/main/resources/db/schema-h2.sql`
- 重置演示数据：停止服务后删除 `server/data/` 再启动（会重新写入种子）
- 关闭持久化（纯内存模式）：`--persistence.enabled=false`

**MySQL 8（生产/联调）**：

```powershell
cd server
$env:MYSQL_HOST="127.0.0.1"; $env:MYSQL_PORT="3306"; $env:MYSQL_DB="hydro_inspect"
$env:MYSQL_USER="hydro"; $env:MYSQL_PASSWORD="hydro_pass_2026"
java -jar target\hydro-inspect-backend.jar --spring.profiles.active=mysql
```

- 配置：`src/main/resources/application-mysql.yml`；建表脚本：`src/main/resources/db/schema-mysql.sql`（与 `data/schema.sql` 对齐，`CREATE TABLE IF NOT EXISTS` 可重复执行）
- 首次空库：自动建表并写入与内存版一致的种子（project 1 / landmark 12 / task 3 / image 5 / defect 8 / geo 8 / alarm 3 / workOrder 2 / sys_user 6）
- 已有 `data/schema.sql + seed.sql` 初始化的库：直接加载现有数据，不重复初始化
- 验证 SQL：

```sql
SELECT COUNT(*) AS tasks FROM inspection_task;
SELECT id, code, name, status, image_count, defect_count FROM inspection_task ORDER BY id;
SELECT COUNT(*) AS defects FROM defect;
SELECT COUNT(*) AS geos FROM defect_geo3d;
SELECT id, username, status FROM sys_user ORDER BY id;
```

**持久化机制**：启动 `ApplicationReadyEvent` 时 loadAll（空库则写种子）；写请求结束由 `PersistenceInterceptor` 全量刷新；AI 异步写入由 `@Scheduled`（默认 3s）兜底；`@PreDestroy` 关停前再刷一次。全量刷新在单事务内执行 `DELETE + INSERT`（单工程数据量小，简单可靠）；加载时按关系重算任务影像/病害计数，并把「任务 RUNNING 但无运行中 job」的残留状态纠正为 REVIEWING。表：project / landmark / inspection_task / image / ai_job / defect / defect_geo3d / alarm / work_order / sys_user。

## 4. 接口清单（21 个）

| # | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| 1 | POST | /api/v1/auth/login | 登录 `{username,password}` → `{token,user}` |
| 2 | GET | /api/v1/auth/user-info | 当前用户 |
| 3 | POST | /api/v1/auth/logout | 退出，data=true |
| 4 | GET | /api/v1/dashboard/overview | 驾驶舱总览（工程/水情/统计/类别/趋势/告警） |
| 5 | GET | /api/v1/landmarks | 12 个地标 |
| 6 | GET | /api/v1/tasks | 巡检任务列表 |
| 7 | POST | /api/v1/tasks | 创建任务 `{name,type,assignee,planDate}` |
| 8 | GET | /api/v1/tasks/{id} | 任务详情 `{task,images,defects}` |
| 9 | POST | /api/v1/tasks/{id}/images | 上传影像 multipart 字段 `files` |
| 10 | POST | /api/v1/tasks/{id}/recognize | 触发 mock AI，返回 `{jobId,status,total}` |
| 11 | GET | /api/v1/ai/jobs/{jobId} | 识别任务进度 `{id,status,progress,total,done,defectCount}` |
| 12 | GET | /api/v1/defects?status=&category=&level=&page=1&size=20 | 病害分页 |
| 13 | GET | /api/v1/defects/{id} | 病害详情 |
| 14 | POST | /api/v1/defects/{id}/review | 复核 `{action:"CONFIRM"|"REJECT",category?,level?}` |
| 15 | GET | /api/v1/defects/geo | 三维落点列表（含 enu/normal/decal） |
| 16 | GET | /api/v1/alarms | 告警列表 |
| 17 | POST | /api/v1/alarms/{id}/ack | 确认告警 |
| 18 | GET | /api/v1/users | 用户列表 |
| 19 | PUT | /api/v1/users/{id}/status | 启停 `{status:0|1}` |
| 20 | POST | /api/v1/workorders | 从病害建工单 `{defectId,assignee,deadline}` |
| 21 | GET | /api/v1/workorders | 工单列表 |

### 字段约定

- `defect`：`{id,code,category,level,status,confidence,part,station,size:{lengthMm,widthMm,areaM2},foundTime,imageId,imageUrl,landmarkId,aiAdvice,geo:{lon,lat,elev,enu:[x,y,z],normal:[x,y,z],decal:{width,height,rotation}}}`
- `category`：CR 裂缝、SP 渗漏/渗水、CS 剥落/露筋、SL 护坡塌陷/冲沟、MS 金属结构锈蚀、JT 止水失效、BI 生物侵害、DF 形变位移
- `level`：Ⅰ/Ⅱ/Ⅲ/Ⅳ，同时提供 `levelValue` 1-4（便于图表映射）
- `status`（病害）：PENDING_REVIEW / TODO / PROCESSING / CLOSED
- `task.status`：PENDING / RUNNING / REVIEWING / DONE
- `alarm.level`：BLUE/YELLOW/ORANGE/RED，同时提供 `levelName`（蓝/黄/橙/红）
- **单位口径**：`dashboard.project.totalCapacity` 与 `water.capacity` 均为**亿 m³**（1.28 / 1.19），与前端显示一致；其他接口不含容量字段
- 为方便演示，接口在契约字段之外附带少量展示字段（如 `categoryName`、`statusName`、`levelValue`），不影响前端只取约定字段。

## 5. 种子数据

- 工程：青岚水库，总库容 1.28 亿 m³，坝高 46.8m、坝长 520m、正常蓄水位 132.60m、当前水位 132.42m
- 地标 12 个：主坝、副坝、溢洪道、溢洪道闸门、输水洞进口、输水洞出口、坝后电站、管理房、水文站、量水堰、坝顶道路、监测设施
- 病害 8 条：分布坝顶/上下游坝坡/坝脚/溢洪道/输水洞，含三维落点（ENU 原点为坝轴线 0+000 与坝顶交点，坐标围绕 lon 118.64127 / lat 30.21386）
- 告警 3 条（橙/黄/蓝），巡检任务 3 个（其中一个含 3 张示例影像），工单 2 个
- 示例影像为启动时生成的 SVG（`uploads/sample_*.svg`），离线可用

## 6. Mock AI 识别

`POST /api/v1/tasks/{id}/recognize` 创建 job，后台 `ScheduledExecutorService` 每 300ms 处理一张影像：

1. 进度 0→100，`done` 为已处理影像数，`defectCount` 为累计病害数；
2. 每张影像随机生成 1-3 条病害，类别按 CR/SP/CS/SL/MS/JT/BI 轮转，等级 Ⅰ-Ⅳ，置信度 0.72-0.97；
3. 病害写入内存并生成 geo3d（ENU 在 ±240m 坝轴、-46~14m 高程内分布，normal/decal 按部位生成），状态 PENDING_REVIEW；
4. 完成后 job 状态 `SUCCESS`（progress=100），任务状态改为 `REVIEWING`，影像状态改为 `RECOGNIZED`。

> 这是演示用 mock，不是真实模型。生产环境替换为 FastAPI + YOLOv8-seg/RT-DETR + TensorRT 推理服务，通过 RabbitMQ 异步回写（见 docs/06、08）。

**幂等与重跑**：同一任务重复调用 recognize 时会先清理上一轮 mock 生成的病害再重新生成（每次每影像仍只生成 1-3 条，不会累加）；若任务已有 RUNNING 中的识别任务，则直接返回该任务而不是并发再起一个。

## 7. 目录结构

```text
server/
├─ pom.xml
├─ start-backend.ps1
├─ uploads/                        # 上传文件（运行时生成）
└─ src/main/
   ├─ java/com/hydro/inspect/
   │  ├─ InspectApplication.java
   │  ├─ common/       ApiResponse、GlobalExceptionHandler
   │  ├─ config/       WebConfig（CORS/静态资源/拦截器）、AuthInterceptor
   │  ├─ controller/   Auth/Dashboard/Landmark/Task/Ai/Defect/Alarm/User/WorkOrder/Health
   │  ├─ model/        User/Project/Landmark/InspectTask/InspectImage/AiJob/Defect/Alarm/WorkOrder
   │  ├─ service/      Auth/Dashboard/Task/Defect/Ai/WorkOrder
   │  └─ store/        DataStore（内存仓库 + 种子数据）
   └─ resources/application.yml
```

## 8. 限制与生产切换

| 项 | MVP 现状 | 生产建议 |
| --- | --- | --- |
| 数据存储 | 默认 H2 文件库（server/data/），可选 MySQL 8 profile；重启不丢 | 生产建议 MySQL 8 + 连接池调优；多实例时改为主从/共享库 |
| 鉴权 | UUID token 存内存，无过期 | Sa-Token + Redis，过期/互踢/权限码 |
| 权限 | 仅登录校验，未做角色/数据范围 | RBAC + 数据范围拦截器（docs/10） |
| 文件 | 本地 uploads 目录 | MinIO 对象存储 + 预签名直传 |
| AI | mock 异步进度 | FastAPI + TensorRT 推理 + RabbitMQ |
| 时序 | 无 | TDengine（docs/08） |
| 接口文档 | README 表格 | springdoc-openapi / Knife4j |
| 幂等/审计 | 未实现 | 幂等键 + sys_operate_log（docs/08、10） |

## 9. 自测脚本与结果

服务启动后执行（Windows PowerShell 5.1，脚本已带 UTF-8 BOM）：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\selftest.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\contracttest.ps1
```

自测覆盖：6 个账号登录、未授权拦截（code=401）、overview、12 个地标、3 个任务（含 3 张示例影像）、创建任务、multipart 上传、mock AI（progress 0→100、SUCCESS）、病害分页/筛选/详情、三维落点、复核 CONFIRM、告警 ack、用户列表与启停、工单创建/列表、登出后 token 失效、静态 /uploads 访问、CORS 预检、404 错误码。

自测结论（2026-10-21）：21 个接口全部返回 code=0 或预期错误码；dashboard 统计 `defectTotal=8 / pendingReview=3 / taskTotal=3 / alarmUnread=2`；AI 任务 300ms/张推进并在结束置 SUCCESS。
