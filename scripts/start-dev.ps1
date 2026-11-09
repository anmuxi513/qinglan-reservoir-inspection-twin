# 一键启动开发环境：server(8080) + web(5173)
param(
  [switch]$WithAi,
  [switch]$WithDji
)
$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $root

# Node 版本兼容：系统 Node 低于 18 时，优先使用 DSH 内置 Node 24（Vite 5 必需）
$nodeExe = 'node'
$systemNode = Get-Command node -ErrorAction SilentlyContinue
$nodeMajor = 0
if ($systemNode) {
  $ver = (& node -v) 2>$null
  if ($ver -match 'v(\d+)') { $nodeMajor = [int]$Matches[1] }
}
$bundledNode = Join-Path $env:USERPROFILE '.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe'
$knownNode22 = 'C:\nvm\v22.22.2\node.exe'
if ($nodeMajor -lt 18) {
  $fallbackNode = $null
  if (Test-Path $knownNode22) { $fallbackNode = $knownNode22 }
  elseif (Test-Path $bundledNode) { $fallbackNode = $bundledNode }
  if ($fallbackNode) {
    $nodeExe = $fallbackNode
    $env:PATH = (Split-Path $fallbackNode) + ';' + $env:PATH
    Write-Host '[env] 系统 Node 版本过低，已切换到 Node 22: ' $nodeExe
  }
}

function Test-Port($port) {
  return [bool](Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
}

if ($WithAi) {
# AI 推理服务（8100）
if (-not (Test-Port 8100)) {
  $aiMain = Join-Path $root 'ai\main.py'
  if (Test-Path $aiMain) {
    Write-Host '[ai] 启动 http://localhost:8100 ...'
    Start-Process -FilePath 'python' -ArgumentList @('main.py') -WorkingDirectory (Join-Path $root 'ai') -WindowStyle Hidden
    Start-Sleep -Seconds 2
  } else {
    Write-Host '[ai] 未找到 ai/main.py，后端将回退本地 mock'
  }
} else {
  Write-Host '[ai] 8100 已在运行'
}

} else {
  Write-Host '[ai] 开发默认跳过 AI 模型服务（代码保留；需要时加 -WithAi）'
}

# 确保 AI 示例图在 server/uploads（AI/DJI 模块在线试用使用）
$sampleDir = Join-Path $root 'ai\samples'
$uploadDir = Join-Path $root 'server\uploads'
if (Test-Path $sampleDir) {
  New-Item -ItemType Directory -Force -Path $uploadDir | Out-Null
  Get-ChildItem $sampleDir -Filter '*.jpg' -ErrorAction SilentlyContinue | ForEach-Object { Copy-Item $_.FullName (Join-Path $uploadDir $_.Name) -Force }
}

# 后端
if (-not (Test-Port 8080)) {
  $jar = Join-Path $root 'server\target\hydro-inspect-backend.jar'
  if (-not (Test-Path $jar)) {
    Write-Host '[server] jar 不存在，正在构建...'
    Push-Location (Join-Path $root 'server')
    mvn -q -DskipTests package
    Pop-Location
  }
  $env:AI_REMOTE_ENABLED = if ($WithAi) { 'true' } else { 'false' }
  $env:AUTH_ENABLED = 'false'   # 演示模式：关闭登录/权限校验；生产改 true
  Write-Host '[server] 启动 http://localhost:8080 ...'
  Start-Process -FilePath 'java' -ArgumentList @('-jar', $jar) -WorkingDirectory (Join-Path $root 'server') -WindowStyle Hidden
} else {
  Write-Host '[server] 8080 已在运行'
}

# 前端
if (-not (Test-Port 5173)) {
  $vite = Join-Path $root 'web\node_modules\vite\bin\vite.js'
  if (-not (Test-Path $vite)) {
    Write-Host '[web] 首次运行，安装依赖...'
    Push-Location (Join-Path $root 'web')
    npm install
    Pop-Location
  }
  Write-Host '[web] 启动 http://localhost:5173 ...'
  Start-Process -FilePath $nodeExe -ArgumentList @($vite, '--host', '0.0.0.0', '--port', '5173') -WorkingDirectory (Join-Path $root 'web') -WindowStyle Hidden
} else {
  Write-Host '[web] 5173 已在运行'
}

if ($WithDji) {
# DJI 接入桥接（可选，8101）
if (-not (Test-Port 8101)) {
  $djiMain = Join-Path $root 'integration\dji\main.py'
  if (Test-Path $djiMain) {
    Write-Host '[dji] 启动 http://localhost:8101 ...'
    Start-Process -FilePath 'python' -ArgumentList @('main.py') -WorkingDirectory (Join-Path $root 'integration\dji') -WindowStyle Hidden
  }
}

} else {
  Write-Host '[dji] 开发默认跳过 DJI 桥接服务（代码保留；需要时加 -WithDji）'
}

Start-Sleep -Seconds 5
Write-Host ''
Write-Host '平台地址: http://127.0.0.1:5173  （天地图白名单请使用 127.0.0.1）'
$lanIp = $null
try {
  $route = Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Sort-Object RouteMetric | Select-Object -First 1
  if ($route) { $lanIp = (Get-NetIPAddress -AddressFamily IPv4 -InterfaceIndex $route.InterfaceIndex -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty IPAddress) }
} catch { }
if ($lanIp) { Write-Host ("局域网地址: http://" + $lanIp + ":5173") }
Write-Host '演示账号: admin/admin123, manager/demo123, inspector/demo123, duty/demo123, leader/demo123, expert/demo123'
Write-Host '后端健康: http://localhost:8080/api/v1/health'
if ($WithAi) { Write-Host 'AI 服务: http://localhost:8100/health（真实 OpenCV 检测，失败自动回退 mock）' }
if ($WithDji) { Write-Host 'DJI 桥接: http://localhost:8101/health（simulator 模式，X-DJI-Token: dji-dev-token）' }
