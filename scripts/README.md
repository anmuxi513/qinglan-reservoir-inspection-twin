# scripts · 自动化脚本

| 脚本 | 作用 |
|---|---|
| start-dev.ps1 | 启动 AI(8100) + server(8080) + web(5173)，缺 jar/依赖时自动构建/安装 |
| build-all.ps1 | 构建 server jar 与 web dist |
| smoke-test.ps1 | 后端健康 + 登录 + 8 个核心接口（10 项） |
| reset-data.ps1 | 停止 server，清空 H2 数据与上传，重启后自动写回种子 |
| audit-pages.mjs | 逐页采集接口失败/控制台错误，输出连通性审计（0 问题为通过） |
| generate-panorama.mjs | 可选：从 /twin 三维场景抓取 6 面 Cube 全景（用于自定义实景全景） |
| capture.mjs | CDP 登录截图，输出 docs/images/mvp/；支持 CAPTURE_USER 角色 |

使用：

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检
.\scripts\start-dev.ps1
.\scripts\smoke-test.ps1
.\scripts\reset-data.ps1

# 截图（默认 admin；CAPTURE_USER=expert 可截只读视角）
node .\scripts\capture.mjs "C:\Users\cc\Desktop\CC\水利智能巡检" "dashboard,twin,cesium,cesium-globe,inspection,defects,monitor,users,vr"
$env:CAPTURE_USER='expert'; node .\scripts\capture.mjs "C:\Users\cc\Desktop\CC\水利智能巡检" "dashboard,defects,inspection"; Remove-Item Env:CAPTURE_USER
```

> 所有 .ps1 使用 UTF-8 with BOM（Windows PowerShell 5.1 中文兼容）；.mjs 使用 UTF-8 no BOM。
