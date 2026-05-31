$ErrorActionPreference = 'Stop'

$repoPath = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$distPath = Join-Path $repoPath 'dist'
$stagingPath = Join-Path $distPath 'docs-package'
$zipPath = Join-Path $distPath 'generated_Image_Prompt-docs.zip'

if (Test-Path $stagingPath) {
  Remove-Item -LiteralPath $stagingPath -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $stagingPath | Out-Null
New-Item -ItemType Directory -Force -Path $distPath | Out-Null

$items = @(
  'README.md',
  'AGENTS.md',
  'SKILL.md',
  'TODO.md',
  'Issues',
  'package.json',
  'docs'
)

foreach ($item in $items) {
  $source = Join-Path $repoPath $item
  if (!(Test-Path $source)) {
    throw "Missing docs package item: $item"
  }
  $target = Join-Path $stagingPath $item
  if ((Get-Item $source).PSIsContainer) {
    Copy-Item -LiteralPath $source -Destination $target -Recurse -Force
  } else {
    Copy-Item -LiteralPath $source -Destination $target -Force
  }
}

if (Test-Path $zipPath) {
  Remove-Item -LiteralPath $zipPath -Force
}
Compress-Archive -Path (Join-Path $stagingPath '*') -DestinationPath $zipPath -Force
Write-Host "package-docs: PASS $zipPath"
