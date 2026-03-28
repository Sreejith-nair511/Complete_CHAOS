# 🔌 Arduino COM Port Connection/Disconnection Guide

## 🎯 SYSTEM BEHAVIOR

### When Arduino is CONNECTED:

1. **COM Port Detection** (Every 1 second)
   - Backend scans for COM ports
   - Detects Arduino Uno signature
   - Triggers immediate activation

2. **Visual Notification** (Popup appears)
   ```
   🔌 ARDUINO UNO CONNECTED - COM Port Detected
   Edge device service activated · Microservices starting
   ```

3. **System State Changes**
   - `edge_device_service` → **ACTIVE**
   - `device_name` → **"Arduino Uno"**
   - `device_status` → **ACTIVE**
   - Telemetry starts generating real data
   - All 6 microservices activate

4. **Edge Service Log Entry**
   ```
   [HH:MM:SS] DEVICE CONNECTED (COM) - Arduino Uno ACTIVE
   ```

5. **UI Updates**
   - Edge Device Card shows "Arduino Uno" with green ACTIVE badge
   - WiFi icon appears showing "COM Port Detected"
   - Service logs show edge device activity
   - Telemetry panel displays live metrics

---

### When Arduino is DISCONNECTED:

1. **Detection Loss** (Within 1 second)
   - Backend no longer detects COM port
   - System switches to Raspberry Pi mode

2. **Visual Notification** (Popup appears)
   ```
   ⚠️ ARDUINO UNO DISCONNECTED - Switching to simulation mode
   Microservices continuing in simulation mode
   ```

3. **System State Changes**
   - `edge_device_service` → **IDLE** (or remains ACTIVE in simulation)
   - `device_name` → **"Raspberry Pi"**
   - `device_status` → **ACTIVE**
   - Telemetry continues with simulated data
   - All 6 microservices CONTINUE RUNNING

4. **Edge Service Log Entry**
   ```
   [HH:MM:SS] Arduino disconnected → Switching to internal simulation
   ```

5. **UI Updates**
   - Edge Device Card shows "Raspberry Pi" with amber INITIALIZING badge
   - Message: "No physical device detected"
   - Microservices continue normal operation
   - Telemetry continues with internal simulation

---

## 🔄 SEAMLESS TRANSITION

**KEY FEATURE**: The system NEVER stops!

- ✅ Microservices continue running
- ✅ Telemetry generation continues
- ✅ ML detection active
- ✅ Orchestrator monitoring active
- ✅ Recovery system ready

**Only the EDGE layer changes:**
- Physical (Arduino) → Virtual (Internal Simulation)
- Real COM port → Simulated device events

---

## 📊 VISUAL INDICATORS

### Connected State
```
┌─────────────────────────────────────┐
│  Edge Device                        │
│  ┌────────────────────────────┐    │
│  │ 🔌 Arduino Uno             │    │
│  │ ● ACTIVE                   │    │
│  │ 📶 COM Port Detected       │    │
│  └────────────────────────────┘    │
└─────────────────────────────────────┘
```

### Disconnected State
```
┌─────────────────────────────────────┐
│  Edge Device                        │
│  ┌────────────────────────────┐    │
│  │ ⏳ Raspberry Pi            │    │
│  │ ○ INITIALIZING             │    │
│  │ No physical device         │    │
│  └────────────────────────────┘    │
└─────────────────────────────────────┘
```

---

## 🔔 NOTIFICATION POPUPS

### Connection Popup (4 seconds)
```
╔═══════════════════════════════════════╗
║ 🔌 ARDUINO UNO CONNECTED - COM Port   ║
║     Edge device service activated     ║
║     ████████████████░░░░░░░░░░ 67%    ║
╚═══════════════════════════════════════╝
```

### Disconnection Popup (3 seconds)
```
╔═══════════════════════════════════════╗
║ ⚠️ ARDUINO UNO DISCONNECTED - Switch  ║
║     Microservices continuing in sim   ║
║     ████████████████████████░░ 89%    ║
╚═══════════════════════════════════════╝
```

---

## 🧪 TESTING THE FLOW

### Method 1: Physical Test
1. Open frontend: http://localhost:3000
2. Plug in Arduino Uno via USB
3. Watch for popup notification
4. Observe Edge Device Card change
5. Check "Edge Device" tab in Service Logs
6. Unplug Arduino
7. Watch disconnection popup
8. Verify microservices continue

