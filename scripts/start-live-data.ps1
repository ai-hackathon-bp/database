param([switch]$LocalAi, [switch]$Mock, [switch]$Nvidia, [ValidateRange(1,65535)][int]$BackendPort=8080)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$env:BACKEND_PORT = $BackendPort.ToString()
$composeArgs = @('compose','-f','compose.yaml','-f','compose.live.yaml')
if ($Mock) { $env:AI_PROVIDER = 'mock' }
elseif ($LocalAi -or $Nvidia) { $composeArgs += @('-f','compose.ai.yaml') }
else { $composeArgs += @('-f','compose.cloud.yaml') }
if ($Nvidia) {
  if ($Mock) { throw '-Nvidia requires local AI; remove -Mock.' }
  $composeArgs += @('-f','../ai-runtime/compose.nvidia.yaml')
}
& docker @composeArgs up -d --build --wait
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
