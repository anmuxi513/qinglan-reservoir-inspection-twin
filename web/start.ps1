# 一键启动 Web UI
# 用法：在仓库根目录执行 .\start.ps1

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

Write-Host '=== Web UI · Element Plus ===' -ForegroundColor Cyan

if (-not (Test-Path 'node_modules')) {
  Write-Host '未检测到 node_modules，开始安装依赖...' -ForegroundColor Yellow
  pnpm install
}

Write-Host '启动中：http://localhost:5777（mock 服务 5320 随 Vite 自动启动）' -ForegroundColor Green
Write-Host '演示账号：vben / admin / jack，密码 123456' -ForegroundColor Green
pnpm dev
