# 部署模块（deploy/）

> 水利工程智能巡检与数字孪生平台 · MVP 一键部署
> 系统正式名称与 LOGO 待定，界面与文档统一使用中性名称。

本目录提供 Docker Compose 编排、三个镜像的 Dockerfile、Nginx 配置、环境变量样例与部署说明。
默认编排 6 个服务：MySQL 8、Redis 7、MinIO、AI（FastAPI，8100）、Server（Spring Boot，8080）、Web（Nginx 静态 + 反向代理，5173）。

## 1. 目录说明

| 文件 | 作用 |
| --- | --- |
| docker-compose.yml | 6 服务编排：网络、卷、健康检查、依赖顺序、环境变量 |
| Dockerfile.server | Maven + JDK8 构建 server → eclipse-temurin:8-jre 运行 |
| Dockerfile.web | Node 22 构建 web → nginx:1.27 静态托管 + SPA fallback |
| Dockerfile.ai | python:3.10-slim + ai/requirements.txt，uvicorn 启动 FastAPI |
| nginx/default.conf | web 容器 Nginx：静态资源、/api、/uploads、/ws、/tiles 反代 |
| .env.example | 端口、数据库、MinIO、远程 AI 等环境变量样例 |
| dev/mock-ai.py | 仅用于本地验证"远程 AI"链路的标准库 mock（无需第三方依赖） |
| dev/verify-remote-ai.ps1 / verify-fallback.ps1 | 远程 AI 与回退链路的自动化验证脚本（Windows PowerShell） |

## 2. 快速启动

前置：Docker Engine 24+、Docker Compose v2（已验证 Client 29.7.2 / Compose v5.4.0）。
本机当前 **未启动 Docker daemon**，因此本次交付做的是配置静态校验 + 非容器方式运行自测；有 Docker 的机器按下面执行。

```bash
cd deploy
cp .env.example .env          # 按现场修改密码与端口
docker compose up -d --build  # 首次构建 3 个镜像并启动 6 个服务
docker compose ps             # 查看健康状态
docker compose logs -f server # 观察后端日志
```

访问：

| 服务 | 地址 | 说明 |
| --- | --- | --- |
| Web | http://localhost:5173 | 演示账号 admin/admin123、manager/demo123 等 6 个 |
| Server API | http://localhost:8080/api/v1/health | 健康检查 |
| AI | http://localhost:8100/v1/health | FastAPI 健康检查 |
| MinIO Console | http://localhost:9001 | 账号见 .env |
| MySQL | localhost:3306 | 库 hydro_inspect |
| Redis | localhost:6379 | — |

停止 / 清理：

```bash
docker compose down           # 停止容器（保留数据卷）
docker compose down -v        # 停止并删除数据卷（会清空 MySQL/MinIO 数据，慎用）
```

## 3. 数据初始化

- MySQL 首次启动时自动执行挂载到 `/docker-entrypoint-initdb.d/` 的脚本：
  - `../data/schema.sql` → `01-schema.sql`
  - `../data/seed.sql` → `02-seed.sql`
- 这两个文件由 **data 模块**（task-17）提供。若文件暂未生成，容器仍可启动（MySQL 为空库），不会阻塞 Web/Server 演示；补齐文件后执行 `docker compose down -v && docker compose up -d` 重新初始化。
- server 已支持真实持久化：本地默认 H2 文件库；compose 中通过 `SPRING_PROFILES_ACTIVE=mysql` + `MYSQL_*` 环境变量连接本服务 MySQL。MySQL 首次启动自动执行 data/ 下 schema/seed。
- 上传文件使用命名卷 `server-uploads` 挂载到容器 `/app/uploads`，重启不丢；生产建议切换 MinIO（bucket 规范见 docs/08）。

## 4. 可选远程 AI

server 的 `ai.remote.enabled`（默认 **true**，AI 不可达自动回退）控制是否调用 AI 服务：

- `false`：只用 server 内置 mock，**没有 ai 服务也能完整演示**。
- `true`：每张影像先 `POST {AI_REMOTE_BASE_URL}/v1/infer`；返回的 defects 结构与本地 Defect 一致（category/level/confidence/part/station/size/geo/aiAdvice）。任何异常或超时（连接 1.5s / 读取 4s）自动回退本地 mock，并打印 WARN 日志。

