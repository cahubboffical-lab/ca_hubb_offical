$ErrorActionPreference = 'Stop'
$project = Split-Path $PSScriptRoot -Parent
$logDir = Join-Path $env:LOCALAPPDATA 'CA-HUBB-Fuel-Logs'
New-Item -ItemType Directory -Path $logDir -Force | Out-Null
$log = Join-Path $logDir 'fuel-refresh.log'
Set-Location -LiteralPath $project
$stamp = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
"[$stamp] Refresh started" | Out-File -LiteralPath $log -Append -Encoding utf8
& node '.\scripts\fuel-refresh-offline-v57.cjs' 2>&1 | Out-File -LiteralPath $log -Append -Encoding utf8
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }