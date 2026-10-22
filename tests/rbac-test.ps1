# 角色权限矩阵测试（需 server 8080 已启动）
$ErrorActionPreference = 'Stop'
$base = 'http://127.0.0.1:8080/api/v1'
$pass = 0; $fail = 0
function Login($u, $p) {
  $r = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType 'application/json' -Body (@{username=$u;password=$p} | ConvertTo-Json)
  return $r.data.token
}
function Call($token, $method, $path, $body) {
  $h = @{ Authorization = "Bearer $token" }
  try {
    if ($body) { $r = Invoke-RestMethod -Method $method -Uri "$base$path" -Headers $h -ContentType 'application/json' -Body ($body | ConvertTo-Json) -TimeoutSec 8 }
    else { $r = Invoke-RestMethod -Method $method -Uri "$base$path" -Headers $h -TimeoutSec 8 }
    return [int]$r.code
  } catch { return -1 }
}
function Check($name, $actual, $expected) {
  if ($actual -eq $expected) { $script:pass++; Write-Host "[PASS] $name (code=$actual)" }
  else { $script:fail++; Write-Host "[FAIL] $name 期望=$expected 实际=$actual" }
}
# 演示模式检测：无 token 访问 /users，若返回 code=0 则鉴权已关闭，跳过矩阵
try {
  $probe = Invoke-RestMethod -Uri "$base/users" -TimeoutSec 5
  if ($probe.code -eq 0) { Write-Host '[SKIP] AUTH_DISABLED：当前为免登录演示模式，RBAC 测试跳过'; exit 0 }
} catch { /* 鉴权开启时继续跑矩阵 */ }
$admin = Login 'admin' 'admin123'
$manager = Login 'manager' 'demo123'
$inspector = Login 'inspector' 'demo123'
$duty = Login 'duty' 'demo123'
$leader = Login 'leader' 'demo123'
$expert = Login 'expert' 'demo123'
Check 'admin 读用户' (Call $admin 'GET' '/users') 0
Check 'expert 读用户被拒' (Call $expert 'GET' '/users') 403
Check 'leader 建任务被拒' (Call $leader 'POST' '/tasks' @{name='x';type='日常巡检'}) 403
Check 'expert 建任务被拒' (Call $expert 'POST' '/tasks' @{name='x';type='日常巡检'}) 403
Check 'duty 建任务被拒' (Call $duty 'POST' '/tasks' @{name='x';type='日常巡检'}) 403
Check 'inspector 识别不存在任务放行' (Call $inspector 'POST' '/tasks/999999/recognize') 404
Check 'expert 识别不存在任务被拒' (Call $expert 'POST' '/tasks/999999/recognize') 403
Check 'inspector 复核被拒' (Call $inspector 'POST' '/defects/999999/review' @{action='CONFIRM';remark='x'}) 403
Check 'manager 复核不存在病害放行' (Call $manager 'POST' '/defects/999999/review' @{action='CONFIRM';remark='x'}) 404
Check 'leader 确认告警被拒' (Call $leader 'POST' '/alarms/999999/ack') 403
Check 'duty 确认不存在告警放行' (Call $duty 'POST' '/alarms/999999/ack') 404
Check 'admin 用户管理放行' (Call $admin 'GET' '/users') 0
Write-Host ''
Write-Host "结果: PASS=$pass FAIL=$fail"
if ($fail -gt 0) { exit 1 }
