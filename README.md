# 🔬 Complete CHAOS - PS1 Control Plane System

> **A cloud-native, self-healing edge computing platform with Kubernetes-style orchestration, ML-based anomaly detection, and autonomous recovery capabilities.**

[![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)](https://www.python.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-brightgreen.svg)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg?logo=next.js)](https://nextjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Key Features](#key-features)
- [System Requirements](#system-requirements)
- [Installation & Deployment](#installation--deployment)
- [Usage Guide](#usage-guide)
- [API Reference](#api-reference)
- [Development](#development)
- [Troubleshooting](#troubleshooting)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

**Complete CHAOS** is a production-grade edge computing control plane that implements a **6-microservice architecture** with automatic failover, real-time telemetry, and Kubernetes-inspired pod orchestration. The system seamlessly switches between physical hardware (Arduino/Raspberry Pi) and virtual simulation modes.

### Core Capabilities

✅ **6 Microservices Architecture** - Modular, independently scalable services  
✅ **ML-Based Anomaly Detection** - Multi-signal anomaly scoring with adaptive thresholds  
✅ **Autonomous Recovery** - Self-healing with 2-second failover time  
✅ **Kubernetes Orchestration** - Pod lifecycle management, health monitoring  
✅ **Physical + Virtual Modes** - Arduino/COM port detection or internal simulation  
✅ **Real-Time Telemetry** - CPU, Memory, Packet Loss, Response Time metrics  
✅ **Live Dashboard** - Next.js UI with 1-second refresh rate  
✅ **Prometheus Metrics** - Full observability integration  

---

## 🏗️ Architecture

### 6-Microservice Design

```
┌─────────────────────────────────────────────────────────────┐
│                    CONTROL PLANE UI                         │
│              (Next.js · Real-time Dashboard)                │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                  API GATEWAY (FastAPI)                      │
│            /api/status · /api/services · /metrics           │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                 ORCHESTRATOR SERVICE                        │
│         Kubernetes-style pod management (6 pods)            │
└─────────────────────────────────────────────────────────────┘
        ↓               ↓               ↓               ↓
┌──────────┐    ┌──────────┐   ┌──────────┐   ┌──────────┐
│  EDGE    │    │  DEVICE  │   │TELEMETRY │   │DETECTION │
│ SERVICE  │    │ SERVICE  │   │ SERVICE  │   │ SERVICE  │
│          │    │          │   │          │   │          │
│ Physical │    │ State    │   │ Metrics  │   │ ML Score │
│ COM Port │    │ Tracking │   │ Generation│  │ Anomaly  │
└──────────┘    └──────────┘   └──────────┘   └──────────┘
                                    ↓
                              ┌──────────┐
                              │ RECOVERY │
                              │ SERVICE  │
                              │          │
                              │ Auto     │
                              │ Healing  │
                              └──────────┘
```

### Service Details

| Service | Type | Responsibility | Status Values |
|---------|------|----------------|---------------|
| **edge_device_service** | PHYSICAL | Arduino/COM port detection | ACTIVE / IDLE |
| **device_service** | VIRTUAL | Device state tracking | RUNNING |
| **telemetry_service** | VIRTUAL | Metrics generation | RUNNING |
| **detection_service** | VIRTUAL | ML anomaly detection | RUNNING / RESTARTING |
| **recovery_service** | VIRTUAL | Autonomous recovery | RUNNING / RESTARTING |
| **orchestrator_service** | VIRTUAL | Kubernetes orchestration | RUNNING |

---

## ✨ Key Features

### 1. Intelligent Device Detection
- **Automatic COM port scanning** every 1 second
- **Model identification**: Arduino Nano, Arduino Uno, Raspberry Pi 3B
- **Seamless transition**: Physical → Virtual mode without downtime
- **Popup notifications** on connection/disconnection events

### 2. ML-Based Anomaly Detection
```python
anomaly_score = (delay × 0.6) + (cpu × 0.01) + (packet_loss × 0.2)

# Triggers failure when score > 1.0
# Components: heartbeat delay, CPU usage, packet loss percentage
```

### 3. Autonomous Recovery
- **Detection time**: < 1 second
- **Recovery time**: 2 seconds
- **Zero manual intervention** required
- **Pod restart simulation** with Kubernetes-style events

### 4. Real-Time Dashboard
- **6 service status cards** with health bars
- **Live telemetry graphs** (90 data points)
- **Service log panel** with 6 tabs (last 10 entries each)
- **Connection popups** with animations
- **1-second refresh rate**

### 5. Comprehensive Logging
Each service maintains structured logs:
```
🔌 Edge: "DEVICE CONNECTED (COM) - Arduino Nano ACTIVE"
⚙️ Device: "Edge layer activated - monitoring Arduino Nano"
📡 Telemetry: "Metrics: CPU=45.2% | MEM=62.3% | LOSS=0.8%"
🤖 Detection: "ML DETECTED ANOMALY - score=1.35"
🔧 Recovery: "RECOVERY COMPLETE - System restored to HEALTHY"
☸️ Orchestrator: "K8s restarting pods (detection + recovery)"
```

---

## 💻 System Requirements

### Minimum Requirements
- **Python**: 3.11 or higher
- **Node.js**: 18.x or higher
- **RAM**: 2GB
- **Storage**: 500MB
- **OS**: Windows 10/11, Linux, macOS

### Optional (for Physical Mode)
- Arduino Uno/Nano or Raspberry Pi 3B
- USB connection (CH340/CP2102 drivers)
- Serial port access

---

## 🚀 Installation & Deployment

### Step 1: Clone Repository

```bash
git clone https://github.com/Sreejith-nair511/Complete_CHAOS.git
cd Complete_CHAOS
```

### Step 2: Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Run backend server
python main.py
```

Backend will start on `http://localhost:8000`

### Step 3: Frontend Setup

```bash
# Open new terminal
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend will start on `http://localhost:3000`

### Step 4: Access Dashboard

Open browser: **http://localhost:3000**

You should see:
- ✅ All 6 microservices RUNNING
- ✅ Live telemetry updating every second
- ✅ Service logs populated with initialization messages

---

## 📖 Usage Guide

### Scenario 1: Virtual Simulation Mode (Default)

When no physical device is connected:

1. System auto-detects no COM ports after 2 seconds
2. Switches to **Raspberry Pi simulation mode**
3. All microservices continue running with simulated telemetry
4. Dashboard shows "Raspberry Pi" with INITIALIZING status

### Scenario 2: Physical Device Connected

1. **Plug in Arduino** via USB
2. **Popup appears**: `🔌 ARDUINO NANO CONNECTED - COM Port Detected`
3. Edge Device Card updates to show device name
4. Service logs show connection event
5. Telemetry reflects real hardware metrics (if implemented)

### Scenario 3: Device Disconnection

1. **Unplug Arduino**
2. **Popup appears**: `⚠️ ARDUINO NANO DISCONNECTED - Switching to simulation`
3. System transitions back to Raspberry Pi mode
4. **Microservices NEVER stop** - continuous operation

### Testing Failure & Recovery

#### Method 1: UI Actions
1. Click **"Inject Failure"** button
2. Watch anomaly score spike
3. Observe Kubernetes pod restart logs
4. System auto-recovers in 2 seconds

#### Method 2: API Call
```bash
curl -X POST http://localhost:8000/api/inject-failure \
  -H "Content-Type: application/json" \
  -d '{"duration_s": 10}'
```

---

## 🔌 API Reference

### Base URL
```
http://localhost:8000
```

### Endpoints

#### GET `/api/status`
Returns complete system state including service logs.

```json
{
  "status": "HEALTHY",
  "device_name": "Arduino Nano",
  "device_status": "ACTIVE",
  "cpu_usage": 45.2,
  "memory_usage": 62.3,
  "packet_loss": 0.8,
  "anomaly_score": 0.42,
  "service_logs": {
    "edge": ["✅ DEVICE CONNECTED (COM) - Arduino Nano ACTIVE"],
    "device": ["Edge layer activated - monitoring Arduino Nano"],
    "telemetry": ["Metrics: CPU=45.2% | MEM=62.3% | LOSS=0.8%"],
    "detection": ["ML score=0.42 (delay=0.25 + cpu=0.45 + loss=0.16)"],
    "recovery": ["Monitoring active"],
    "orchestrator": ["K8s pods stable - All services RUNNING"]
  }
}
```

#### GET `/api/services`
Returns Kubernetes-style service inventory.

#### POST `/api/inject-failure`
Triggers simulated failure for testing.

```json
{
  "duration_s": 10
}
```

#### POST `/api/recover`
Manually trigger recovery sequence.

#### GET `/metrics`
Prometheus-format metrics for observability platforms.

---

## 🛠️ Development

### Project Structure

```
Complete_CHAOS/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── state.py                # Centralized state management
│   ├── detector.py             # Failure detection loop
│   ├── models.py               # Pydantic models
│   ├── telemetry.py            # Telemetry generation
│   ├── device_service/
│   │   └── service.py          # COM port detection
│   ├── telemetry_service/
│   │   └── service.py          # Metrics generation
│   ├── detection_service/
│   │   └── service.py          # ML anomaly detection
│   ├── recovery_service/
│   │   └── service.py          # Autonomous recovery
│   └── orchestrator/
│       └── service.py          # Kubernetes orchestration
├── frontend/
│   ├── app/
│   │   ├── page.tsx            # Main dashboard
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── EdgeDeviceCard.tsx  # Enhanced device display
│   │   ├── DeviceNotification.tsx  # Connection popups
│   │   ├── ServiceLogPanel.tsx  # Tabbed log viewer
│   │   ├── CoreServicesStrip.tsx  # 6-service status grid
│   │   └── ...
│   └── lib/
│       ├── api.ts              # API client
│       └── use-status.ts       # Polling hook
├── bridge/                     # Serial communication
├── chaos/                      # Failure injection tools
├── simulator/                  # Device simulators
└── docker/                     # Containerization configs
```

### Running Tests

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

### Code Style

- **Backend**: Black formatting, mypy type checking
- **Frontend**: Prettier, ESLint with Next.js config

---

## 🐛 Troubleshooting

### Issue: Service logs show "No logs yet..."

**Solution:**
```bash
# 1. Check backend is running
curl http://localhost:8000/api/status

# 2. Verify service_logs field exists in response
# 3. If missing, restart backend:
Get-Process python | Stop-Process -Force
cd backend
python main.py
```

### Issue: No popup when connecting Arduino

**Solutions:**
1. Install CH340 drivers (for Arduino Nano)
2. Check Device Manager for COM port
3. Try different USB port
4. Verify `device_service.service.detect_device()` returns correct model

### Issue: Backend won't start (Port 8000 in use)

```bash
# Windows
netstat -ano | findstr :8000
taskkill /F /PID <PID>

# Linux/Mac
lsof -i :8000
kill -9 <PID>
```

### Issue: Frontend shows blank page

```bash
cd frontend
rm -rf .next
npm run dev
```

---

## 🔮 Future Enhancements

### Phase 1: Production Hardening (Q2 2026)
- [ ] Docker containerization for all 6 services
- [ ] Kubernetes deployment manifests
- [ ] Helm charts for one-click deployment
- [ ] Prometheus + Grafana stack integration
- [ ] Alertmanager configuration

### Phase 2: Advanced Features (Q3 2026)
- [ ] Multi-device support (multiple Arduinos/Pis)
- [ ] WebSocket streaming for real-time metrics
- [ ] Historical data persistence (InfluxDB/TimescaleDB)
- [ ] Machine learning model training pipeline
- [ ] Anomaly pattern recognition

### Phase 3: Cloud Integration (Q4 2026)
- [ ] AWS IoT Core integration
- [ ] Azure IoT Hub connector
- [ ] Google Cloud IoT bridge
- [ ] Edge-to-cloud sync
- [ ] Remote device management

### Phase 4: Enterprise Features (Q1 2027)
- [ ] Role-based access control (RBAC)
- [ ] Audit logging compliance
- [ ] Multi-tenant architecture
- [ ] High availability clustering
- [ ] Disaster recovery automation

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Contribution Guidelines
- Follow existing code style
- Add unit tests for new features
- Update documentation
- Keep commits atomic and descriptive

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Sreejith Nair** - [@Sreejith-nair511](https://github.com/Sreejith-nair511)

---

## 🙏 Acknowledgments

- FastAPI framework for excellent developer experience
- Next.js team for the amazing React framework
- Kubernetes community for orchestration inspiration
- Prometheus project for observability standards

---

## 📞 Support

For issues, questions, or contributions:
- **GitHub Issues**: [Open an issue](https://github.com/Sreejith-nair511/Complete_CHAOS/issues)
- **Discussions**: [Join discussions](https://github.com/Sreejith-nair511/Complete_CHAOS/discussions)

---

## 🎓 Educational Use

This project is designed as a **learning platform** for:
- Microservice architecture patterns
- Kubernetes orchestration concepts
- ML-based monitoring systems
- Real-time dashboard development
- Edge computing scenarios

Perfect for:
- University projects
- Research prototypes
- Learning cloud-native technologies
- Understanding self-healing systems

---

**Made with ❤️ by the Complete CHAOS Team**

*Last Updated: March 2026*
