from __future__ import annotations

import os
import threading
import time

import requests
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

WORKER_URL = os.getenv("WORKER_URL", "http://worker-service:8002")

app = FastAPI(title="API Service", version="1.0.0")

_lock = threading.Lock()
_request_count = 0
_error_count = 0
_latency_window: list[float] = []
_max_window = 100
_forced_latency_ms = 0
_forced_error_mode = False


class WorkBody(BaseModel):
    payload: str = "task"


class ChaosBody(BaseModel):
    latency_ms: int = 0
    error_mode: bool = False


def _record_latency(latency_s: float) -> None:
    with _lock:
        global _request_count
        _request_count += 1
        _latency_window.append(latency_s)
        if len(_latency_window) > _max_window:
            _latency_window.pop(0)


def _record_error() -> None:
    with _lock:
        global _request_count, _error_count
        _request_count += 1
        _error_count += 1


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "api-service", "ts": time.time()}


@app.post("/work")
def work(body: WorkBody) -> dict:
    global _forced_latency_ms, _forced_error_mode
    start = time.perf_counter()
    if _forced_latency_ms > 0:
        time.sleep(_forced_latency_ms / 1000.0)
    if _forced_error_mode:
        _record_error()
        raise HTTPException(status_code=503, detail="Forced API error mode enabled")

    try:
        response = requests.post(
            f"{WORKER_URL}/process",
            json={"payload": body.payload},
            timeout=2.5,
        )
        response.raise_for_status()
        payload = response.json()
    except requests.RequestException as exc:
        _record_error()
        raise HTTPException(status_code=502, detail=f"Worker call failed: {exc}") from exc

    latency_s = time.perf_counter() - start
    _record_latency(latency_s)
    return {"ok": True, "latency_ms": round(latency_s * 1000, 2), "worker": payload}


@app.post("/chaos/latency")
def set_chaos(config: ChaosBody) -> dict:
    global _forced_latency_ms, _forced_error_mode
    _forced_latency_ms = max(0, int(config.latency_ms))
    _forced_error_mode = bool(config.error_mode)
    return {
        "status": "updated",
        "latency_ms": _forced_latency_ms,
        "error_mode": _forced_error_mode,
        "ts": time.time(),
    }


@app.get("/telemetry")
def telemetry() -> dict:
    with _lock:
        req_count = _request_count
        err_count = _error_count
        latencies = list(_latency_window)

    avg_latency_ms = (sum(latencies) / len(latencies) * 1000.0) if latencies else 0.0
    last_latency_ms = (latencies[-1] * 1000.0) if latencies else 0.0
    error_rate = (err_count / req_count) if req_count else 0.0

    return {
        "request_count": req_count,
        "error_count": err_count,
        "error_rate": round(error_rate, 4),
        "avg_latency_ms": round(avg_latency_ms, 2),
        "last_latency_ms": round(last_latency_ms, 2),
        "forced_latency_ms": _forced_latency_ms,
        "forced_error_mode": _forced_error_mode,
        "ts": time.time(),
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app:app", host="0.0.0.0", port=8001, reload=False)
