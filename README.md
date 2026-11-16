# 智能巡检平台

当前版本：V1.1.0

> AI 开发入口：先读 [web/AGENTS.md](web/AGENTS.md)，再读唯一规范 `web/rules/UI-wlhu.md`。

前端应用槽位由 `web/app.config.json` 管理，替换前端时优先修改此处。

当前系统只保留**前端 + 后端**系统代码。

## 目录

```text
水利智能巡检/
├─ web/            前端工程（底座 + webapp 业务）
│  ├─ webapp/      具体业务应用
│  └─ rules/       唯一 UI 规范
├─ server/         Spring Boot 后端
├─ data/           数据库脚本
├─ deploy/         Docker / Nginx 部署
├─ _misc/          本地杂物（忽略 Git）
└─ README.md
```

已移除：

```text
ai/               原独立 AI 服务
integration/      原 DJI 桥接服务
```

## 启动

在项目根目录执行：

```powershell
.\_misc\scripts\start-dev.ps1
```

或分别启动：

```powershell
# 后端
cd server
mvn spring-boot:run

# 前端
cd web
pnpm install
pnpm dev
```

## 访问地址

| 入口 | 地址 |
|---|---|
| 后台首页 | http://localhost:5777/#/inspection/tasks |
| 巡检任务 | http://localhost:5777/#/inspection/tasks |
| 病害管理 | http://localhost:5777/#/inspection/defects |
| 工单管理 | http://localhost:5777/#/inspection/workorders |
| 监测预警 | http://localhost:5777/#/monitor/alarms |
| 用户管理 | http://localhost:5777/#/system/users |
| 数字孪生大屏 | http://localhost:5777/#/water/dashboard |
| 后端 API | http://localhost:8080/api/v1 |
| 后端健康检查 | http://localhost:8080/api/v1/health |

## 技术栈

- 前端：Vue 3 + Vite + Element Plus + Tailwind + CesiumJS + Three.js
- 后端：Spring Boot 2.7 + JDK 8
- 数据库：默认 H2，可切换 MySQL
- 登录：演示模式 `AUTH_ENABLED=false`

## 演示说明

- 系统使用本地演示数据，不依赖独立 AI 服务或 DJI 服务。
- 3D 大屏、实景三维和 720° 全景均为前端原生组件，不使用 iframe。
