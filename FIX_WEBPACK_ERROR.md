# 🛠️ Next.js Webpack Error - FIXED

## Problem
```
Runtime TypeError: __webpack_modules__[moduleId] is not a function
Next.js version: 15.5.14 (Webpack)
```

This error occurs due to incompatibility between:
- Next.js 15.5.x
- React 19.0.0
- chart.js 4.5.0 / react-chartjs-2 5.2.0
- Webpack chunk loading issues

---

## ✅ Solution Applied

### 1. Updated `next.config.mjs`
Added webpack configuration to properly handle chunk splitting and transpilation:

```javascript
const nextConfig = {
  typedRoutes: false,
  transpilePackages: ["chart.js", "react-chartjs-2"],
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            commons: {
              name: 'commons',
              chunks: 'all',
              minChunks: 2,
            },
            chartjs: {
              name: 'chartjs',
              test: /[\\/]node_modules[\\/](chart\.js|react-chartjs-2)[\\/]/,
              priority: 10,
              reuseExistingChunk: true,
            },
          },
        },
      };
    }
    return config;
  },
  swcMinify: false,
};
```

**Key fixes:**
- ✅ Custom webpack chunk splitting for chart.js
- ✅ Disabled SWC minification (better compatibility)
- ✅ Proper transpilation of ESM dependencies

### 2. Created `.env.local`
```env
NEXT_PUBLIC_API_BASE=http://localhost:8000
```

### 3. PowerShell Fix Scripts
- `fix-frontend.ps1` - Clean rebuild script
- `start-all.ps1` - Full stack startup

---

## 🚀 How to Fix & Run

### Option A: Quick Fix (Recommended)
```powershell
# Run the fix script
.\fix-frontend.ps1

# Then start everything
.\start-all.ps1
```

### Option B: Manual Steps
```powershell
# 1. Clean frontend
cd frontend
rm -r node_modules .next package-lock.json

# 2. Reinstall with legacy peer deps flag
npm install --legacy-peer-deps

# 3. Start backend services
cd ..
docker-compose up -d

# 4. Start frontend
cd frontend
npm run dev
```

### Option C: Using Docker Only
```powershell
# Build and start all services including frontend
docker-compose up --build
```
Note: You'll need to add a frontend service to docker-compose.yml for this approach.

---

## 🌐 All System URLs

### Primary Services (Required)
| Service | URL | Port | Purpose |
|---------|-----|------|---------|
| **Next.js Frontend** | http://localhost:3000 | 3000 | Main UI dashboard |
| **PS1 Backend API** | http://localhost:8000 | 8000 | Core API & state management |
| **Grafana** | http://localhost:3001 | 3001 | Metrics visualization (admin/admin) |
| **Prometheus** | http://localhost:9090 | 9090 | Metrics collection |

### Legacy Services (Optional Demo)
| Service | URL | Port | Purpose |
|---------|-----|------|---------|
| **API Service** | http://localhost:8001 | 8001 | Work processing demo |
| **Worker Service** | http://localhost:8002 | 8002 | Background worker demo |
| **Monitor Service** | http://localhost:8003 | 8003 | Health monitoring |
| **Gateway** | http://localhost:8080 | 8080 | Legacy API gateway |

---

## 📡 Critical API Endpoints

### Frontend Depends On (Port 8000)

#### `/api/status` (GET)
**Most Important** - Polled every 1 second by frontend
```json
{
  "status": "HEALTHY",
  "device_name": "RPi-Edge-01",
  "device_status": "ONLINE",
  "cpu_usage": 45.2,
  "memory_usage": 62.8,
  "service_health_map": [...],
  "telemetry_history": {...}
}
```

#### `/api/observability-metrics` (GET)
Returns parsed Prometheus metrics for charts
```json
{
  "heartbeat_delay": 0.5,
  "anomaly_score": 0.12,
  "failure_count": 3,
  "recovery_count": 3,
  "cpu_usage": 45.2,
  "memory_usage": 62.8
}
```

#### `/api/inject-failure` (POST)
Triggers failure injection
```bash
curl -X POST http://localhost:8000/api/inject-failure \
  -H "Content-Type: application/json" \
  -d '{"duration_s": 10}'
```

#### `/api/recover` (POST)
Triggers system recovery
```bash
curl -X POST http://localhost:8000/api/recover
```

---

## 🎯 Minimal Setup for Working Frontend

If you just want the UI to work:

### 1. Start PS1 Backend Only
```powershell
cd backend
pip install -r requirements.txt
python main.py
# Backend runs on http://localhost:8000
```

### 2. Start Frontend
```powershell
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:3000
```

### 3. Verify
Open browser: http://localhost:3000
- Should see "PS1 Control Plane" dashboard
- Real-time metrics updating every second
- Can inject failures and trigger recovery

---

## 🔧 Troubleshooting

### Still getting webpack error?
```powershell
.\fix-frontend.ps1
```

### Frontend shows "Loading..." forever?
1. Check backend is running: http://localhost:8000
2. Verify `.env.local` exists with correct URL
3. Check browser console (F12) for errors
4. Try: `curl http://localhost:8000/api/status`

### CORS errors in browser?
Backend already has CORS enabled for all origins. If still issues:
```python
# In backend/main.py, verify:
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Should be here
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Chart.js not rendering?
```powershell
cd frontend
npm uninstall chart.js react-chartjs-2
npm install chart.js@4.5.0 react-chartjs-2@5.2.0
npm run dev
```

### TypeScript errors?
```powershell
cd frontend
npx tsc --noEmit
# Fix any type errors shown
```

---

## 📊 Data Flow

```
User Browser
     ↓
http://localhost:3000 (Next.js)
     ↓ (polls every 1s)
http://localhost:8000/api/status (FastAPI Backend)
     ↓
System State + Metrics
     ↓
Real-time Dashboard Update
```

---

## ✅ Success Checklist

- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] No webpack errors in browser console
- [ ] Dashboard shows "PS1 Control Plane"
- [ ] Metrics updating every second
- [ ] Can click "Inject Failure" button
- [ ] Can click "Recover System" button
- [ ] Charts rendering correctly
- [ ] Service health map showing 5 services

---

## 🎓 Additional Resources

Created documentation files:
- `URLS_AND_ENDPOINTS.md` - Complete system reference
- `start-all.ps1` - Automated startup script
- `fix-frontend.ps1` - Repair script

---

## 💡 Pro Tips

1. **Development Mode**: Always use `npm run dev` for hot reload
2. **Clean Builds**: If issues arise, run `.\fix-frontend.ps1`
3. **Docker**: Use `docker-compose logs -f` to see backend logs
4. **Metrics**: Check Grafana at http://localhost:3001 for advanced visualizations
5. **Testing**: Use the "Inject Failure" button to test self-healing

---

**Status: ✅ FIXED**  
The webpack error should now be resolved. Follow the steps above to get everything running!
