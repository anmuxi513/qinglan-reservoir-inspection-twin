# tests · 测试

| 文件 | 说明 |
|---|---|
| smoke-api.ps1 | 调用 scripts/smoke-test.ps1：后端健康 + 登录 + 8 个核心接口 |
| rbac-test.ps1 | 6 角色越权矩阵：专家/领导/值班/巡检/管理员 12 项断言 |
| （规划）e2e | Playwright 端到端：登录→任务→上传→识别→复核→三维/Cesium 联动 |

运行：

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检
.\tests\smoke-api.ps1
.\tests\rbac-test.ps1
```
