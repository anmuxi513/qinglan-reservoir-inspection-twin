# 重置演示数据：停止 server → 删除 H2 持久化与上传 → 重启后自动写回种子
$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$conn = Get-NetTCPConnection -State Listen -LocalPort 8080 -ErrorAction SilentlyContinue
if ($conn) {
  $procId = $conn.OwningProcess | Select-Object -First 1
  if ($procId) { Stop-Process -Id $procId -Force; Start-Sleep -Seconds 2 }
}
Remove-Item -Recurse -Force (Join-Path $root 'server\data') -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force (Join-Path $root 'server\uploads') -ErrorAction SilentlyContinue
# 恢复 AI/DJI 页面使用的示例图
$sampleDir = Join-Path $root 'ai\samples'
$uploadDir = Join-Path $root 'server\uploads'
if (Test-Path $sampleDir) {
  New-Item -ItemType Directory -Force -Path $uploadDir | Out-Null
  Get-ChildItem $sampleDir -Filter '*.jpg' -ErrorAction SilentlyContinue | ForEach-Object { Copy-Item $_.FullName (Join-Path $uploadDir $_.Name) -Force }
}
Write-Host 'H2 数据库与上传目录已清空；示例图已恢复；重新启动 server 将写入种子数据。'
Write-Host '执行: .\scripts\start-dev.ps1'
