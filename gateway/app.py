from __future__ import annotations

import os
from pathlib import Path

import requests
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse

MONITOR_URL = os.getenv("MONITOR_URL", "http://monitor-service:8003")
API_URL = os.getenv("API_URL", "http://api-service:8001")
DASHBOARD_FILE = Path(os.getenv("DASHBOARD_FILE", "/app/dashboard/index.html"))

app = FastAPI(title="Gateway", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _forward(method: str, url: str, body: dict | None = None) -> dict:
    try:
        response = requests.request(method=method, url=url, json=body, timeout=3.0)
        response.raise_for_status()
        return response.json()
    except requests.RequestException as exc:
        raise HTTPException(status_code=502, detail=f"Upstream request failed: {exc}") from exc


@app.get("/")
def index():
    if DASHBOARD_FILE.exists():
        return FileResponse(str(DASHBOARD_FILE))
    return JSONResponse({"error": "Dashboard not found"}, status_code=404)


@app.get("/api/status")
def status():
    return _forward("GET", f"{MONITOR_URL}/status")

@app.get("/status")
def status_alias():
    return status()


@app.get("/api/events")
def events(limit: int = 30):
    return _forward("GET", f"{MONITOR_URL}/events?limit={limit}")


@app.post("/api/heartbeat")
def heartbeat():
    return _forward("POST", f"{MONITOR_URL}/heartbeat")


@app.post("/api/recover")
def recover():
    return _forward("POST", f"{MONITOR_URL}/recover")

@app.post("/recover")
def recover_alias():
    return recover()


@app.post("/api/inject-failure")
async def inject_failure(request: Request):
    body = await request.json() if request.headers.get("content-type", "").startswith("application/json") else {}
    return _forward("POST", f"{MONITOR_URL}/inject-failure", body=body)

@app.post("/inject-failure")
async def inject_failure_alias(request: Request):
    return await inject_failure(request)


@app.get("/api/work")
def run_work(payload: str = "demo"):
    return _forward("POST", f"{API_URL}/work", body={"payload": payload})


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app:app", host="0.0.0.0", port=8080, reload=False)
