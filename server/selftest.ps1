# selftest.ps1 - MVP backend smoke test (Windows PowerShell 5.1, backend on 8080)
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
$ErrorActionPreference = 'Stop'
$Base = 'http://localhost:8080/api/v1'
$Utf8 = [System.Text.Encoding]::UTF8

function Post-Json($url, $body, $token) {
    $json = $body | ConvertTo-Json -Depth 6 -Compress
    $headers = @{}
    if ($token) { $headers['Authorization'] = "Bearer $token" }
    return Invoke-RestMethod -Method Post -Uri $url -Headers $headers -ContentType 'application/json; charset=utf-8' -Body $Utf8.GetBytes($json)
}
function Get-Api($url, $token) {
    $headers = @{}
    if ($token) { $headers['Authorization'] = "Bearer $token" }
    return Invoke-RestMethod -Method Get -Uri $url -Headers $headers
}

Write-Output '========== 1. health =========='
$health = Get-Api "$Base/health"
$health | ConvertTo-Json -Depth 4 -Compress

Write-Output '========== 2. unauthorized check (no token) =========='
try { $r = Invoke-RestMethod -Method Get -Uri "$Base/landmarks"; Write-Output ("code=" + $r.code + " msg=" + $r.msg) } catch { Write-Output ("HTTP error: " + $_.Exception.Message) }

Write-Output '========== 3. login (manager) =========='
$login = Post-Json "$Base/auth/login" @{ username = 'manager'; password = 'demo123' }
$token = $login.data.token
Write-Output ("code=" + $login.code + " token=" + $token.Substring(0,8) + "... user=" + ($login.data.user | ConvertTo-Json -Compress))

Write-Output '========== 4. user-info =========='
(Get-Api "$Base/auth/user-info" $token).data | ConvertTo-Json -Compress

Write-Output '========== 5. dashboard overview =========='
$ov = (Get-Api "$Base/dashboard/overview" $token).data
Write-Output ("project=" + ($ov.project | ConvertTo-Json -Compress))
Write-Output ("water=" + ($ov.water | ConvertTo-Json -Compress))
Write-Output ("onlineRate=" + $ov.onlineRate + " stats=" + ($ov.stats | ConvertTo-Json -Compress))
Write-Output ("defectCategories=" + ($ov.defectCategories | ConvertTo-Json -Compress -Depth 4))
Write-Output ("taskTrend=" + $ov.taskTrend.Count + " alarms=" + $ov.alarms.Count)

Write-Output '========== 6. landmarks =========='
$lms = (Get-Api "$Base/landmarks" $token).data
Write-Output ("count=" + $lms.Count)
Write-Output ("first=" + ($lms[0] | ConvertTo-Json -Compress))

Write-Output '========== 7. tasks =========='
$tasks = (Get-Api "$Base/tasks" $token).data
Write-Output ("count=" + $tasks.Count)
foreach ($t in $tasks) { Write-Output ("  id=" + $t.id + " " + $t.code + " " + $t.name + " status=" + $t.status + " images=" + $t.imageCount + " defects=" + $t.defectCount) }

Write-Output '========== 8. task detail (seed task) =========='
$seedTaskId = $tasks[($tasks.Count - 1)].id
$detail = (Get-Api "$Base/tasks/$seedTaskId" $token).data
Write-Output ("task=" + $detail.task.code + " status=" + $detail.task.status + " images=" + $detail.images.Count + " defects=" + $detail.defects.Count)
$detail.images | ConvertTo-Json -Compress -Depth 4

Write-Output '========== 9. create task =========='
$newTask = (Post-Json "$Base/tasks" @{ name = '自测新增任务'; type = '日常巡检'; assignee = '张巡检'; planDate = '2026-10-24' } $token).data
Write-Output ($newTask | ConvertTo-Json -Compress)

Write-Output '========== 10. upload images (multipart files) =========='
$tmp = Join-Path $env:TEMP 'selftest-defect.jpg'
[System.IO.File]::WriteAllBytes($tmp, $Utf8.GetBytes('selftest-image-bytes'))
$raw = & curl.exe -s -X POST "$Base/tasks/$($newTask.id)/images" -H "Authorization: Bearer $token" -F "files=@$tmp"
$upload = $raw | ConvertFrom-Json
Write-Output ("code=" + $upload.code + " data=" + ($upload.data | ConvertTo-Json -Compress))

