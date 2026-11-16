# 部署说明

当前项目只部署 **后端 + 前端**，不再包含 AI 服务或 DJI 桥接。

## 服务

| 服务 | 端口 | 说明 |
|---|---|---|
| server | 8080 | Spring Boot 后端 |
| web | 5173 | Nginx 托管前端构建产物 |
| mysql | 3306 | 可选数据库 |
| redis | 6379 | 可选缓存 |
| minio | 9000 / 9001 | 可选对象存储 |

## 启动

```powershell
cd deploy
Copy-Item .env.example .env
docker compose up -d --build
```

## 前端构建

前端是 pnpm monorepo，构建命令：

```powershell
cd web
pnpm install
pnpm --filter @web-ui/app build
```

前端产物：

```text
web/webapp/dist
```

## 访问

- 前端：http://localhost:5173
- 后端：http://localhost:8080/api/v1
