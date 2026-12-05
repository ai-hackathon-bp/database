param([switch]$LocalAi, [switch]$Nvidia)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$composeArgs = @('compose','-f','compose.yaml','-f','compose.live.yaml')
if ($LocalAi) { $composeArgs += @('-f','compose.ai.yaml') }
if ($Nvidia) { $composeArgs += @('-f','../ai-runtime/compose.nvidia.yaml') }
& docker @composeArgs up -d --build --wait
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
