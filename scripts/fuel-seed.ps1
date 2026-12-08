# Run in a second PowerShell window AFTER restarting Next.js on port 3002.
# Reads the private secret locally, never prints it, calls server-side refresh.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$envFile = Join-Path $root '.env'
if (-not (Test-Path -LiteralPath $envFile)) { throw 'Missing .env; run fuel-setup.ps1 first.' }
$settings = @{}
Get-Content -LiteralPath $envFile | ForEach-Object {
  if ($_ -match '^\s*(FUEL_CRON_SECRET|FUEL_SITE_URL)\s*=(.*)$') {
    $settings[$Matches[1]] = $Matches[2].Trim().Trim('"',"'")
  }
}
$secret = $settings['FUEL_CRON_SECRET']
$site = $settings['FUEL_SITE_URL']
if ([string]::IsNullOrWhiteSpace($secret) -or [string]::IsNullOrWhiteSpace($site)) { throw 'Fuel settings missing. Run fuel-setup.ps1.' }
if (-not ($site -match '^http://localhost:\d+$' -or $site -match '^http://127\.0\.0\.1:\d+$')) { throw 'For local setup, FUEL_SITE_URL must point to localhost.' }
Write-Host 'Updating Petrol and Diesel from AutoOnes through local CA HUBB server...' -ForegroundColor Cyan
try {
  $result = Invoke-RestMethod -Uri ($site.TrimEnd('/') + '/api/fuel/refresh') -Method POST -Headers @{ 'x-fuel-cron-secret'=$secret } -TimeoutSec 30
  Write-Host "Fuel update succeeded: $($result.updated) prices saved" -ForegroundColor Green
  $fuel = Invoke-RestMethod -Uri ($site.TrimEnd('/') + '/api/fuel') -Method GET -TimeoutSec 15
  foreach ($key in @('petrol_super','high_speed_diesel')) {
    $row = $fuel.prices.$key
    if ($null -ne $row -and $row.price -gt 0) { Write-Host "${key}: PKR $($row.price)" -ForegroundColor Green }
    else { Write-Host "${key}: no saved rate" -ForegroundColor Yellow }
  }
} catch {
  $status = $null
  if ($_.Exception.Response) { try { $status = [int]$_.Exception.Response.StatusCode } catch {} }
  Write-Host "Refresh failed. HTTP status: $status. Check that server is running and restart after configuring .env." -ForegroundColor Red
  throw 'Fuel refresh was not successful; previously saved values have not been overwritten.'
}