### Method 2: Backend Logs
```bash
# Terminal 1: Run backend
cd backend
python main.py

# Watch for these log messages:
🔌 COM PORT DETECTED → FORCE ACTIVATING Arduino Uno
🔌 DEVICE CHANGE: Detecting Device... → Arduino Uno
⚠️ No device after 2 ticks → FORCING Raspberry Pi mode
```

### Method 3: API Inspection
```bash
# Check current device state
curl http://localhost:8000/api/status | python -m json.tool

# Look for:
{
  "device_name": "Arduino Uno",  # or "Raspberry Pi"
  "device_status": "ACTIVE",
  "service_logs": {
    "edge": ["DEVICE CONNECTED (COM)..."]
  }
}
```

---

## 🛠️ TROUBLESHOOTING

### Issue: No popup when connecting Arduino

**Solution:**
1. Check browser notifications are enabled
2. Verify COM port drivers installed (CH340/CP2102)
3. Try different USB port
4. Check Device Manager for COM port number

### Issue: System stops when Arduino disconnected

**This should NOT happen!** If it does:
1. Check backend logs for errors
2. Verify telemetry is still generating
3. Check `device_name` changed to "Raspberry Pi"
4. Restart backend if needed

### Issue: Shows "Detecting Device..." forever

**Solution:**
1. Wait 2-3 seconds (auto-promotes to Raspberry Pi)
2. Check if COM port detection is working
3. Verify `device_service.service.py` has correct signatures

---

## 📋 SERVICE LOG EXAMPLES

### Edge Device Logs (When Connecting)
```
[07:28:48] Edge device service initialized - scanning for COM ports
[07:28:50] DEVICE CONNECTED (COM) - Arduino Uno ACTIVE
[07:28:51] DEVICE SWITCH: Detecting Device... → Arduino Uno
```

### Edge Device Logs (When Disconnecting)
```
[07:30:15] Arduino disconnected → Switching to internal simulation
[07:30:15] DEVICE SWITCH: Arduino Uno → Raspberry Pi
[07:30:16] No physical device detected → Starting internal simulation
```

### Device Service Logs
```
[07:28:50] Edge layer activated - monitoring Arduino Uno
[07:30:15] Arduino disconnected → Raspberry Pi mode
```

### Telemetry Logs
```
[07:28:50] CPU=45.2% MEM=62.3% LOSS=0.8%
[07:28:51] CPU=47.8% MEM=63.1% LOSS=0.5%
```

### Detection Logs
```
[07:28:50] ML score=0.42 (delay=0.25 + cpu=0.45 + loss=0.16)
[07:29:15] ML DETECTED ANOMALY - score=1.35
```

### Orchestrator Logs
```
[07:28:48] Kubernetes orchestrator started - monitoring 6 pods
[07:29:15] K8s restarting pods (detection + recovery)
[07:29:17] K8s pods stable - All services RUNNING
```

---

## 🎯 EXPECTED DEMO FLOW

1. **Start System**
   - Shows "Detecting Device..."
   - After 2s: Auto-switches to "Raspberry Pi"
   - All microservices RUNNING

2. **Plug in Arduino**
   - 🎉 **POPUP**: "ARDUINO UNO CONNECTED"
   - Edge card updates to "Arduino Uno"
   - Edge logs show connection event

3. **Observe Live Data**
   - Telemetry updating every second
   - ML anomaly detection active
   - Kubernetes pod status visible

4. **Unplug Arduino**
   - ⚠️ **POPUP**: "ARDUINO UNO DISCONNECTED"
   - Edge card switches to "Raspberry Pi"
   - **Microservices CONTINUE** without interruption

5. **System Continues**
   - Simulated telemetry continues
   - All services remain operational
   - No manual intervention needed

---

## ✨ KEY TAKEAWAYS

✅ **Automatic Detection**: No manual configuration needed  
✅ **Visual Feedback**: Popups + UI updates for all changes  
✅ **Seamless Transition**: Zero downtime when disconnecting  
✅ **Continuous Operation**: Microservices never stop  
✅ **Dual Mode**: Physical (Arduino) or Virtual (Simulation)  
✅ **Full Visibility**: Every event logged and displayed  

The system is designed to be **resilient** and **always running**, whether a physical device is connected or not!
