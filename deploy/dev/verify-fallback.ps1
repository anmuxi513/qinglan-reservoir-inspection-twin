[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$Base = 'http://localhost:8080'
$Utf8 = [System.Text.Encoding]::UTF8
$login = Invoke-RestMethod -Method Post -Uri "$Base/api/v1/auth/login" -ContentType 'application/json; charset=utf-8' -Body $Utf8.GetBytes('{"username":"manager","password":"demo123"}')
$h = @{ Authorization = "Bearer " + $login.data.token }
$tasks = (Invoke-RestMethod -Uri "$Base/api/v1/tasks" -Headers $h).data
$task = $tasks | Where-Object { $_.code -eq 'TK-2026-001' }
Write-Output '== fallback test: remote AI down, recognize again =='
$rec = Invoke-RestMethod -Method Post -Uri "$Base/api/v1/tasks/$($task.id)/recognize" -Headers $h -ContentType 'application/json; charset=utf-8' -Body $Utf8.GetBytes('{}')
for ($i=0; $i -lt 80; $i++) {
  $job = (Invoke-RestMethod -Uri "$Base/api/v1/ai/jobs/$($rec.data.jobId)" -Headers $h).data
  if ($job.status -eq 'SUCCESS') { break }
  Start-Sleep -Milliseconds 250
}
$all = (Invoke-RestMethod -Uri "$Base/api/v1/defects?page=1&size=100" -Headers $h).data
$remote = $all.list | Where-Object { $_.aiAdvice -like '*远程AI服务返回*' }
$local = $all.list | Where-Object { $_.aiAdvice -like '*AI 初判*' }
Write-Output ('  job status=' + $job.status + ' jobDefects=' + $job.defectCount + ' progress=' + $job.progress)
Write-Output ('  remote defects left=' + $remote.Count + ' local-mock defects=' + $local.Count + ' total=' + $all.total)
Write-Output '== FALLBACK CHECK DONE =='
