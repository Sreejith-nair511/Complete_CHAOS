#!/usr/bin/env pwsh
# Clean and rebuild the Next.js frontend to fix webpack issues

Write-Host "=== Cleaning Frontend Build Cache ===" -ForegroundColor Cyan
Set-Location frontend

Write-Host "Removing node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force node_modules
    Write-Host "✓ node_modules removed" -ForegroundColor Green
} else {
    Write-Host "✓ node_modules doesn't exist" -ForegroundColor Green
}

Write-Host "Removing .next build cache..." -ForegroundColor Yellow
if (Test-Path ".next") {
    Remove-Item -Recurse -Force .next
    Write-Host "✓ .next removed" -ForegroundColor Green
} else {
    Write-Host "✓ .next doesn't exist" -ForegroundColor Green
}

Write-Host "Removing package-lock.json..." -ForegroundColor Yellow
if (Test-Path "package-lock.json") {
    Remove-Item -Force package-lock.json
    Write-Host "✓ package-lock.json removed" -ForegroundColor Green
} else {
    Write-Host "✓ package-lock.json doesn't exist" -ForegroundColor Green
}

Write-Host ""
Write-Host "=== Reinstalling Dependencies ===" -ForegroundColor Cyan
npm install --legacy-peer-deps

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "=== Frontend Rebuild Complete ===" -ForegroundColor Green
    Write-Host ""
    Write-Host "You can now run:" -ForegroundColor Yellow
    Write-Host "  npm run dev     # Development mode" -ForegroundColor White
    Write-Host "  npm run build   # Production build" -ForegroundColor White
    Write-Host "  npm start       # Production server" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "✗ Installation failed. Try running: npm install" -ForegroundColor Red
}

Set-Location ..
