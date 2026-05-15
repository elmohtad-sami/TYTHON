$ErrorActionPreference = 'Stop'

$login = Invoke-RestMethod -Uri 'http://localhost:5000/api/auth/login' -Method Post -ContentType 'application/json' -Body '{"email":"admin@helpdesk.com","password":"password123"}'
$headers = @{ Authorization = "Bearer $($login.token)" }
$list = Invoke-RestMethod -Uri 'http://localhost:5000/api/tickets' -Headers $headers
$ticket = $list | Select-Object -First 1
Write-Output "TARGET:$($ticket.id)"

$patchBody = '{"title":"Edited via API","description":"Edited desc","priority":"high","status":"open"}'
try {
  $patched = Invoke-RestMethod -Uri ('http://localhost:5000/api/tickets/' + $ticket.id) -Method Patch -Headers $headers -ContentType 'application/json' -Body $patchBody
  Write-Output 'PATCH_OK:'
  $patched | ConvertTo-Json -Depth 4
} catch {
  Write-Output 'PATCH_ERR:'
  Write-Output $_.Exception.Message
}

try {
  $del = Invoke-RestMethod -Uri ('http://localhost:5000/api/tickets/' + $ticket.id) -Method Delete -Headers $headers
  Write-Output 'DELETE_OK:'
  $del | ConvertTo-Json -Depth 4
} catch {
  Write-Output 'DELETE_ERR:'
  Write-Output $_.Exception.Message
}
