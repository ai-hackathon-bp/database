param([switch]$LocalAi, [switch]$Mock, [switch]$Nvidia)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$composeArgs = @('compose','-f','compose.yaml','-f','compose.live.yaml')
if (!$Mock) { $composeArgs += @('-f','compose.ai.yaml') } else { $env:AI_PROVIDER = 'mock' }
if ($Nvidia) {
  if ($Mock) { throw '-Nvidia requires local AI; remove -Mock.' }
  $composeArgs += @('-f','../ai-runtime/compose.nvidia.yaml')
}
& docker @composeArgs up -d --build --wait
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
