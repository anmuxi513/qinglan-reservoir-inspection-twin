<#
.SYNOPSIS
    启动平台 AI 推理服务（FastAPI + uvicorn，默认端口 8100）。

.DESCRIPTION
    自动检查 Python 与依赖；-Detached 时后台启动并轮询 /health。
    依赖已安装时不会重复安装；首次运行或 -Install 时执行 pip install。

.EXAMPLE
    .\start-ai.ps1
    .\start-ai.ps1 -Port 8101 -Reload
    .\start-ai.ps1 -Detached
#>
param(
    [int]$Port = 8100,
    [string]$BindHost = "127.0.0.1",
    [switch]$Reload,
    [switch]$Install,
    [switch]$Detached
)

$ErrorActionPreference = "Stop"
$aiRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $aiRoot
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }

$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    Write-Host "[ai] 未找到 python，请安装 Python 3.10+ 并加入 PATH" -ForegroundColor Red
    exit 1
}
Write-Host "[ai] Python: $(& python --version 2>&1)"

$depsOk = $false
try {
    & python -c "import fastapi, uvicorn, pydantic" | Out-Null
    $depsOk = ($LASTEXITCODE -eq 0)
} catch {
    $depsOk = $false
}
if ($Install -or -not $depsOk) {
    Write-Host "[ai] 安装/校验依赖（requirements.txt）..."
    & python -m pip install -r (Join-Path $aiRoot "requirements.txt")
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ai] 依赖安装失败，请检查网络或 pip 镜像" -ForegroundColor Red
        exit 1
    }
}

$listener = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue
if ($listener) {
    $ownerPids = ($listener | Select-Object -ExpandProperty OwningProcess -Unique) -join ","
    Write-Host "[ai] 端口 $Port 已被占用（PID: $ownerPids），请先停止或使用 -Port 指定其他端口" -ForegroundColor Yellow
    exit 1
}

$address = "http://" + $BindHost + ":" + $Port
$logDir = Join-Path $aiRoot "logs"
if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir | Out-Null }
$outLog = Join-Path $logDir "ai.out.log"
$errLog = Join-Path $logDir "ai.err.log"
$uvicornArgs = @("-m", "uvicorn", "main:app", "--host", $BindHost, "--port", $Port)

if ($Detached) {
    $proc = Start-Process -FilePath "python" -ArgumentList $uvicornArgs -WorkingDirectory $aiRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput $outLog -RedirectStandardError $errLog
    Write-Host "[ai] 后台启动 PID=$($proc.Id)，日志: $outLog"
    $resp = $null
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 500
        try {
            $resp = Invoke-RestMethod -Uri ($address + "/health") -TimeoutSec 2
            if ($resp.status -eq "UP") { break }
        } catch {
            $resp = $null
        }
    }
    if ($null -ne $resp -and $resp.status -eq "UP") {
        Write-Host "[ai] 健康检查通过: $address/health" -ForegroundColor Green
        Write-Host ($resp | ConvertTo-Json -Compress)
        Write-Host "[ai] 停止服务: Stop-Process -Id $($proc.Id)"
        exit 0
    }
    Write-Host "[ai] 启动超时，请查看日志: $outLog / $errLog" -ForegroundColor Red
    exit 1
}

if ($Reload) { $uvicornArgs += "--reload" }
Write-Host "[ai] 启动 $address （Ctrl+C 停止）" -ForegroundColor Green
& python @uvicornArgs
