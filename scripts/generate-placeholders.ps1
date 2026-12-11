# Generates the warm, abstract placeholder artwork used by the demo museum.
# Run from the repository root:  powershell -ExecutionPolicy Bypass -File scripts/generate-placeholders.ps1
Add-Type -AssemblyName System.Drawing

$root = Join-Path $PSScriptRoot '..\public\assets\memories'
New-Item -ItemType Directory -Force -Path $root | Out-Null

# Her favourite colour, in twenty slightly different lights.
$palettes = @(
  @('#E3BCC0', '#754A50', '#FAEDEB', '#C77E89'),
  @('#D9A6AE', '#6E464F', '#F8ECEA', '#C98D98'),
  @('#E7C4BE', '#7A544C', '#FAF0E8', '#C78C8D'),
  @('#D7AAB6', '#6E4B58', '#F9EEF0', '#C28697'),
  @('#E2B6AD', '#734B48', '#FAEFE8', '#C68885'),
  @('#E8CDD1', '#7A5B61', '#FBF3F1', '#D29AA4'),
  @('#D8A2A8', '#664147', '#F9EBE9', '#B97C86'),
  @('#E1BBC8', '#70515D', '#FAEFF3', '#C990A0'),
  @('#EDD3D1', '#78575A', '#FCF4EF', '#D3A2A2'),
  @('#D6A4A2', '#6D4747', '#FAEEEA', '#C58683'),
  @('#DFC0B3', '#77554A', '#FBF1E9', '#CC978A'),
  @('#E6B9BC', '#745055', '#FAEFEF', '#CE8C95'),
  @('#DDB6AF', '#76544D', '#FAF0EA', '#C58C81'),
  @('#D6ACB7', '#6C4A56', '#F9EFF2', '#BF8796'),
  @('#E5C8C1', '#765A53', '#FCF3EE', '#D29D98'),
  @('#DBAEB4', '#70484F', '#FAEDED', '#C27F8A'),
  @('#E9CED3', '#7B5B63', '#FBF3F3', '#D4A1AA'),
  @('#D6A6A0', '#6F4845', '#FAEEEA', '#C68582'),
  @('#E8BEC2', '#774F55', '#FAF0F1', '#CB8A93'),
  @('#E2C4B9', '#78584E', '#FBF2EB', '#CF988A')
)

