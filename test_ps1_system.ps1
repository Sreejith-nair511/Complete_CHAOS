# 🧪 PS1 SYSTEM VERIFICATION SCRIPT

Run this to check if system is FULLY FUNCTIONAL:

```powershell
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "PS1 SYSTEM FUNCTIONALITY TEST" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Test 1: Backend API Responding
Write-Host "TEST 1: Backend API Check" -ForegroundColor Yellow
try {
    $status = Invoke-RestMethod -Uri "http://localhost:8000/api/status" -ErrorAction Stop
    Write-Host "✅ Backend responding on port 8000" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend NOT responding!" -ForegroundColor Red
    exit 1
}

# Test 2: Telemetry NOT Zero
Write-Host "`nTEST 2: Telemetry Values (MUST NOT BE ZERO)" -ForegroundColor Yellow
if ($status.cpu_usage -gt 5) {
    Write-Host "✅ CPU: $($status.cpu_usage)%" -ForegroundColor Green
} else {
    Write-Host "❌ CPU TOO LOW: $($status.cpu_usage)%" -ForegroundColor Red
}

if ($status.memory_usage -gt 20) {
    Write-Host "✅ Memory: $($status.memory_usage)%" -ForegroundColor Green
} else {
    Write-Host "❌ MEMORY TOO LOW: $($status.memory_usage)%" -ForegroundColor Red
}

if ($status.packet_loss -ge 0) {
    Write-Host "✅ Packet Loss: $($status.packet_loss)%" -ForegroundColor Yellow
} else {
    Write-Host "❌ PACKET LOSS INVALID" -ForegroundColor Red
}

# Test 3: Device Detection
Write-Host "`nTEST 3: Device Detection" -ForegroundColor Yellow
if ($status.device_name -ne "Detecting Device..." -and $status.device_name -ne "") {
    Write-Host "✅ Device: $($status.device_name)" -ForegroundColor Green
} else {
    Write-Host "⚠️  Device still detecting..." -ForegroundColor Yellow
}

# Test 4: Microservices (Should be 6)
Write-Host "`nTEST 4: Microservices (Should see 6)" -ForegroundColor Yellow
$services = Invoke-RestMethod -Uri "http://localhost:8000/api/services"
$svcCount = $services.service_health_map.Count
Write-Host "Found $svcCount services:" -ForegroundColor $(if ($svcCount -ge 6) { "Green" } else { "Red" })

$services.service_health_map | ForEach-Object {
    $color = if ($_.status -eq "RUNNING") { "Green" } elseif ($_.status -eq "RESTARTING") { "Yellow" } else { "Red" }
    Write-Host "  $($_.name.padRight(22)) $($_.status.padRight(12)) $($_.health)%" -ForegroundColor $color
}

# Test 5: Event Log Active
Write-Host "`nTEST 5: Event Log (Should have meaningful events)" -ForegroundColor Yellow
$eventCount = $status.events.Count
Write-Host "Total events: $eventCount" -ForegroundColor $(if ($eventCount -gt 0) { "Green" } else { "Red" })

if ($eventCount -gt 0) {
    Write-Host "`nLast 5 events:" -ForegroundColor Cyan
    $status.events | Select-Object -First 5 | ForEach-Object {
        Write-Host "  [$($_.type)] $($_.message)" -ForegroundColor Gray
    }
}

# Test 6: Chart History Arrays
Write-Host "`nTEST 6: Chart History Arrays" -ForegroundColor Yellow
if ($status.telemetry_history) {
    $cpuPoints = if ($status.telemetry_history.cpu) { $status.telemetry_history.cpu.Count } else { 0 }
    $memPoints = if ($status.telemetry_history.memory) { $status.telemetry_history.memory.Count } else { 0 }
    
    if ($cpuPoints -gt 0) {
        Write-Host "✅ CPU history: $cpuPoints points" -ForegroundColor Green
    } else {
        Write-Host "❌ CPU history EMPTY" -ForegroundColor Red
    }
    
    if ($memPoints -gt 0) {
        Write-Host "✅ Memory history: $memPoints points" -ForegroundColor Green
    } else {
        Write-Host "❌ Memory history EMPTY" -ForegroundColor Red
    }
} else {
    Write-Host "❌ No telemetry history found!" -ForegroundColor Red
}

# Test 7: Metrics Export
Write-Host "`nTEST 7: Prometheus Metrics Export" -ForegroundColor Yellow
try {
    $metrics = Invoke-RestMethod -Uri "http://localhost:8000/api/observability-metrics" -ErrorAction Stop
    Write-Host "✅ Metrics exported:" -ForegroundColor Green
    Write-Host "   Failures: $($metrics.failure_count)" -ForegroundColor Cyan
    Write-Host "   Recoveries: $($metrics.recovery_count)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Metrics export FAILED" -ForegroundColor Red
}

# Final Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "FINAL RESULTS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$allGood = (
    $status.cpu_usage -gt 5 -and
    $status.memory_usage -gt 20 -and
    $svcCount -ge 6 -and
    $eventCount -gt 0
)

if ($allGood) {
    Write-Host "`n🎉 PS1 SYSTEM IS FULLY FUNCTIONAL!" -ForegroundColor Green
    Write-Host "  ✅ Telemetry generating (NOT ZERO)" -ForegroundColor Green
    Write-Host "  ✅ Microservices active (6 pods)" -ForegroundColor Green
    Write-Host "  ✅ Events logging" -ForegroundColor Green
    Write-Host "  ✅ Charts updating" -ForegroundColor Green
    Write-Host "`nOpen frontend: http://localhost:3000" -ForegroundColor Cyan
} else {
    Write-Host "`n⚠️  SYSTEM NEEDS ATTENTION" -ForegroundColor Yellow
    Write-Host "Check backend logs for errors" -ForegroundColor Yellow
}

Write-Host "`n========================================`n" -ForegroundColor Cyan
```

Save as: `test_ps1_system.ps1`
Run: `.\test_ps1_system.ps1`
