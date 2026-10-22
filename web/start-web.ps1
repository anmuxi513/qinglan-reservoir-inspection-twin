# 水利工程智能巡检与数字孪生平台 · 前端启动脚本
# 用法：右键「使用 PowerShell 运行」，或在终端执行  .\start-web.ps1
$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot
if (-not (Test-Path "node_modules")) {
  Write-Host "[1/2] 首次运行，安装依赖（npm install）..." -ForegroundColor Cyan
  npm install
}
Write-Host "[2/2] 启动开发服务器 http://localhost:5173 ..." -ForegroundColor Cyan
npm run dev
