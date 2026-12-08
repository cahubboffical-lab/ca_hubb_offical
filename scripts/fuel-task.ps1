# Execute in PowerShell on your always-on Windows server after configuring .env locally.
# Run once every 6 hours with Windows Task Scheduler (as the account that hosts the website).
$root = Split-Path $PSScriptRoot -Parent
$envFile = Join-Path $root '.env'
Get-Content $envFile | ForEach-Object {
  if ($_ -match '^\s*(FUEL_CRON_SECRET|FUEL_SITE_URL)\s*=(.*)$') {
    [Environment]::SetEnvironmentVariable($matches[1],$matches[2].Trim().Trim('"',"'"),'Process')
  }
}
Set-Location $root
node .\scripts\fuel-cron.mjs
