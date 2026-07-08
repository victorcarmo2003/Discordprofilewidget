$ErrorActionPreference = "Stop"

$taskName = "HakorDiscordProfileWidgetBatcher"
$project = Resolve-Path (Join-Path $PSScriptRoot "..")
$startScript = Join-Path $project "scripts\start-widget-tray.ps1"

if (-not (Test-Path -LiteralPath $startScript)) {
  throw "Missing start script: $startScript"
}

$action = New-ScheduledTaskAction `
  -Execute "powershell.exe" `
  -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$startScript`"" `
  -WorkingDirectory $project

$trigger = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
$principal = New-ScheduledTaskPrincipal `
  -UserId "$env:USERDOMAIN\$env:USERNAME" `
  -LogonType Interactive `
  -RunLevel Limited

$settings = New-ScheduledTaskSettingsSet `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -StartWhenAvailable `
  -ExecutionTimeLimit (New-TimeSpan -Minutes 5)

Register-ScheduledTask `
  -TaskName $taskName `
  -Action $action `
  -Trigger $trigger `
  -Principal $principal `
  -Settings $settings `
  -Description "Starts the HAKOR Discord profile widget tray controller at Windows logon." `
  -Force | Out-Null

Write-Output "Startup task installed: $taskName"
Write-Output "It will run at logon for $env:USERDOMAIN\$env:USERNAME"
Write-Output "Target: $startScript"
