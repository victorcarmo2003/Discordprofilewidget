$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$project = Resolve-Path (Join-Path $PSScriptRoot "..")
$dataDir = Join-Path $project "data"
$logDir = Join-Path $project "logs"
$assetsDir = Join-Path $project "assets"
$trayPidFile = Join-Path $dataDir "widget-tray.pid"
$batcherPidFile = Join-Path $dataDir "widget-batcher.pid"
$batcherLogFile = Join-Path $logDir "widget-batcher.log"
$trayLogFile = Join-Path $logDir "widget-tray.log"
$widgetDataFile = Join-Path $project "widget-data.local.json"
$iconFile = Join-Path $assetsDir "tray-icon.ico"
$startBatcherScript = Join-Path $project "scripts\start-widget-batcher.ps1"
$stopBatcherScript = Join-Path $project "scripts\stop-widget-batcher.ps1"

New-Item -ItemType Directory -Force -Path $dataDir, $logDir, $assetsDir | Out-Null
Set-Content -LiteralPath $trayPidFile -Value $PID

function Write-TrayLog {
  param([string]$Message)
  Add-Content -LiteralPath $trayLogFile -Value "[$([DateTime]::UtcNow.ToString("o"))] $Message"
}

function Ensure-TrayIcon {
  if (Test-Path -LiteralPath $iconFile) {
    return
  }

  $bitmap = New-Object System.Drawing.Bitmap 64, 64
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.Clear([System.Drawing.Color]::Transparent)

  $background = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 8, 8, 16))
  $neonBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 0, 212, 255))
  $neonPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 0, 212, 255)), 3
  $font = New-Object System.Drawing.Font "Consolas", 34, ([System.Drawing.FontStyle]::Bold)

  $graphics.FillEllipse($background, 3, 3, 58, 58)
  $graphics.DrawEllipse($neonPen, 5, 5, 54, 54)
  $graphics.DrawString("H", $font, $neonBrush, 17, 11)

  $handle = $bitmap.GetHicon()
  $icon = [System.Drawing.Icon]::FromHandle($handle)
  $stream = [System.IO.File]::Create($iconFile)
  try {
    $icon.Save($stream)
  } finally {
    $stream.Dispose()
    $icon.Dispose()
    $font.Dispose()
    $neonPen.Dispose()
    $neonBrush.Dispose()
    $background.Dispose()
    $graphics.Dispose()
    $bitmap.Dispose()
  }
}

function Get-BatcherProcess {
  if (-not (Test-Path -LiteralPath $batcherPidFile)) {
    return $null
  }

  $pidText = (Get-Content -LiteralPath $batcherPidFile -Raw).Trim()
  if (-not $pidText) {
    return $null
  }

  return Get-Process -Id ([int]$pidText) -ErrorAction SilentlyContinue
}

function Get-WidgetFieldValue {
  param(
    [Parameter(Mandatory = $true)][object]$Payload,
    [Parameter(Mandatory = $true)][string]$Name,
    [string]$Default = "?"
  )

  $field = $Payload.data.dynamic | Where-Object { $_.name -eq $Name } | Select-Object -First 1
  if (-not $field) {
    return $Default
  }

  return [string]$field.value
}

function Get-TooltipText {
  $running = [bool](Get-BatcherProcess)
  $status = if ($running) { "ON" } else { "OFF" }
  $contribution = "?"
  $live = "?"

  if (Test-Path -LiteralPath $widgetDataFile) {
    try {
      $payload = Get-Content -LiteralPath $widgetDataFile -Raw | ConvertFrom-Json
      $contribution = Get-WidgetFieldValue -Payload $payload -Name "contribution"
      $live = Get-WidgetFieldValue -Payload $payload -Name "live"
      if ($live -eq "?") {
        $live = Get-WidgetFieldValue -Payload $payload -Name "liveplayers"
      }
    } catch {
      Write-TrayLog "Failed to read widget data: $($_.Exception.Message)"
    }
  }

  $text = "H4K0R Widget $status | C:$contribution | Live:$live"
  if ($text.Length -gt 63) {
    return $text.Substring(0, 63)
  }

  return $text
}

function Open-OutputWindow {
  $escapedLog = $batcherLogFile.Replace("'", "''")
  $command = @"
`$Host.UI.RawUI.WindowTitle = 'H4K0R Widget Batcher'
`$logFile = '$escapedLog'
Write-Host 'H4K0R Discord Profile Widget - live output'
Write-Host ''
if (Test-Path -LiteralPath `$logFile) {
  Get-Content -LiteralPath `$logFile -Tail 50 -Wait
} else {
  Write-Host "Log not found: `$logFile"
  Read-Host 'Press Enter to close'
}
"@

  $encoded = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($command))
  Start-Process -FilePath "cmd.exe" -ArgumentList "/d /k title H4K0R Widget Batcher && powershell.exe -NoProfile -ExecutionPolicy Bypass -EncodedCommand $encoded"
}

function Start-Batcher {
  & $startBatcherScript | Out-Null
  Update-Tooltip
}

function Stop-Batcher {
  & $stopBatcherScript | Out-Null
  Update-Tooltip
}

function Update-Tooltip {
  if ($script:notifyIcon) {
    $script:notifyIcon.Text = Get-TooltipText
  }
}

Ensure-TrayIcon
Write-TrayLog "Tray process started. PID: $PID"

$script:notifyIcon = New-Object System.Windows.Forms.NotifyIcon
$script:notifyIcon.Icon = New-Object System.Drawing.Icon($iconFile)
$script:notifyIcon.Text = Get-TooltipText
$script:notifyIcon.Visible = $true

$menu = New-Object System.Windows.Forms.ContextMenuStrip
$openItem = $menu.Items.Add("Open output")
$startItem = $menu.Items.Add("Start batcher")
$stopItem = $menu.Items.Add("Stop batcher")
$refreshItem = $menu.Items.Add("Refresh tooltip")
[void]$menu.Items.Add("-")
$exitItem = $menu.Items.Add("Exit tray")

$openItem.add_Click({ Open-OutputWindow })
$startItem.add_Click({ Start-Batcher })
$stopItem.add_Click({ Stop-Batcher })
$refreshItem.add_Click({ Update-Tooltip })
$exitItem.add_Click({
  Write-TrayLog "Tray exit requested."
  [System.Windows.Forms.Application]::Exit()
})

$script:notifyIcon.ContextMenuStrip = $menu
$script:notifyIcon.add_MouseClick({
  param($Sender, $EventArgs)
  if ($EventArgs.Button -eq [System.Windows.Forms.MouseButtons]::Left) {
    Open-OutputWindow
  }
})

$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = 30000
$timer.add_Tick({ Update-Tooltip })
$timer.Start()

try {
  [System.Windows.Forms.Application]::Run()
} finally {
  $timer.Stop()
  $timer.Dispose()
  $script:notifyIcon.Visible = $false
  $script:notifyIcon.Dispose()
  Remove-Item -LiteralPath $trayPidFile -Force -ErrorAction SilentlyContinue
  Write-TrayLog "Tray process stopped."
}