compose 内默认 `AI_REMOTE_ENABLED=true`、`AI_REMOTE_BASE_URL=http://ai:8100`（服务名直连）。  
只想演示 server：在 `.env` 设 `AI_REMOTE_ENABLED=false`，或 `docker compose up -d server web mysql redis minio`。

本地验证远程链路（无需 Docker）：

```powershell
# 1) 启动 mock AI（8100）
python deploy/dev/mock-ai.py

# 2) 启动 server（8080），开启远程 AI
cd server
$env:AI_REMOTE_ENABLED = "true"
$env:AI_REMOTE_BASE_URL = "http://localhost:8100"
java -jar target/hydro-inspect-backend.jar

# 3) 登录后对含影像的任务触发识别，返回病害的 aiAdvice 含"远程AI服务返回的演示病害"
```

AI 服务契约（与 ai/ 模块约定）：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /v1/health（或 /health） | 健康检查，返回 {"status":"ok"}；compose 健康检查兼容两种路径 |
| GET | /v1/models | 模型列表（可选） |
| POST | /v1/infer | 请求 {taskId, taskCode, image:{id,name,url}, index, project}；响应 {"defects":[...]} 或裸数组 |

## 5. 架构与网络

```text
浏览器 ──> web (nginx:80 → 宿主 5173)
              ├── /api/**      → server:8080（Spring Boot）
              ├── /uploads/**  → server:8080（上传文件）
              ├── /ws/**       → server:8080（WebSocket，预留）
              └── /            → 静态 SPA（try_files 回 index.html）
server ──> mysql:3306（mysql profile 持久化）/ redis:6379 / minio:9000
server ──> ai:8100（AI_REMOTE_ENABLED=true 时，失败自动回退）
```

- 自定义 bridge 网络 `hydro-net`，服务间用服务名互访；仅 web/server/mysql/redis/minio/ai 暴露宿主端口（生产可只暴露 web）。
- 命名卷：`mysql-data`、`redis-data`、`minio-data`、`server-uploads`。

## 6. 健康检查与依赖

| 服务 | 健康检查 | 说明 |
| --- | --- | --- |
| mysql | `mysqladmin ping`（40s 启动宽限） | server 等待 healthy |
| redis | `redis-cli ping` | server 等待 healthy |
| minio | `curl -f /minio/health/live` | server 等待 started（MinIO 镜像若无 curl，可改为 `mc ready local`） |
| ai | `curl -f /health` | server 依赖为可选（required:false） |
| server | `curl -f /api/v1/health` | web 等待 healthy |
| web | `wget -qO- /` | — |

## 7. 生产注意事项

1. **改密码**：.env 中 MySQL/MinIO 密码必须替换；不要提交 .env 到仓库。
2. **固定镜像 tag**：`minio/minio:latest`、`mysql:8.0` 等建议锁定到具体版本，避免不可复现构建。
3. **TLS**：生产应在 web 前置证书或改用 443 + HSTS，并关闭宿主机多余端口。
4. **数据卷备份**：MySQL 每日全量 + binlog；MinIO 版本化桶；备份异地保存并演练恢复。
5. **资源限制**：compose 可按需增加 `deploy.resources.limits`（内存/CPU），GPU 服务（AI）需 `--gpus` 或 nvidia runtime。
6. **构建上下文**：镜像 context 为仓库根目录，根级 `.dockerignore` 已排除 `web/node_modules`、`server/target`、`docs`、`design`、`tests`、`data` 等大目录；新增目录时同步维护。
7. **远程 AI 超时**：默认连接 1.5s、读取 4s，单图失败只回退该图，不影响整批任务。
8. **日志**：`docker compose logs` 或接 Loki/Promtail；生产建议集中采集并设置保留期。

## 8. 静态校验（本次已执行）

```bash
docker compose -f deploy/docker-compose.yml --env-file deploy/.env.example config -q   # 通过则无输出
```

本机 Docker daemon 未运行，未执行 `up -d` 与镜像构建；Dockerfile 仅做人工静态审查（基础镜像 tag、阶段划分、COPY 路径与仓库结构一致）。

## 9. 与非容器开发方式的关系

| 方式 | 命令 | 适用 |
| --- | --- | --- |
| 本地开发 | server: `mvn spring-boot:run` 或 `start-backend.ps1`；web: `npm run dev`（5173） | 前后端联调 |
| 容器部署 | `docker compose up -d --build` | 演示/交付环境 |
| 生产 | compose 或 K8s（二期），前置 Nginx/TLS + MySQL/Redis/MinIO 独立高可用 | 正式运行 |
