$ErrorActionPreference = "Stop"

$project = Resolve-Path (Join-Path $PSScriptRoot "..")
$pidFile = Join-Path $project "data\widget-batcher.pid"
$logFile = Join-Path $project "logs\widget-batcher.log"

if (-not (Test-Path -LiteralPath $pidFile)) {
  Write-Output "Widget batcher is not running."
  exit 0
}

$pidText = (Get-Content -LiteralPath $pidFile -Raw).Trim()
$process = if ($pidText) { Get-Process -Id ([int]$pidText) -ErrorAction SilentlyContinue } else { $null }

if ($process) {
  Write-Output "Widget batcher is running. PID: $pidText"
  Write-Output "Log: $logFile"
  if (Test-Path -LiteralPath $logFile) {
    Write-Output ""
    Write-Output "Last log lines:"
    Get-Content -LiteralPath $logFile -Tail 8
  }
} else {
  Write-Output "Widget batcher is not running, but a stale PID file exists."
}

