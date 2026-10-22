# DJI 接入桥接（integration/dji）

> 把大疆无人机/机场的设备事件与媒体，转换成平台平台 server 能理解的 REST 调用：**设备上线 → 媒体上传 → 触发识别**。
> 当前提供可运行的模拟器（无真实大疆硬件）；真实 DJI Cloud API 的接入点、MQTT 主题与配置位已在代码与本文预留。

## 1 定位与边界

| 维度 | 说明 |
| --- | --- |
| 职责 | DJI 上云 API / Pilot 2 / 机场与平台业务之间的适配层：设备状态、飞行任务事件、媒体落库、触发识别 |
| 上游 | 真实环境：DJI Cloud API MQTT/HTTP（机场/飞机）；当前：simulator.py 模拟设备 |
| 下游 | `server`（Spring Boot）：登录 → `POST /api/v1/tasks/{id}/images` → `POST /api/v1/tasks/{id}/recognize` |
| 已实现 | FastAPI 8101：health/devices/events/media、X-DJI-Token 鉴权、server 登录与上传、识别轮询、模拟器端到端 |
| 未实现 | 真实 DJI 硬件接入、MQTT 订阅、上云 API 签名校验、直播转流、HMS 告警落库；见第 5 节替换步骤 |
| 关联文档 | docs/06 第 6 章（数据回传与 DJI 上云 API）、docs/08 第 8 章（DJI 字段映射） |

## 2 目录结构

```text
integration/dji/
├─ main.py                 # FastAPI 桥接服务（8101）：设备/事件/媒体/鉴权/server 客户端
├─ simulator.py            # 无硬件端到端模拟器：上线→进度→上传→识别→AI 交叉验证
├─ start-dji.ps1           # Windows 一键启动（-Detached 后台 + 健康检查）
├─ requirements.txt
├─ config.example.env      # 环境变量模板（复制为 .env 或部署平台注入）
├─ README.md
└─ .gitignore
```

## 3 快速启动

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检\integration\dji
.\start-dji.ps1                 # 前台启动
.\start-dji.ps1 -Detached       # 后台启动并轮询 /health
.\start-dji.ps1 -Port 8102      # 换端口
```

也可手动：

```powershell
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8101
```

健康检查：

```powershell
Invoke-RestMethod http://127.0.0.1:8101/health
```

预期包含 `status":"UP`、`mode":"simulator`、`serverBase":"http://127.0.0.1:8080`、`mqtt` 配置位。

## 4 接口说明

除 `GET /health` 外，所有接口要求请求头 `X-DJI-Token: <DJI_BRIDGE_TOKEN>`。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /health | 健康检查 + 桥接模式/MQTT/server 配置 |
| GET | /v1/devices | 设备列表与在线状态（预置 Dock 2、M3D、M3TD、M350） |
| GET | /v1/events?limit=20 | 最近事件（内存保存 500 条） |
| POST | /v1/events | 设备事件：`device_online` / `device_offline` / `flight_task_progress` / `hms` |
| POST | /v1/media | `{imageUrl, taskId?, deviceSn?, triggerRecognize?}` → 拉图 → 上传 server → 识别 |
| GET | /v1/media/{jobId} | 媒体接入任务状态 |

示例：

```powershell
$h = @{ "X-DJI-Token" = "dji-dev-token" }
# 设备上线
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8101/v1/events -Headers $h -ContentType "application/json" -Body '{"event":"device_online","deviceSn":"DOCK-2-SN-001"}'
# 媒体上传（taskId 省略时自动创建任务；imageUrl 支持 http/https 或 server 相对路径）
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8101/v1/media -Headers $h -ContentType "application/json" -Body '{"imageUrl":"http://127.0.0.1:8080/uploads/sample_crack.svg","deviceSn":"M3D-SN-001"}'
```

统一响应与 server 一致：`{code,msg,data}`，`code=0` 成功；鉴权失败 HTTP 401；参数错误 `code=40001`。

### 4.1 媒体链路

```text
simulator / DJI 回调
   → POST /v1/media {imageUrl, taskId?, deviceSn?}
   → 下载/读取影像字节
   → server 登录（admin，token 缓存）
   → POST /api/v1/tasks/{taskId}/images  (multipart files)
   → POST /api/v1/tasks/{taskId}/recognize
   → 轮询 GET /api/v1/ai/jobs/{jobId} 直到 SUCCESS/FAILED（≤20s）
   → 返回 {mediaJobId, taskId, image:{id,url}, recognize:{jobId,status,defectCount}}
```

taskId 为空且 `createTaskIfMissing=true` 时，桥接会先创建任务（类型"专项检查"），便于无预置任务时一键演示。

## 5 真实 DJI 上云 API 接入（生产替换）

当前 `DJI_MODE=simulator`；切到真实环境时保持 `POST /v1/events`、`POST /v1/media` 契约不变，替换 `DjiCloudClient` 与鉴权逻辑即可。

### 5.1 配置位（环境变量）

