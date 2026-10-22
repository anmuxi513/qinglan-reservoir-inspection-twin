# start-backend.ps1 - start the MVP backend (Spring Boot 2.7 / JDK8)
# Usage:
#   .\start-backend.ps1                 # build if needed, then java -jar
#   .\start-backend.ps1 -Build          # force rebuild, then run
#   .\start-backend.ps1 -Dev            # run with mvn spring-boot:run
#   .\start-backend.ps1 -Port 8081      # custom port
param(
    [switch]$Build,
    [switch]$Dev,
    [int]$Port = 8080
)

# Native commands write progress/warnings to stderr; do not treat them as terminating errors.
$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

Write-Output "[hydro-inspect] workdir: $root"
Write-Output "[hydro-inspect] java: $(& java -version 2>&1 | Select-Object -First 1)"

if ($Dev) {
    Write-Output "[hydro-inspect] starting with mvn spring-boot:run on port $Port"
    & mvn -q spring-boot:run "-Dspring-boot.run.jvmArguments=-Dfile.encoding=UTF-8 -Dserver.port=$Port"
    exit $LASTEXITCODE
}

$jar = Join-Path $root 'target\hydro-inspect-backend.jar'
if ($Build -or -not (Test-Path $jar)) {
    Write-Output "[hydro-inspect] packaging (mvn -q -DskipTests package)..."
    & mvn -q -DskipTests package
    if ($LASTEXITCODE -ne 0) { throw "Maven build failed with exit code $LASTEXITCODE" }
}

if (-not (Test-Path $jar)) { throw "Jar not found: $jar" }
Write-Output "[hydro-inspect] starting jar on port $Port (Ctrl+C to stop)"
Write-Output "[hydro-inspect] health: http://localhost:$Port/api/v1/health"
& java "-Dfile.encoding=UTF-8" -jar $jar "--server.port=$Port"
exit $LASTEXITCODE
