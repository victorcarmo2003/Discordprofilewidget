$ErrorActionPreference = "Stop"

$project = Resolve-Path (Join-Path $PSScriptRoot "..")
$dataDir = Join-Path $project "data"
$logDir = Join-Path $project "logs"
$pidFile = Join-Path $dataDir "widget-tray.pid"
$runScript = Join-Path $project "scripts\run-widget-tray.ps1"

New-Item -ItemType Directory -Force -Path $dataDir, $logDir | Out-Null

if (Test-Path -LiteralPath $pidFile) {
  $existingPid = (Get-Content -LiteralPath $pidFile -Raw).Trim()
  if ($existingPid -and (Get-Process -Id ([int]$existingPid) -ErrorAction SilentlyContinue)) {
    Write-Output "Widget tray is already running. PID: $existingPid"
    exit 0
  }
}

$process = Start-Process -FilePath "powershell.exe" `
  -ArgumentList "-NoProfile", "-STA", "-ExecutionPolicy", "Bypass", "-File", "`"$runScript`"" `
  -WindowStyle Hidden `
  -PassThru

Set-Content -LiteralPath $pidFile -Value $process.Id
Write-Output "Widget tray started. PID: $($process.Id)"

