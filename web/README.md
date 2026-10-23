# Web 前端（web/）

当前版本：V5.0  
技术栈：Vue 3 + Vite 5 + Vue Router + Pinia + Element Plus + Three.js + CesiumJS

---

## 1. 页面与路由

| 路由 | 页面 | 说明 |
|---|---|---|
| `/dashboard` | 数字孪生大屏 | 大屏总览，三场景切换 |
| `/inspection` | 智能巡检 | 任务、影像上传、AI 识别 |
| `/defects` | 病害管理 | 台账、复核、工单 |
| `/monitor` | 监测预警 | 告警分级、确认 |
| `/dji-bridge` | DJI 接入 | 设备、事件、媒体回传 |
| `/ai-service` | AI 服务 | 状态、模型、在线测试 |
| `/users` | 用户与权限 | 用户启停、角色 |
| `/embed/twin` | 三维孪生 | 大屏 iframe |
| `/embed/cesium` | Cesium 实景 | 大屏 iframe |
| `/embed/vr` | 720° 全景 | 大屏 iframe |

说明：

- 后台菜单只有 6 个业务页面，三维/Cesium/720 不在后台菜单中。
- `AUTH_ENABLED=false`，不启用登录页，直接进入大屏并使用演示管理员。

---

## 2. 目录

```text
web/src/
├─ api/           统一 API 封装
├─ components/    公共组件（HuDialog、Hamburger 等）
├─ layout/        后台壳层
├─ router/        路由与权限守卫
├─ stores/        Pinia
├─ styles/        index.css / cockpit.css / embed.css
├─ twin/          Three.js / Cesium / 全景场景代码
├─ utils/         字典、格式化、权限
└─ views/         大屏、后台页面、嵌入页
```

---

## 3. 大屏结构

- 三种场景：三维孪生 / Cesium 实景 / 720° 全景
- 六张卡片：工程运行、巡查任务、病害分布、病害统计、风险分级、监测告警
- 日期范围查询
- 场景控件、图例、模式切换
- 病害标记悬浮卡 + 详情弹窗
- 详情字段：图片、编号、类别、等级、部位、桩号、状态、置信度、时间、尺寸、AI 建议

大屏通过 iframe 嵌入三个场景页，父页面与 iframe 用同源 `postMessage` 通信：

- `twin-layer` / `twin-reset` / `twin-scan` / `twin-thermal`
- `cesium-globe` / `cesium-reset` / `cesium-defects` / `cesium-water`
- `vr-rotate` / `vr-stereo` / `vr-scene`

标记事件：

- `scene-marker-hover`：iframe 通知大屏显示悬浮卡
- `scene-marker-click`：iframe 通知大屏打开病害详情

---

## 4. 视觉与主题

- 大屏：墨金玻璃风格，深色背景，透明烟熏玻璃卡片，金色细线
- 后台：蓝色顶栏 + 白色侧栏，支持亮/暗主题
- 标签页、面包屑、公共 HuDialog
- 大屏不使用「驾驶舱」字样，统一叫「数字孪生大屏」

---

## 5. 启动

```powershell
cd web
npm install
npm run dev
```

构建：

```powershell
npm run build
```

当前 Node 24 构建环境可用；如遇 Vite 随机数报错，使用仓库约定的 Node 24。

---

## 6. 相关脚本

```powershell
# 页面审计
node ..\scripts\audit-pages.mjs

# 主要截图
node ..\scripts\capture.mjs .. dashboard,inspection,defects,monitor
```
