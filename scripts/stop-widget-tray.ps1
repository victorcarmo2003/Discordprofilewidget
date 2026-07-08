$ErrorActionPreference = "Stop"

$project = Resolve-Path (Join-Path $PSScriptRoot "..")
$pidFile = Join-Path $project "data\widget-tray.pid"

if (-not (Test-Path -LiteralPath $pidFile)) {
  Write-Output "Widget tray is not running."
  exit 0
}

$pidText = (Get-Content -LiteralPath $pidFile -Raw).Trim()
$process = if ($pidText) { Get-Process -Id ([int]$pidText) -ErrorAction SilentlyContinue } else { $null }

if ($process) {
  Stop-Process -Id $process.Id -Force
  Write-Output "Widget tray stopped. PID: $pidText"
} else {
  Write-Output "Widget tray process was not found. Clearing stale PID."
}

Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue

