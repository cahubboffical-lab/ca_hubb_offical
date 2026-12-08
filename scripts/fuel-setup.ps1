# Run from PowerShell after restoring your own .env (one-time setup).
# Creates only missing fuel configuration; does not alter existing API credentials.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$envFile = Join-Path $root '.env'
if (-not (Test-Path -LiteralPath $envFile)) { throw 'Missing .env. Copy your original .env to this project first.' }
$lines = @(Get-Content -LiteralPath $envFile)
function HasNonEmptySetting([string]$name) {
  foreach ($line in $lines) {
    if ($line -match ('^\s*' + [regex]::Escape($name) + '\s*=\s*(.+?)\s*$')) {
      if (-not [string]::IsNullOrWhiteSpace($Matches[1])) { return $true }
    }
  }
  return $false
}
function RandomSecret {
  $bytes = New-Object byte[] 48
  $generator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  try { $generator.GetBytes($bytes) } finally { $generator.Dispose() }
  return [Convert]::ToBase64String($bytes).Replace('+','-').Replace('/','_').TrimEnd('=')
}
$dir = Join-Path $env:LOCALAPPDATA 'CA-HUBB-Fuel-Data'
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$values = [ordered]@{
  FUEL_CRON_SECRET = (RandomSecret)
  FUEL_ADMIN_SECRET = (RandomSecret)
  FUEL_DB_PATH = ((Join-Path $dir 'fuel.sqlite') -replace '\\','/')
  FUEL_SITE_URL = 'http://localhost:3002'
}
foreach ($key in $values.Keys) {
  if (-not (HasNonEmptySetting $key)) {
    Add-Content -LiteralPath $envFile -Value ("$key=$($values[$key])")
    Write-Host "$key configured" -ForegroundColor Green
  } else {
    Write-Host "$key already configured; preserved" -ForegroundColor Yellow
  }
}
Write-Host 'Fuel environment setup complete. RESTART the Next.js dev server before seeding.' -ForegroundColor Green
