[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$Base = 'http://localhost:8080'
$Utf8 = [System.Text.Encoding]::UTF8
$login = Invoke-RestMethod -Method Post -Uri "$Base/api/v1/auth/login" -ContentType 'application/json; charset=utf-8' -Body $Utf8.GetBytes('{"username":"manager","password":"demo123"}')
$token = $login.data.token
$h = @{ Authorization = "Bearer $token" }
function GetApi($u) { return Invoke-RestMethod -Uri ($Base + $u) -Headers $h }
function PostApi($u, $obj) { return Invoke-RestMethod -Method Post -Uri ($Base + $u) -Headers $h -ContentType 'application/json; charset=utf-8' -Body $Utf8.GetBytes(($obj | ConvertTo-Json -Compress)) }
function Poll($jobId) {
  for ($i=0; $i -lt 60; $i++) {
    $j = (GetApi "/api/v1/ai/jobs/$jobId").data
    if ($j.status -eq 'SUCCESS') { return $j }
    Start-Sleep -Milliseconds 250
  }
  return $j
}
function TaskCount($id) {
  $t = (GetApi '/api/v1/tasks').data | Where-Object { $_.id -eq $id }
  return $t.defectCount
}

Write-Output '== A. dashboard units (亿m3) =='
$ov = (GetApi '/api/v1/dashboard/overview').data
Write-Output ("  project.totalCapacity=" + $ov.project.totalCapacity + "  water.capacity=" + $ov.water.capacity + "  stats.defectTotal=" + $ov.stats.defectTotal)

Write-Output '== B. repeated recognize on seeded task 202 (2 images) =='
$tasks = (GetApi '/api/v1/tasks').data
$t202 = $tasks | Where-Object { $_.code -eq 'TK-2026-002' }
Write-Output ("  baseline defectCount=" + $t202.defectCount + " images=" + $t202.imageCount)
for ($round = 1; $round -le 4; $round++) {
  $rec = (PostApi "/api/v1/tasks/$($t202.id)/recognize" @{}).data
  $job = Poll $rec.jobId
  $cnt = TaskCount $t202.id
  Write-Output ("  round " + $round + ": jobId=" + $rec.jobId + " status=" + $job.status + " jobDefects=" + $job.defectCount + " taskDefectCount=" + $cnt)
  Start-Sleep -Milliseconds 200
}

Write-Output '== C. consecutive calls while RUNNING (task 201, 3 images) =='
$t201 = $tasks | Where-Object { $_.code -eq 'TK-2026-001' }
$r1 = (PostApi "/api/v1/tasks/$($t201.id)/recognize" @{}).data
$r2 = (PostApi "/api/v1/tasks/$($t201.id)/recognize" @{}).data
Write-Output ("  first jobId=" + $r1.jobId + " status=" + $r1.status + " | second jobId=" + $r2.jobId + " status=" + $r2.status + " | sameJob=" + ($r1.jobId -eq $r2.jobId))
$j = Poll $r1.jobId
Write-Output ("  final status=" + $j.status + " defects=" + $j.defectCount + " taskDefectCount=" + (TaskCount $t201.id))

Write-Output '== D. re-run task 201 twice more, verify no accumulation =='
$c1 = TaskCount $t201.id
$rec = (PostApi "/api/v1/tasks/$($t201.id)/recognize" @{}).data
$null = Poll $rec.jobId
$c2 = TaskCount $t201.id
$rec = (PostApi "/api/v1/tasks/$($t201.id)/recognize" @{}).data
$null = Poll $rec.jobId
$c3 = TaskCount $t201.id
Write-Output ("  taskDefectCount: " + $c1 + " -> " + $c2 + " -> " + $c3 + " (should stay stable, <= baseline+max-per-run)")

Write-Output '== E. final dashboard =='
$ov2 = (GetApi '/api/v1/dashboard/overview').data
Write-Output ("  defectTotal=" + $ov2.stats.defectTotal + " pendingReview=" + $ov2.stats.pendingReview + " taskTotal=" + $ov2.stats.taskTotal)
Write-Output '== FIX CHECK DONE =='
