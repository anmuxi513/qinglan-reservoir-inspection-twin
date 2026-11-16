# 构建 app.config.json 指定的前端应用，并打包到 release/
# Zip root contains index.html + assets (same shape as the legacy release packages).
param(
  [string]$OutDir = "release"
)

$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
Set-Location $repoRoot

$config = Get-Content (Join-Path $repoRoot 'app.config.json') -Raw | ConvertFrom-Json
$appDir = $config.app.dir
Write-Host "=== build $appDir ===" -ForegroundColor Cyan
pnpm --dir $appDir run build
if ($LASTEXITCODE -ne 0) { throw "build failed" }

$dist = Join-Path $repoRoot $config.app.dist
if (-not (Test-Path (Join-Path $dist 'index.html'))) {
  throw "dist/index.html not found, build output missing"
}

$releaseDir = Join-Path $repoRoot $OutDir
if (-not (Test-Path $releaseDir)) { New-Item -ItemType Directory -Path $releaseDir | Out-Null }

$stamp = Get-Date -Format 'yyyyMMdd_HHmm'
$zipPath = Join-Path $releaseDir "web-ui_$stamp.zip"
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }

Write-Host "=== pack $zipPath ===" -ForegroundColor Cyan
Compress-Archive -Path (Join-Path $dist '*') -DestinationPath $zipPath -Force

$size = [math]::Round((Get-Item $zipPath).Length / 1MB, 2)
Write-Host "done: $zipPath ($size MB)" -ForegroundColor Green
