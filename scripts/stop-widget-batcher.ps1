$ErrorActionPreference = "Stop"

$project = Resolve-Path (Join-Path $PSScriptRoot "..")
$pidFile = Join-Path $project "data\widget-batcher.pid"

if (-not (Test-Path -LiteralPath $pidFile)) {
  Write-Output "Widget batcher is not running."
  exit 0
}

$pidText = (Get-Content -LiteralPath $pidFile -Raw).Trim()
if (-not $pidText) {
  Remove-Item -LiteralPath $pidFile -Force
  Write-Output "Widget batcher is not running."
  exit 0
}

$process = Get-Process -Id ([int]$pidText) -ErrorAction SilentlyContinue
if ($process) {
  Stop-Process -Id $process.Id -Force
  Write-Output "Widget batcher stopped. PID: $pidText"
} else {
  Write-Output "Widget batcher process was not found. Clearing stale PID."
}

Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue

