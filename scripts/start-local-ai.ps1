param([switch]$Cpu, [int]$BackendPort = 8080)
$ErrorActionPreference = 'Stop'
$previousPort = $env:BACKEND_PORT
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
  foreach ($repo in @('backend','frontend','ai-runtime')) {
    if (-not (Test-Path "../$repo")) { throw "Clone ai-hackathon-bp/$repo alongside database first." }
  }
  if (-not (Test-Path '.env')) { Copy-Item '.env.example' '.env' }
  $env:BACKEND_PORT = "$BackendPort"
  $composeArgs = @('compose','-f','compose.yaml','-f','compose.ai.yaml')
  if (-not $Cpu) { $composeArgs += @('-f','../ai-runtime/compose.nvidia.yaml') }
  & docker @composeArgs up -d --build --wait --wait-timeout 1800
  if ($LASTEXITCODE -ne 0) { throw 'Deployment failed. Inspect docker compose logs; do not delete volumes.' }
  Write-Output 'BasketTwin ready: http://localhost:5173'
  & docker @composeArgs exec ollama ollama list
} finally {
  $env:BACKEND_PORT = $previousPort
  Pop-Location
}