| 变量 | 说明 |
| --- | --- |
| DJI_MODE | simulator / cloud-api |
| DJI_BRIDGE_TOKEN | 内部服务令牌（真实环境由网关注入，不暴露给公网） |
| DJI_APP_ID / DJI_APP_KEY / DJI_APP_SECRET | 上云 API 应用凭据（AppKey/AppSecret 用于签名） |
| DJI_MQTT_BROKER / DJI_MQTT_USERNAME / DJI_MQTT_PASSWORD | 上云 API MQTT Broker（EMQX 等） |
| DJI_TOPIC_PREFIX | 主题前缀，默认 `thing/product`，以官方文档为准 |
| SERVER_BASE_URL / SERVER_USERNAME / SERVER_PASSWORD | 平台 server 地址与接入账号 |
| AI_BASE_URL | AI 推理服务（交叉验证/真实识别） |

### 5.2 MQTT 订阅与事件映射

| 主题（示意） | 方向 | 映射到本桥接 |
| --- | --- | --- |
| `sys/product/{sn}/status` | 设备→平台 | 上下线与拓扑 → `device_online/device_offline` |
| `thing/product/{sn}/osd` | 设备→平台 | 电量/舱温/RTK/任务进度 → 更新设备状态 |
| `thing/product/{sn}/events` | 设备→平台 | 任务进度/媒体上传/HMS → `POST /v1/events` |
| `thing/product/{sn}/services` | 平台→设备 | 任务准备/执行/返航/直播 → 平台指令通道（二期） |
| `thing/product/{sn}/requests` | 平台→设备 | 属性/配置查询（二期） |

### 5.3 媒体与直播

1. **媒体**：机场按上云 API 的 STS/S3 配置直传对象存储；上传完成后回调本桥接 `POST /v1/media`（imageUrl 为 MinIO 预签名 URL）。生产必须校验哈希/大小/内容类型，并记录 DJI 媒体 ID 做幂等。
2. **直播**：RTMP 推流到 SRS/MediaMTX，转 WebRTC/FLV 供前端；需要 GB28181 时由流媒体网关转码，本桥接不转流（见 docs/06 6.3）。
3. **HMS**：健康告警映射为设备告警工单，接入 XXL-Job/告警中心（二期）。
4. **签名**：真实环境用 AppKey/AppSecret + timestamp + nonce 校验 DJI 回调签名，通过后才放行；`X-DJI-Token` 仅作内网服务令牌。

### 5.4 替换步骤

1. 实现 `DjiCloudClient.start()`：连接 MQTT，订阅 5.2 主题，转换为 `_record_event()` / MEDIA_JOBS 同构数据；
2. 把 `DJI_MODE` 置为 `cloud-api`，在 startup 时启动 MQTT 线程；
3. 增加签名校验依赖（`verify_dji_signature`），替换 `require_token` 为签名或网关令牌；
4. 用真实机场联调：设备上线 → 航线任务 → 媒体回传 → 识别，逐步替换模拟器；
5. 生产部署给桥接配反向代理、TLS、限流与审计日志。

## 6 端到端模拟器

```powershell
# 前置：server 8080、AI 8100 已启动；桥接 8101 已启动
cd C:\Users\cc\Desktop\CC\水利智能巡检
python integration\dji\simulator.py
```

模拟器实际执行：

1. 起本地静态服务，用 `ai/samples/crack_test.jpg`（不存在则用 PIL 生成）；
2. `device_online`（Dock + M3D）与 `flight_task_progress` 事件；
3. `POST /v1/media` 上传真实 JPG → 桥接上传 server → 触发识别 → 轮询 job；
4. 用 server 返回的 `image.url` 直接调 AI `POST /v1/infer`，验证 OpenCV 检测（`detector=opencv-cv`）；
5. 校验无 token 返回 401、媒体任务可查询等。

自测结果（2026-10-21）：模拟器 12/12 项通过；server 识别 job SUCCESS（task 207 / image 3007 / defectCount 2）；AI 对上传 JPG 返回 `detector":"opencv-cv`。

## 7 已知限制与排障

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 401 invalid token | 缺 `X-DJI-Token` 或值不匹配 | 检查 `DJI_BRIDGE_TOKEN` |
| 媒体接入 50000 | server 未启动 / 账号错误 / 上传超时 | 看 `integration/dji/logs/dji.err.log` 与 server 日志 |
| 识别 job 一直 RUNNING | server AI 任务较慢或远程 AI 超时 | 桥接最多等 20s 返回 RUNNING；可调大 timeout |
| 真实 DJI 接不进来 | 未实现 MQTT/签名 | 按第 5 节实现 DjiCloudClient；当前为模拟器 |
| 端口占用 | 8101 已运行 | `Get-NetTCPConnection -LocalPort 8101` 查 PID |

## 8 变更记录

| 版本 | 日期 | 内容 |
| --- | --- | --- |
| 0.1.0 | 2026-10-21 | 桥接服务 + 模拟器 + server 上传/识别链路 + 真实 DJI 配置位与替换说明 |
