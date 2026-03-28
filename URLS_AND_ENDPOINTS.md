# System URLs and Endpoints Reference

## 🎯 Core Services Required for Full Functionality

### **1. PS1 Backend (Main API) - PORT 8000**
**URL:** `http://localhost:8000`

This is the primary backend that the Next.js frontend connects to.

#### Endpoints:
- `GET /` - Health check, returns frontend URL info
- `POST /api/heartbeat` - Record device heartbeat
- `GET /api/status` - **Main polling endpoint** - returns complete system status
- `GET /api/services` - Service health inventory
- `GET /metrics` - Prometheus metrics endpoint
- `GET /api/observability-metrics` - Parsed metrics for UI charts
- `POST /api/inject-failure` - Trigger failure injection
- `POST /api/recover` - Trigger system recovery

---

### **2. Next.js Frontend - PORT 3000**
**URL:** `http://localhost:3000`

The main user interface.

#### Pages:
- `/` - Main dashboard (PS1 Control Plane)
- `/control` - Control plane actions
- `/device` - Device management
- `/observability` - Observability charts
- `/orchestrator` - Orchestrator status
- `/system` - System overview

---

### **3. Grafana Dashboard - PORT 3001**
**URL:** `http://localhost:3001`
- **Login:** admin / admin

Pre-configured dashboards for Prometheus metrics visualization.

---

### **4. Prometheus - PORT 9090**
**URL:** `http://localhost:9090`

Metrics collection and querying.

#### Useful Queries:
- `heartbeat_delay` - Heartbeat delay gauge
- `anomaly_score` - Anomaly detection score
- `failure_count` - Total failures detected
- `recovery_count` - Total recoveries
- `cpu_usage` - CPU usage metric
- `memory_usage` - Memory usage metric

---

## 🔧 Legacy Distributed Services (Optional Demo)

### **5. API Service - PORT 8001**
**URL:** `http://localhost:8001`

#### Endpoints:
- `GET /health` - Health check
- `POST /work` - Trigger work processing
- `POST /chaos/latency` - Inject latency/failures
- `GET /telemetry` - Service telemetry data

---

### **6. Worker Service - PORT 8002**
**URL:** `http://localhost:8002`

#### Endpoints:
- `GET /health` - Health check
- `POST /process` - Process work payload

---

### **7. Monitor Service - PORT 8003**
**URL:** `http://localhost:8003`

#### Endpoints:
- `POST /heartbeat` - Record heartbeat
- `GET /status` - Monitor status
- `GET /events` - Event logs
- `POST /recover` - Trigger recovery
- `POST /inject-failure` - Inject failures
- `GET /metrics` - Service metrics

---

### **8. Gateway - PORT 8080**
**URL:** `http://localhost:8080`

Legacy gateway that aggregates services.

#### Endpoints:
- `GET /` - Serves static dashboard
- `GET /api/status` - Forwarded from monitor-service
- `GET /api/events` - Event logs
- `POST /api/heartbeat` - Record heartbeat
- `POST /api/recover` - Trigger recovery
- `POST /api/inject-failure` - Inject failures
- `GET /api/work` - Trigger work processing

---

## 📊 Data Flow Architecture

```
┌─────────────────────────────────────────────────────┐
│  Next.js Frontend (Port 3000)                       │
│  - Polls /api/status every 1s                       │
│  - Displays real-time metrics                       │
│  - Triggers inject/recover actions                  │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────┐
│  PS1 Backend (Port 8000)                            │
│  - Manages system state                             │
│  - Runs failure detector                            │
│  - Exposes Prometheus metrics                       │
│  - Orchestrates 5 microservices                     │
└──────────────────┬──────────────────────────────────┘
                   │
        ┌──────────┴──────────┬──────────────┬────────────┐
          ▼                    ▼              ▼            ▼
    ┌──────────┐      ┌────────────┐  ┌──────────┐  ┌─────────┐
    │Prometheus│      │  Grafana   │  │  Gateway │  │ Other   │
    │  :9090   │      │   :3001    │  │  :8080   │  │Services │
    └──────────┘      └────────────┘  └──────────┘  └─────────┘
```

---

## 🚀 Quick Start Commands

### Start Everything (Docker Compose):
```bash
docker-compose up --build
```

This starts:
- ✅ PS1 Backend (:8000)
- ✅ Prometheus (:9090)
- ✅ Grafana (:3001)
- ✅ Worker Service (:8002)
- ✅ API Service (:8001)
- ✅ Monitor Service (:8003)
- ✅ Gateway (:8080)

### Start Frontend Separately:
```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at: `http://localhost:3000`

---

## ✅ Minimal Setup for Frontend to Work

If you only want the frontend to display data:

1. **Start PS1 Backend only:**
   ```bash
   cd backend
   pip install -r requirements.txt
   python main.py
   # or use Docker: docker-compose up ps1-backend
   ```

2. **Start Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Access:** `http://localhost:3000`

The frontend will automatically poll `http://localhost:8000/api/status` every second.

---

## 🔍 Environment Variables

### Frontend (.env.local):
```env
NEXT_PUBLIC_API_BASE=http://localhost:8000
```

### Backend (main.py defaults):
- No environment variables required (uses sensible defaults)

### Monitor Service:
```env
API_SERVICE_URL=http://api-service:8001
TARGET_RECOVERY_SERVICE=api-service
HEARTBEAT_THRESHOLD_S=5
HEARTBEAT_TIMEOUT_S=5
RECOVERY_COOLDOWN_S=3
```

### API Service:
```env
WORKER_URL=http://worker-service:8002
```

### Gateway:
```env
MONITOR_URL=http://monitor-service:8003
API_URL=http://api-service:8001
DASHBOARD_FILE=/app/dashboard/index.html
```

---

## 🎛️ API Request Examples

### Get System Status:
```bash
curl http://localhost:8000/api/status
```

### Inject Failure:
```bash
curl -X POST http://localhost:8000/api/inject-failure \
  -H "Content-Type: application/json" \
  -d '{"duration_s": 10}'
```

### Trigger Recovery:
```bash
curl -X POST http://localhost:8000/api/recover
```

### Get Metrics:
```bash
curl http://localhost:8000/metrics
```

---

## 📝 Notes

1. **Frontend Polling:** The Next.js app polls `/api/status` every 1 second for real-time updates
2. **CORS:** Backend allows all origins (`*`) for development
3. **Self-Healing:** System automatically detects failures and triggers recovery
4. **Metrics:** All metrics are Prometheus-compatible and exposed on `/metrics`
5. **Dashboard Refresh:** Grafana dashboards auto-refresh based on configured interval

---

## 🐛 Troubleshooting

### Frontend shows "Loading..." forever:
- Check if backend is running on port 8000
- Verify `NEXT_PUBLIC_API_BASE` in `.env.local`
- Check browser console for CORS errors

### Webpack errors after build:
```bash
cd frontend
rm -rf .next node_modules
npm install
npm run dev
```

### Metrics not showing:
- Ensure backend's `/metrics` endpoint returns data
- Check Prometheus configuration in `prometheus/prometheus.yml`
- Verify Prometheus can scrape the backend target
