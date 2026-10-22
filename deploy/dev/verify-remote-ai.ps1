[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$Base = 'http://localhost:8080'
$Utf8 = [System.Text.Encoding]::UTF8
Write-Output '== 1. AI health =='
try { (Invoke-RestMethod -Uri 'http://localhost:8100/v1/health' -TimeoutSec 5) | ConvertTo-Json -Compress } catch { Write-Output ('AI ERR: ' + $_.Exception.Message); exit 1 }
$login = Invoke-RestMethod -Method Post -Uri "$Base/api/v1/auth/login" -ContentType 'application/json; charset=utf-8' -Body $Utf8.GetBytes('{"username":"manager","password":"demo123"}')
$token = $login.data.token
$h = @{ Authorization = "Bearer $token" }
Write-Output ('== 2. login code=' + $login.code + ' role=' + $login.data.user.role)
$ov = (Invoke-RestMethod -Uri "$Base/api/v1/dashboard/overview" -Headers $h).data
Write-Output ('== 3. overview defectTotal=' + $ov.stats.defectTotal + ' project=' + $ov.project.name)
$tasks = (Invoke-RestMethod -Uri "$Base/api/v1/tasks" -Headers $h).data
$task = $tasks | Where-Object { $_.code -eq 'TK-2026-001' }
Write-Output ('== 4. recognize task ' + $task.code + ' images=' + $task.imageCount + ' (remote AI enabled)')
$rec = Invoke-RestMethod -Method Post -Uri "$Base/api/v1/tasks/$($task.id)/recognize" -Headers $h -ContentType 'application/json; charset=utf-8' -Body $Utf8.GetBytes('{}')
Write-Output ('   jobId=' + $rec.data.jobId + ' status=' + $rec.data.status)
for ($i=0; $i -lt 60; $i++) {
  $job = (Invoke-RestMethod -Uri "$Base/api/v1/ai/jobs/$($rec.data.jobId)" -Headers $h).data
  if ($job.status -eq 'SUCCESS') { break }
  Start-Sleep -Milliseconds 250
}
Write-Output ('   job status=' + $job.status + ' defects=' + $job.defectCount + ' progress=' + $job.progress)
$all = (Invoke-RestMethod -Uri "$Base/api/v1/defects?page=1&size=100" -Headers $h).data
$remote = $all.list | Where-Object { $_.aiAdvice -like '*远程AI服务返回*' }
Write-Output ('== 5. remote-AI defects count=' + $remote.Count + ' / total=' + $all.total)
if ($remote.Count -gt 0) { Write-Output ('   sample: id=' + $remote[0].id + ' category=' + $remote[0].category + ' level=' + $remote[0].level + ' confidence=' + $remote[0].confidence + ' part=' + $remote[0].part + ' station=' + $remote[0].station + ' advice=' + $remote[0].aiAdvice) }
Write-Output '== REMOTE AI CHECK DONE =='
