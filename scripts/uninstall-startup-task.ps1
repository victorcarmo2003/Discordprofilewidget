$ErrorActionPreference = "Stop"

$taskName = "HakorDiscordProfileWidgetBatcher"
$task = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue

if (-not $task) {
  Write-Output "Startup task is not installed: $taskName"
  exit 0
}

Unregister-ScheduledTask -TaskName $taskName -Confirm:$false
Write-Output "Startup task removed: $taskName"

