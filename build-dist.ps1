# Run in the EDMOR project root after merging the replacement files.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force -Path $dist | Out-Null
$sourceFiles = @('index.html', 'editorial.css', 'effects.css', 'reference-style.css', 'site-effects.js', 'tailu-twin.css', 'tailu-capsules.js', 'tailu-emote-rain-v6.css', 'tailu-emote-rain-v6.js', 'capability-strands.css', 'capability-strands.js', 'hero-strands-text.css', 'hero-strands-text.js', 'liquid-ascii-edmor.css', 'liquid-ascii-edmor.js', 'edmor-liquid-ascii-pro.css', 'edmor-liquid-ascii-pro.js', 'edmor-logo.png', 'edmor-mark.png', 'morris-hung.webp', 'edward-kuo.webp', 'kate-chen.webp', 'jason-huang.webp', 'ellis-wu.webp', 'amber.webp', 'CNAME')
foreach ($file in $sourceFiles) {
  $path = Join-Path $root $file
  if (Test-Path $path) { Copy-Item $path (Join-Path $dist $file) -Force }
  elseif ($file -in @('index.html', 'tailu-twin.css', 'tailu-capsules.js')) { throw "Missing required file: $file" }
  else { Write-Warning "Existing asset not found: $file" }
}
$srcAssets = Join-Path $root 'assets'
if (Test-Path $srcAssets) { Copy-Item $srcAssets (Join-Path $dist 'assets') -Recurse -Force }
Write-Host "Ready: $dist" -ForegroundColor Cyan
