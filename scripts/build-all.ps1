# 一键构建：server + web（可选 AI 依赖安装）
$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

# Node 版本兼容：系统 Node 低于 18 时，优先使用 DSH 内置 Node 24（Vite 5 必需）
$nodeExe = 'node'
$systemNode = Get-Command node -ErrorAction SilentlyContinue
$nodeMajor = 0
if ($systemNode) {
  $ver = (& node -v) 2>$null
  if ($ver -match 'v(\d+)') { $nodeMajor = [int]$Matches[1] }
}
$bundledNode = Join-Path $env:USERPROFILE '.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe'
if ($nodeMajor -lt 18 -and (Test-Path $bundledNode)) {
  $nodeExe = $bundledNode
  $env:PATH = (Split-Path $bundledNode) + ';' + $env:PATH
  Write-Host '[env] 系统 Node 版本过低，已切换到内置 Node: ' $nodeExe
}


Write-Host '=== 1/2 构建 server ==='
Push-Location (Join-Path $root 'server')
mvn -q -DskipTests package
$serverExit = $LASTEXITCODE
Pop-Location

Write-Host '=== 2/2 构建 web ==='
Push-Location (Join-Path $root 'web')
if (-not (Test-Path 'node_modules')) { npm install }
npm run build
$webExit = $LASTEXITCODE
Pop-Location

Write-Host ''
Write-Host "server exit=$serverExit, web exit=$webExit"
if ($serverExit -ne 0 -or $webExit -ne 0) { exit 1 }
Write-Host '构建完成：server/target/hydro-inspect-backend.jar, web/dist/'
