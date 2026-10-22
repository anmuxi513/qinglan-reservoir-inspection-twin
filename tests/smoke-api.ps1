$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
& (Join-Path $root 'scripts\smoke-test.ps1')
exit $LASTEXITCODE
