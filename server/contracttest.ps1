[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$Base = 'http://localhost:8080'
$Utf8 = [System.Text.Encoding]::UTF8
Write-Output '== A. all demo accounts login =='
$accounts = @(
  @{u='admin';p='admin123'}, @{u='manager';p='demo123'}, @{u='inspector';p='demo123'},
  @{u='duty';p='demo123'}, @{u='leader';p='demo123'}, @{u='expert';p='demo123'}
)
foreach ($a in $accounts) {
  $json = @{ username=$a.u; password=$a.p } | ConvertTo-Json -Compress
  $r = Invoke-RestMethod -Method Post -Uri "$Base/api/v1/auth/login" -ContentType 'application/json; charset=utf-8' -Body $Utf8.GetBytes($json)
  Write-Output ("  " + $a.u.PadRight(10) + " code=" + $r.code + " role=" + $r.data.user.role + " " + $r.data.user.roleName + " token=" + ($r.data.token.Length -gt 10))
}
Write-Output '== B. static /uploads =='
try {
  $resp = Invoke-WebRequest -Uri "$Base/uploads/sample_crack.svg" -UseBasicParsing -TimeoutSec 5
  Write-Output ("  sample_crack.svg HTTP=" + $resp.StatusCode + " contentType=" + $resp.Headers['Content-Type'] + " bytes=" + $resp.RawContentLength)
} catch { Write-Output ("  ERR " + $_.Exception.Message) }
Write-Output '== C. CORS preflight from http://localhost:5173 =='
try {
  $resp = Invoke-WebRequest -Method Options -Uri "$Base/api/v1/landmarks" -UseBasicParsing -TimeoutSec 5 -Headers @{ Origin='http://localhost:5173'; 'Access-Control-Request-Method'='GET'; 'Access-Control-Request-Headers'='authorization' }
  Write-Output ("  OPTIONS HTTP=" + $resp.StatusCode + " ACAO=" + $resp.Headers['Access-Control-Allow-Origin'] + " ACAM=" + $resp.Headers['Access-Control-Allow-Methods'])
} catch { Write-Output ("  ERR " + $_.Exception.Message) }
Write-Output '== D. error / filter checks =='
$login = Invoke-RestMethod -Method Post -Uri "$Base/api/v1/auth/login" -ContentType 'application/json; charset=utf-8' -Body $Utf8.GetBytes('{"username":"manager","password":"demo123"}')
$token = $login.data.token
$h = @{ Authorization = "Bearer $token" }
$r404 = Invoke-RestMethod -Uri "$Base/api/v1/tasks/9999" -Headers $h
Write-Output ("  tasks/9999 code=" + $r404.code + " msg=" + $r404.msg)
$r404b = Invoke-RestMethod -Uri "$Base/api/v1/defects/99999" -Headers $h
Write-Output ("  defects/99999 code=" + $r404b.code + " msg=" + $r404b.msg)
$f1 = Invoke-RestMethod -Uri "$Base/api/v1/defects?category=CR" -Headers $h
Write-Output ("  defects?category=CR total=" + $f1.data.total)
$f3 = Invoke-RestMethod -Uri "$Base/api/v1/defects?status=CLOSED" -Headers $h
Write-Output ("  defects?status=CLOSED total=" + $f3.data.total)
$d1 = Invoke-RestMethod -Uri "$Base/api/v1/defects/9001" -Headers $h
Write-Output ("  defects/9001 code=" + $d1.code + " category=" + $d1.data.category + " level=" + $d1.data.level + " part=" + $d1.data.part + " enu=" + ($d1.data.geo.enu -join ','))
Write-Output '== E. uploads dir listing =='
Get-ChildItem '.\uploads' -Name | ForEach-Object { Write-Output ("  " + $_) }
