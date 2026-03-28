from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager

import requests
from fastapi import FastAPI, Query
from pydantic import BaseModel

from detector import MonitorLoop
from recovery import RecoveryEngine
from state import MonitorState

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s - %(message)s")

state = MonitorState(
    heartbeat_threshold_s=float(os.getenv("HEARTBEAT_THRESHOLD_S", os.getenv("HEARTBEAT_TIMEOUT_S", "5"))),
)
loop = MonitorLoop(state=state, interval_s=1.0)
manual_recovery = RecoveryEngine(target_service=os.getenv("TARGET_RECOVERY_SERVICE", "api-service"))
api_service_url = os.getenv("API_SERVICE_URL", "http://api-service:8001")


class InjectBody(BaseModel):
    mode: str = "stop_heartbeat"
    duration_s: float = 45.0


@asynccontextmanager
async def lifespan(_: FastAPI):
    loop.start()
    try:
        yield
    finally:
        loop.stop()


app = FastAPI(title="Monitor Service", version="1.0.0", lifespan=lifespan)


@app.post("/heartbeat")
def heartbeat() -> dict:
    state.record_heartbeat()
    return {"ok": True}


@app.get("/status")
def status() -> dict:
    return state.snapshot().__dict__


@app.get("/events")
def events(limit: int = Query(default=30, ge=1, le=200)) -> dict:
    return {"events": state.events(limit=limit)}


@app.post("/recover")
def recover() -> dict:
    ok = manual_recovery.restart_target(reason="Manual recovery: optional service restart")
    state.clear_chaos_flags()
    state.apply_autonomous_recovery(reason="Manual recovery requested", simulate_heartbeat=True)
    return {"ok": True, "docker_restart_ok": ok}


@app.post("/inject-failure")
def inject_failure(body: InjectBody) -> dict:
    mode = body.mode.lower().strip()
    if mode == "stop_heartbeat":
        state.begin_chaos_stop_heartbeat(duration_s=body.duration_s)
        return {"ok": True, "mode": mode}

    if mode == "api_failure":
        state.set_chaos_api_failure(True)
        try:
            response = requests.post(
                f"{api_service_url}/chaos/latency",
                json={"latency_ms": 0, "error_mode": True},
                timeout=2.0,
            )
            response.raise_for_status()
        except requests.RequestException as exc:
            state.add_event("CHAOS", f"API chaos request failed (flag still set): {exc}")
        return {"ok": True, "mode": mode}

    return {"ok": False, "error": "Unsupported mode. Use stop_heartbeat or api_failure."}


@app.get("/metrics")
def metrics() -> dict:
    s = state.snapshot()
    return {
        "heartbeat_delay_s": s.heartbeat_delay_s,
        "heartbeat_inter_delay_s": s.heartbeat_inter_delay_s,
        "anomaly_score": s.anomaly_score,
        "failure_count": s.failure_count,
        "recovery_count": s.recovery_count,
        "status": s.system_status,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8003, reload=False)
