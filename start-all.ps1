#!/usr/bin/env pwsh
# Start all services for the PS1 Self-Healing System

Write-Host "=== PS1 Self-Healing System - Full Stack Startup ===" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
$dockerRunning = docker ps --format "{{.Names}}" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Docker is not running. Please start Docker Desktop first." -ForegroundColor Red
    exit 1
}

Write-Host "Starting backend services with Docker Compose..." -ForegroundColor Green
docker-compose up -d

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Backend services started" -ForegroundColor Green
    Start-Sleep -Seconds 3
} else {
    Write-Host "✗ Failed to start backend services" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Starting Next.js frontend..." -ForegroundColor Green
Set-Location frontend
npm run dev &
Set-Location ..

Write-Host ""
Write-Host "=== Services Started Successfully ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "🌐 Access Points:" -ForegroundColor Yellow
Write-Host "  Frontend (Next.js):     http://localhost:3000" -ForegroundColor White
Write-Host "  PS1 Backend API:        http://localhost:8000" -ForegroundColor White
Write-Host "  Grafana Dashboard:      http://localhost:3001 (admin/admin)" -ForegroundColor White
Write-Host "  Prometheus:             http://localhost:9090" -ForegroundColor White
Write-Host "  Gateway (Legacy):       http://localhost:8080" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C to stop the frontend (backend services will continue running)" -ForegroundColor Yellow
Write-Host "To stop everything: docker-compose down" -ForegroundColor Yellow
Write-Host ""

# Wait for frontend to finish
Wait-Process -Id $LAST.ID
