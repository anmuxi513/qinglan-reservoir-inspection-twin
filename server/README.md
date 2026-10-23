# 后端服务（server/）

Spring Boot 2.7.18 + JDK 8，默认端口 **8080**。

---

## 1. 当前实现

- 统一响应：`{code, msg, data}`
- 默认数据库：H2 文件库（`server/data/hydro-inspect.*`）
- 持久化：DataStore 内存态 + 定时全量刷新到数据库
- 可切换 MySQL：`--spring.profiles.active=mysql`
- 演示模式：`AUTH_ENABLED=false`，跳过登录校验
- 上传目录：`server/uploads`，通过 `/uploads/**` 访问
- AI / DJI：通过环境变量代理到 8100 / 8101

---

## 2. 启动

```powershell
cd server
mvn -DskipTests package
java -Dfile.encoding=UTF-8 -jar target\hydro-inspect-backend.jar
```

或：

```powershell
cd server
mvn spring-boot:run
```

健康检查：

```text
GET http://localhost:8080/api/v1/health
```

---

## 3. 数据库

### 默认 H2

```text
jdbc:h2:file:./data/hydro-inspect;MODE=MySQL
```

### MySQL

```powershell
java -jar target\hydro-inspect-backend.jar --spring.profiles.active=mysql
```

建库脚本：

```text
data/schema.sql
data/seed.sql
```

---

## 4. 主要接口

| 板块 | 接口 |
|---|---|
| 健康 | `GET /api/v1/health` |
| 登录 | `POST /api/v1/auth/login`、`GET /api/v1/auth/user-info` |
| 大屏 | `GET /api/v1/dashboard/overview` |
| 任务 | `GET/POST /api/v1/tasks`、`GET /api/v1/tasks/{id}` |
| 影像 | `POST /api/v1/tasks/{id}/images` |
| 识别 | `POST /api/v1/tasks/{id}/recognize`、`GET /api/v1/ai/jobs/{jobId}` |
| 病害 | `GET /api/v1/defects`、`GET /api/v1/defects/geo`、`GET /api/v1/defects/{id}` |
| 复核 | `POST /api/v1/defects/{id}/review` |
| 工单 | `GET/POST /api/v1/work-orders` |
| 告警 | `GET /api/v1/alarms`、`POST /api/v1/alarms/{id}/ack` |
| 地标 | `GET /api/v1/landmarks` |
| 用户 | `GET /api/v1/users`、`PUT /api/v1/users/{id}/status` |
| AI 代理 | `GET /api/v1/integration/ai/status`、`POST /api/v1/integration/ai/infer` |
| DJI 代理 | `GET /api/v1/integration/dji/status`、`GET/POST /api/v1/integration/dji/events`、`POST /api/v1/integration/dji/media` |

---

## 5. 包结构

```text
server/src/main/java/com/hydro/inspect/
├─ controller/    REST 接口
├─ service/       业务与代理
├─ store/         内存数据 + 持久化
├─ model/         实体
├─ config/        CORS、鉴权、时钟
└─ HydroInspectApplication.java
```

数据库脚本：

```text
server/src/main/resources/db/schema-h2.sql
server/src/main/resources/db/schema-mysql.sql
```
