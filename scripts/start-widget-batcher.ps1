$ErrorActionPreference = "Stop"

$project = Resolve-Path (Join-Path $PSScriptRoot "..")
$dataDir = Join-Path $project "data"
$logDir = Join-Path $project "logs"
$pidFile = Join-Path $dataDir "widget-batcher.pid"
$logFile = Join-Path $logDir "widget-batcher.log"

New-Item -ItemType Directory -Force -Path $dataDir, $logDir | Out-Null

if (Test-Path -LiteralPath $pidFile) {
  $existingPid = (Get-Content -LiteralPath $pidFile -Raw).Trim()
  if ($existingPid -and (Get-Process -Id ([int]$existingPid) -ErrorAction SilentlyContinue)) {
    Write-Output "Widget batcher is already running. PID: $existingPid"
    exit 0
  }
}

$command = "Set-Location -LiteralPath '$project'; npm run batcher:run *>> '$logFile'"
$process = Start-Process -FilePath "powershell.exe" `
  -ArgumentList "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", $command `
  -WindowStyle Hidden `
  -PassThru

Set-Content -LiteralPath $pidFile -Value $process.Id
Write-Output "Widget batcher started. PID: $($process.Id)"
Write-Output "Log: $logFile"

