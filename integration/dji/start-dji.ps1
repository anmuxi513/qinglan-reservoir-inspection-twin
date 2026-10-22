<#
.SYNOPSIS
    启动平台 · DJI 接入桥接服务（FastAPI，默认 8101）。
.EXAMPLE
    .\start-dji.ps1
    .\start-dji.ps1 -Detached
    .\start-dji.ps1 -Port 8102 -Reload
#>
param(
    [int]$Port = 8101,
    [string]$BindHost = "127.0.0.1",
    [switch]$Reload,
    [switch]$Install,
    [switch]$Detached
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }

$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    Write-Host "[dji] 未找到 python，请安装 Python 3.10+ 并加入 PATH" -ForegroundColor Red
    exit 1
}
Write-Host "[dji] Python: $(& python --version 2>&1)"

$depsOk = $false
try {
    & python -c "import fastapi, uvicorn, pydantic, requests" | Out-Null
    $depsOk = ($LASTEXITCODE -eq 0)
} catch {
    $depsOk = $false
}
if ($Install -or -not $depsOk) {
    Write-Host "[dji] 安装/校验依赖（requirements.txt）..."
    & python -m pip install -r (Join-Path $root "requirements.txt")
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[dji] 依赖安装失败" -ForegroundColor Red
        exit 1
    }
}

$listener = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue
if ($listener) {
    $ownerPids = ($listener | Select-Object -ExpandProperty OwningProcess -Unique) -join ","
    Write-Host "[dji] 端口 $Port 已被占用（PID: $ownerPids），请先停止或使用 -Port" -ForegroundColor Yellow
    exit 1
}

$address = "http://" + $BindHost + ":" + $Port
$logDir = Join-Path $root "logs"
if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir | Out-Null }
$outLog = Join-Path $logDir "dji.out.log"
$errLog = Join-Path $logDir "dji.err.log"
$uvicornArgs = @("-m", "uvicorn", "main:app", "--host", $BindHost, "--port", $Port)

if ($Detached) {
    $proc = Start-Process -FilePath "python" -ArgumentList $uvicornArgs -WorkingDirectory $root -WindowStyle Hidden -PassThru -RedirectStandardOutput $outLog -RedirectStandardError $errLog
    Write-Host "[dji] 后台启动 PID=$($proc.Id)，日志: $outLog"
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
        Write-Host "[dji] 健康检查通过: $address/health" -ForegroundColor Green
        Write-Host ($resp | ConvertTo-Json -Compress)
        Write-Host "[dji] 停止服务: Stop-Process -Id $($proc.Id)"
        exit 0
    }
    Write-Host "[dji] 启动超时，请查看日志: $outLog / $errLog" -ForegroundColor Red
    exit 1
}

if ($Reload) { $uvicornArgs += "--reload" }
Write-Host "[dji] 启动 $address （Ctrl+C 停止）" -ForegroundColor Green
& python @uvicornArgs
