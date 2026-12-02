# Generates the KASHI PWA / home-screen icons from simple brand shapes.
# Run: powershell -ExecutionPolicy Bypass -File scripts/generate-icons.ps1
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'public\icons'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function New-KashiIcon {
  param(
    [int]$Size,
    [string]$Path,
    [switch]$Maskable
  )

  $bitmap = New-Object System.Drawing.Bitmap($Size, $Size)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

  $red = [System.Drawing.ColorTranslator]::FromHtml('#C8001A')
  $redDark = [System.Drawing.ColorTranslator]::FromHtml('#9E0014')
  $cream = [System.Drawing.ColorTranslator]::FromHtml('#FFF8E7')

  $graphics.Clear($red)

  $darkBrush = New-Object System.Drawing.SolidBrush($redDark)
  $graphics.FillEllipse($darkBrush, $Size * 0.08, $Size * 0.08, $Size * 0.84, $Size * 0.84)

  $creamBrush = New-Object System.Drawing.SolidBrush($cream)
  $edge = $Size * 0.12
  $graphics.FillEllipse(
    $creamBrush,
    $Size * 0.14,
    $Size * 0.14,
    $Size - ($Size * 0.28),
    $Size - ($Size * 0.28)
  )
  $graphics.FillEllipse($darkBrush, $Size * 0.2, $Size * 0.2, $Size * 0.6, $Size * 0.6)

  $kFont = New-Object System.Drawing.Font(
    'Arial Black',
    [float]($Size * 0.5),
    [System.Drawing.FontStyle]::Bold,
    [System.Drawing.GraphicsUnit]::Pixel
  )
  $nameFont = New-Object System.Drawing.Font(
    'Arial Black',
    [float]($Size * 0.058),
    [System.Drawing.FontStyle]::Bold,
    [System.Drawing.GraphicsUnit]::Pixel
  )

  $center = New-Object System.Drawing.StringFormat
  $center.Alignment = [System.Drawing.StringAlignment]::Center
  $center.LineAlignment = [System.Drawing.StringAlignment]::Center

  $kRect = [System.Drawing.RectangleF]::new(
    [float]0,
    [float]($Size * 0.14),
    [float]$Size,
    [float]($Size * 0.52)
  )
  $nameRect = [System.Drawing.RectangleF]::new(
    [float]0,
    [float]($Size * 0.67),
    [float]$Size,
    [float]($Size * 0.1)
  )

  $graphics.DrawString('K', $kFont, $creamBrush, $kRect, $center)
  $graphics.DrawString('KASHI', $nameFont, $creamBrush, $nameRect, $center)

  $bitmap.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)

  $graphics.Dispose()
  $bitmap.Dispose()
  $kFont.Dispose()
  $nameFont.Dispose()
  $creamBrush.Dispose()
  $darkBrush.Dispose()
  $center.Dispose()

  Write-Host "wrote $Path ($Size x $Size)"
}

New-KashiIcon -Size 192 -Path (Join-Path $outDir 'kashi-192.png')
New-KashiIcon -Size 512 -Path (Join-Path $outDir 'kashi-512.png')
New-KashiIcon -Size 512 -Path (Join-Path $outDir 'kashi-maskable-512.png') -Maskable
New-KashiIcon -Size 180 -Path (Join-Path $outDir 'apple-touch-icon.png')
