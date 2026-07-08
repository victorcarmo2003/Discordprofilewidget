$ErrorActionPreference = "Stop"

$taskName = "HakorDiscordProfileWidgetBatcher"
$task = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue

if (-not $task) {
  Write-Output "Startup task is not installed: $taskName"
  exit 0
}

$info = Get-ScheduledTaskInfo -TaskName $taskName

Write-Output "Startup task is installed: $taskName"
Write-Output "State: $($task.State)"
Write-Output "Last run: $($info.LastRunTime)"
Write-Output "Last result: $($info.LastTaskResult)"
Write-Output "Next run: $($info.NextRunTime)"

