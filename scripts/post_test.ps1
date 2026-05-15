$ErrorActionPreference = 'Stop'

$login = Invoke-RestMethod -Uri 'http://localhost:5000/api/auth/login' -Method Post -ContentType 'application/json' -Body '{"email":"admin@helpdesk.com","password":"password123"}'
Write-Output "TOKEN:$($login.token)"

try {
  $res = Invoke-RestMethod -Uri 'http://localhost:5000/api/tickets' -Method Post -Headers @{ Authorization = "Bearer $($login.token)" } -ContentType 'application/json' -Body '{"title":"Script test","description":"testing create","priority":"high","status":"open"}'
  Write-Output 'CREATE_OK:'
  $res | ConvertTo-Json -Depth 5
} catch {
  Write-Output 'CREATE_ERROR'
  Write-Output $_.Exception.Message
  if ($_.Exception.Response) {
    $sr = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    Write-Output 'RESPONSE_BODY:'
    Write-Output $sr.ReadToEnd()
  }
}
