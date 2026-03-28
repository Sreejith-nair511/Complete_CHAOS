# 🚀 Quick Start - PS1 Self-Healing System

## ⚡ One-Line Start (After Fix)
```powershell
.\fix-frontend.ps1; .\start-all.ps1
```

---

## 📋 Step-by-Step (First Time)

### 1️⃣ Fix the Webpack Error
```powershell
.\fix-frontend.ps1
```
This will:
- Clean node_modules and build cache
- Reinstall dependencies with correct flags
- Fix webpack chunk loading issues

### 2️⃣ Start Everything
```powershell
.\start-all.ps1
```
This will:
- Start all backend services via Docker
- Start Next.js frontend on port 3000
- Show you all access URLs

### 3️⃣ Open Browser
```
http://localhost:3000
```
You should see the **PS1 Control Plane** dashboard with live metrics!

---

## 🎯 What You Get

### Main Dashboard (Port 3000)
- ✅ Real-time system status
- ✅ CPU/Memory/Packet Loss charts
- ✅ Service health map (5 microservices)
- ✅ Inject Failure button
- ✅ Recover System button
- ✅ Event logs and flow visualization

### Supporting Services
- **Grafana** (http://localhost:3001) - Advanced metrics
- **Prometheus** (http://localhost:9090) - Raw metrics data
- **Backend API** (http://localhost:8000) - Core logic

---

## 🔧 If Something Goes Wrong

### Frontend not loading?
```powershell
cd frontend
npm run dev
```

### Backend not responding?
```powershell
docker-compose up -d ps1-backend
docker-compose logs -f ps1-backend
```

### Need to reset everything?
```powershell
docker-compose down
.\fix-frontend.ps1
.\start-all.ps1
```

---

## 📖 Full Documentation

- `FIX_WEBPACK_ERROR.md` - Detailed fix explanation
- `URLS_AND_ENDPOINTS.md` - Complete API reference
- `README.md` - Project overview

---

## 🎮 Try It Out

Once running:
1. Open http://localhost:3000
2. Click **"Inject Failure"** button
3. Watch the system detect the anomaly
4. Click **"Recover System"** 
5. See self-healing in action!

---

**That's it! Everything should now work perfectly.** 🎉