Write-Output '========== 11. recognize (mock AI) =========='
$rec = (Post-Json "$Base/tasks/$($newTask.id)/recognize" @{} $token).data
Write-Output ($rec | ConvertTo-Json -Compress)
$jobId = $rec.jobId
for ($i = 0; $i -lt 40; $i++) {
    $job = (Get-Api "$Base/ai/jobs/$jobId" $token).data
    Write-Output ("  progress=" + $job.progress + " status=" + $job.status + " done=" + $job.done + "/" + $job.total + " defects=" + $job.defectCount)
    if ($job.status -eq 'SUCCESS') { break }
    Start-Sleep -Milliseconds 300
}

Write-Output '========== 12. defects page =========='
$pg = (Get-Api "$Base/defects?page=1&size=5" $token).data
Write-Output ("total=" + $pg.total + " pageList=" + $pg.list.Count)
Write-Output ("first=" + ($pg.list[0] | ConvertTo-Json -Compress -Depth 6))
$pending = (Get-Api "$Base/defects?status=PENDING_REVIEW&page=1&size=2" $token).data
Write-Output ("pendingReview total=" + $pending.total)

Write-Output '========== 13. defects geo =========='
$geo = (Get-Api "$Base/defects/geo" $token).data
Write-Output ("geoCount=" + $geo.Count)
Write-Output ("geo[0]=" + ($geo[0] | ConvertTo-Json -Compress -Depth 5))

Write-Output '========== 14. review confirm =========='
$target = $pending.list[0]
$rev = (Post-Json "$Base/defects/$($target.id)/review" @{ action = 'CONFIRM'; category = $target.category; level = $target.level } $token).data
Write-Output ("id=" + $rev.id + " status=" + $rev.status + " level=" + $rev.level)

Write-Output '========== 15. alarms =========='
$alarms = (Get-Api "$Base/alarms" $token).data
Write-Output ("count=" + $alarms.Count + " active=" + ($alarms | Where-Object { $_.status -eq 'ACTIVE' }).Count + " first=" + ($alarms[0] | ConvertTo-Json -Compress))
$activeAlarm = ($alarms | Where-Object { $_.status -eq 'ACTIVE' } | Select-Object -First 1)
$ack = (Post-Json "$Base/alarms/$($activeAlarm.id)/ack" @{} $token).data
Write-Output ("ack -> status=" + $ack.status + " statusName=" + $ack.statusName)

Write-Output '========== 16. users =========='
$users = (Get-Api "$Base/users" $token).data
Write-Output ("count=" + $users.Count)
$users | ForEach-Object { Write-Output ("  id=" + $_.id + " " + $_.username + " " + $_.name + " " + $_.role + " " + $_.roleName + " status=" + $_.status) }
$uid = ($users | Where-Object { $_.username -eq 'expert' }).id
$u1 = (Invoke-RestMethod -Method Put -Uri "$Base/users/$uid/status" -Headers @{ Authorization = "Bearer $token" } -ContentType 'application/json; charset=utf-8' -Body $Utf8.GetBytes('{"status":0}')).data
$u2 = (Invoke-RestMethod -Method Put -Uri "$Base/users/$uid/status" -Headers @{ Authorization = "Bearer $token" } -ContentType 'application/json; charset=utf-8' -Body $Utf8.GetBytes('{"status":1}')).data
Write-Output ("toggle expert status: " + $u1.status + " -> " + $u2.status)

Write-Output '========== 17. workorders =========='
$wo = (Post-Json "$Base/workorders" @{ defectId = $rev.id; assignee = '张巡检'; deadline = '2026-10-26' } $token).data
Write-Output ("created=" + ($wo | ConvertTo-Json -Compress))
$wos = (Get-Api "$Base/workorders" $token).data
Write-Output ("workorder count=" + $wos.Count)

Write-Output '========== 18. logout + token invalid =========='
$out = Post-Json "$Base/auth/logout" @{} $token
Write-Output ("logout code=" + $out.code + " data=" + $out.data)
try { $r = Invoke-RestMethod -Method Get -Uri "$Base/users" -Headers @{ Authorization = "Bearer $token" }; Write-Output ("after logout code=" + $r.code + " msg=" + $r.msg) } catch { Write-Output ("after logout HTTP: " + $_.Exception.Message) }

Write-Output '========== ALL SMOKE TESTS DONE =========='
