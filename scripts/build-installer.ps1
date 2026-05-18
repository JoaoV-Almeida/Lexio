# build-installer.ps1
# Builds the Lexio desktop installer (.exe) for Windows.
# Run from the project root: .\scripts\build-installer.ps1

param(
  [switch]$SkipPyInstaller,
  [switch]$SkipFrontend
)

$ErrorActionPreference = "Stop"
$ROOT     = Split-Path $PSScriptRoot -Parent
$BACKEND  = Join-Path $ROOT "backend"
$FRONTEND = Join-Path $ROOT "frontend"
$ELECTRON = Join-Path $ROOT "electron"

Write-Host "`n=== Lexio Desktop Build ===" -ForegroundColor Cyan

# ── 1. Build Next.js frontend
if (-not $SkipFrontend) {
  Write-Host "`n[1/4] Building Next.js frontend..." -ForegroundColor Yellow
  Set-Location $FRONTEND
  npm run build
  if ($LASTEXITCODE -ne 0) { throw "Frontend build failed" }
}

# ── 2. Bundle Python backend with PyInstaller
if (-not $SkipPyInstaller) {
  Write-Host "`n[2/4] Bundling Python backend with PyInstaller..." -ForegroundColor Yellow
  Set-Location $BACKEND

  $venvPip        = Join-Path $BACKEND "venv\Scripts\pip.exe"
  $venvPyInstaller= Join-Path $BACKEND "venv\Scripts\pyinstaller.exe"
  $venvPython     = Join-Path $BACKEND "venv\Scripts\python.exe"

  # Install pyinstaller into the venv if not present
  if (-not (Test-Path $venvPyInstaller)) {
    & $venvPip install pyinstaller
  }

  & $venvPyInstaller `
    --onefile `
    --name backend `
    --distpath (Join-Path $ROOT "electron\resources") `
    --workpath (Join-Path $BACKEND "build\_pyinstaller") `
    --specpath (Join-Path $BACKEND "build") `
    --hidden-import=uvicorn.logging `
    --hidden-import=uvicorn.loops `
    --hidden-import=uvicorn.loops.auto `
    --hidden-import=uvicorn.protocols `
    --hidden-import=uvicorn.protocols.http `
    --hidden-import=uvicorn.protocols.http.auto `
    --hidden-import=uvicorn.lifespan `
    --hidden-import=uvicorn.lifespan.on `
    --hidden-import=passlib.handlers.bcrypt `
    --collect-all=langchain `
    --collect-all=langgraph `
    (Join-Path $BACKEND "app\main.py")

  if ($LASTEXITCODE -ne 0) { throw "PyInstaller build failed" }
  Write-Host "✓ backend.exe created" -ForegroundColor Green
}

# ── 3. Copy .env to resources
Write-Host "`n[3/4] Copying config..." -ForegroundColor Yellow
$envSrc = Join-Path $BACKEND ".env"
$envDst = Join-Path $ELECTRON "resources\backend\.env"
New-Item -ItemType Directory -Force -Path (Split-Path $envDst) | Out-Null
Copy-Item $envSrc $envDst -Force

# ── 4. Build Electron installer
Write-Host "`n[4/4] Building Electron installer..." -ForegroundColor Yellow
Set-Location $ELECTRON
npm run build

$distDir = Join-Path $ROOT "dist"
Write-Host "`n✅ Build complete! Installer is in: $distDir" -ForegroundColor Green
Set-Location $ROOT
