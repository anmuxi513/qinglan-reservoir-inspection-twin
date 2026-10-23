# 冒烟测试：后端健康 + 登录 + 核心 API（需 server 8080 已启动）
$ErrorActionPreference = 'Stop'
$base = 'http://127.0.0.1:8080/api/v1'
$pass = 0; $fail = 0
function Check($name, $ok, $detail) {
  if ($ok) { $script:pass++; Write-Host ("[PASS] " + $name) }
  else { $script:fail++; Write-Host ("[FAIL] " + $name + " " + $detail) }
}

try {
  $h = Invoke-RestMethod -Uri "$base/health" -TimeoutSec 5
  Check '健康检查' ($h.code -eq 0) ($h | ConvertTo-Json -Compress)
} catch { Check '健康检查' $false $_.Exception.Message }

$token = $null
try {
  $login = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType 'application/json' -Body '{"username":"admin","password":"admin123"}' -TimeoutSec 8
  $token = $login.data.token
  Check '登录 admin/admin123' ($login.code -eq 0 -and $token) ''
} catch { Check '登录' $false $_.Exception.Message }

if ($token) {
  $H = @{ Authorization = "Bearer $token" }
  foreach ($item in @(
    @{ n='数字孪生大屏'; u='dashboard/overview' },
    @{ n='地标 12'; u='landmarks' },
    @{ n='巡检任务'; u='tasks' },
    @{ n='病害列表'; u='defects?page=1&size=5' },
    @{ n='三维落点'; u='defects/geo' },
    @{ n='告警'; u='alarms' },
    @{ n='用户'; u='users' },
    @{ n='工单'; u='workorders' }
  )) {
    try {
      $r = Invoke-RestMethod -Uri "$base/$($item.u)" -Headers $H -TimeoutSec 8
      Check $item.n ($r.code -eq 0) ''
    } catch { Check $item.n $false $_.Exception.Message }
  }
}

Write-Host ''
Write-Host "结果: PASS=$pass FAIL=$fail"
if ($fail -gt 0) { exit 1 }
