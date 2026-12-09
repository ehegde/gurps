# deploy-local.ps1
# Builds the GURPS system and copies the output to the local Foundry VTT installation.

$ErrorActionPreference = 'Stop'

$foundryTarget = "$env:LOCALAPPDATA\FoundryVTT\Data\systems\gurps"
$distDir       = Join-Path $PSScriptRoot 'dist'

Write-Host "==> Checking dependencies..." -ForegroundColor Cyan
if (-not (Test-Path "$PSScriptRoot\node_modules")) {
    npm install --prefer-offline --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { Write-Host "npm install failed." -ForegroundColor Red; exit 1 }
}


if (Test-Path "$PSScriptRoot\dist") { Remove-Item -Recurse -Force "$PSScriptRoot\dist" }
if (Test-Path "$PSScriptRoot\.tsbuildinfo") { Remove-Item -Force "$PSScriptRoot\.tsbuildinfo" }

Write-Host "==> Building styles..." -ForegroundColor Cyan
npx sass --no-source-map --style=compressed gurps.scss:dist/gurps.css
if ($LASTEXITCODE -ne 0) { Write-Host "build:styles failed." -ForegroundColor Red; exit 1 }

Write-Host "==> Copying static files..." -ForegroundColor Cyan
npx node build/cpx.js
if ($LASTEXITCODE -ne 0) { Write-Host "build:static failed." -ForegroundColor Red; exit 1 }

Write-Host "==> Compiling TypeScript..." -ForegroundColor Cyan
npx tsc
if ($LASTEXITCODE -ne 0) { Write-Host "build:code failed." -ForegroundColor Red; exit 1 }

Write-Host "==> Deploying to $foundryTarget ..." -ForegroundColor Cyan

# /MIR  - mirror: copies new/updated files and removes files deleted from dist
# /NFL  - no file list (less noise)
# /NDL  - no dir list
# /NJH  - no job header
# /NJS  - no job summary
robocopy $distDir $foundryTarget /MIR /NFL /NDL /NJH /NJS

# robocopy exit codes < 8 are success (0=no change, 1=copied, 2=extra deleted, etc.)
if ($LASTEXITCODE -ge 8) {
    Write-Host "Robocopy reported an error (exit code $LASTEXITCODE)." -ForegroundColor Red
    exit 1
}

Write-Host "==> Done. Reload Foundry to pick up changes." -ForegroundColor Green