function New-Placeholder {
  param(
    [int]$Number,
    [string]$Path,
    [bool]$IsVideo,
    [bool]$IsPersonal = $false
  )

  $w = 1200
  $h = 800
  $bmp = New-Object System.Drawing.Bitmap($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $rng = [System.Random]::new(2020 + $Number)

  $palette = $palettes[($Number - 1) % $palettes.Count]
  $start = [System.Drawing.ColorTranslator]::FromHtml($palette[0])
  $deep = [System.Drawing.ColorTranslator]::FromHtml($palette[1])
  $paper = [System.Drawing.ColorTranslator]::FromHtml($palette[2])
  $accent = [System.Drawing.ColorTranslator]::FromHtml($palette[3])

  $rect = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
  $gradient = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $paper, $start, 55)
  $g.FillRectangle($gradient, $rect)

  # Soft, abstract gallery still-life forms.
  $wash = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(92, $accent))
  $g.FillEllipse($wash, 710, -230, 760, 760)
  $wash2 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(62, $deep))
  $g.FillEllipse($wash2, -280, 500, 710, 710)

  $archColor = [System.Drawing.Color]::FromArgb(42, $deep)
  $archBrush = New-Object System.Drawing.SolidBrush($archColor)
  $archPath = New-Object System.Drawing.Drawing2D.GraphicsPath
  $x = 180 + $rng.Next(-35, 35)
  $y = 140 + $rng.Next(-20, 25)
  $archW = 380 + $rng.Next(-30, 45)
  $archH = 500 + $rng.Next(-30, 60)
  $archPath.AddArc($x, $y, $archW, $archW, 180, 180)
  $archPath.AddLine($x + $archW, $y + ($archW / 2), $x + $archW, $y + $archH)
  $archPath.AddLine($x + $archW, $y + $archH, $x, $y + $archH)
  $archPath.AddLine($x, $y + $archH, $x, $y + ($archW / 2))
  $archPath.CloseFigure()
  $g.FillPath($archBrush, $archPath)

  $circleBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(145, $accent))
  $sunSize = 130 + $rng.Next(0, 70)
  $g.FillEllipse($circleBrush, 740 + $rng.Next(-70, 80), 180 + $rng.Next(-20, 60), $sunSize, $sunSize)

  # Thin, hand-drawn-feeling botanical lines.
  $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(98, $deep), 2.2)
  $stemX = 955 + $rng.Next(-40, 30)
  $stemY = 640
  $g.DrawBezier($pen, $stemX, $stemY, $stemX - 35, 520, $stemX + 45, 390, $stemX + 8, 245)
  for ($leaf = 0; $leaf -lt 5; $leaf++) {
    $ly = 300 + ($leaf * 66)
    $lx = $stemX + [Math]::Sin($leaf * 1.4) * 28
    $leafPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(75, $deep), 1.8)
    $g.DrawEllipse($leafPen, $lx - 50, $ly, 62, 24)
    $leafPen.Dispose()
  }
  $pen.Dispose()

  # Grain.
  $grainPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(15, 60, 42, 35), 1)
  for ($i = 0; $i -lt 340; $i++) {
    $gx = $rng.Next(0, $w)
    $gy = $rng.Next(0, $h)
    $g.DrawLine($grainPen, $gx, $gy, $gx + $rng.Next(1, 5), $gy + $rng.Next(0, 2))
  }
  $grainPen.Dispose()

  # Editorial number and small caption.
  $ink = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(218, $deep))
  $smallInk = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(185, $deep))
  $numberSize = if ($IsPersonal) { 120 } else { 112 }
  $numberFont = New-Object System.Drawing.Font('Georgia', $numberSize, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $labelFont = New-Object System.Drawing.Font('Segoe UI', 18, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $smallFont = New-Object System.Drawing.Font('Segoe UI', 15, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $smallCaps = New-Object System.Drawing.Font('Segoe UI Semibold', 17, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)

  if ($IsPersonal) {
    $g.DrawString('A MESSAGE FOR YOU', $smallCaps, $ink, 82, 66)
    $g.DrawString('for all the', $labelFont, $smallInk, 82, 480)
    $g.DrawString('birthdays to come.', $numberFont, $ink, 76, 500)
  } else {
    $numberText = ('{0:D2}' -f $Number)
    $g.DrawString($numberText, $numberFont, $ink, 72, 585)
    $g.DrawString('OUR LITTLE MUSEUM', $smallCaps, $ink, 82, 70)
    $g.DrawString('placeholder memory', $labelFont, $smallInk, 755, 716)
    if ($IsVideo) {
      $g.DrawString('a moving memory', $smallFont, $smallInk, 780, 745)
    }
  }

  if ($IsPersonal) {
    $heartPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(140, $deep), 2)
    $hp = New-Object System.Drawing.Drawing2D.GraphicsPath
    $hp.StartFigure()
    $hp.AddBezier(1028, 240, 1028, 205, 975, 200, 975, 225)
    $hp.AddBezier(975, 225, 975, 260, 1012, 280, 1028, 295)
    $hp.AddBezier(1028, 295, 1044, 280, 1081, 260, 1081, 225)
    $hp.AddBezier(1081, 225, 1081, 200, 1028, 205, 1028, 240)
    $g.DrawPath($heartPen, $hp)
    $hp.Dispose()
    $heartPen.Dispose()
  }

  # A soft inner border like a print margin.
  $borderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(70, 255, 249, 238), 2)
  $g.DrawRectangle($borderPen, 30, 30, $w - 61, $h - 61)
  $borderPen.Dispose()

  $bmp.Save($Path, [System.Drawing.Imaging.ImageFormat]::Jpeg)

  $grainPen.Dispose()
  $borderPen.Dispose()
  $numberFont.Dispose()
  $labelFont.Dispose()
  $smallFont.Dispose()
  $smallCaps.Dispose()
  $ink.Dispose()
  $smallInk.Dispose()
  $archBrush.Dispose()
  $wash.Dispose()
  $wash2.Dispose()
  $circleBrush.Dispose()
  $gradient.Dispose()
  $archPath.Dispose()
  $g.Dispose()
  $bmp.Dispose()
}

$videoNumbers = @(2, 15)
foreach ($n in 1..20) {
  $name = ('{0:D2}' -f $n)
  if ($videoNumbers -contains $n) {
    New-Placeholder -Number $n -Path (Join-Path $root "$name-poster.jpg") -IsVideo $true
  } else {
    New-Placeholder -Number $n -Path (Join-Path $root "$name.jpg") -IsVideo $false
  }
}

New-Placeholder -Number 21 -Path (Join-Path (Split-Path $root -Parent) 'personal-message-poster.jpg') -IsVideo $false -IsPersonal $true
Write-Host 'Placeholder artwork generated.'
