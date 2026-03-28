from __future__ import annotations

import logging
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel

from detector import FailureDetector
from metrics_parser import parse_prometheus_exposition
from models import DeviceType, ExposedMetricsResponse, HeartbeatResponse, InjectFailureResponse, StatusResponse
from prometheus_metrics import export_metrics, metrics_content_type
from state import SystemState

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s - %(message)s")
logger = logging.getLogger("self_healing.api")

state = SystemState(heartbeat_threshold_s=5.0, max_events=50)  # Increased from 20 to 50 for better history
detector = FailureDetector(
    state=state, tick_s=1.0, recovery_delay_s=state.recovery_service.recovery_delay_s
)


class HeartbeatBody(BaseModel):
    device_type: DeviceType = DeviceType.RASPBERRY_PI


class InjectFailureBody(BaseModel):
    duration_s: float = 10.0


class RecoverResponse(BaseModel):
    ok: bool
    message: str


@asynccontextmanager
async def lifespan(_: FastAPI):
    state.tick_simulation()
    _ = state.snapshot()
    detector.start()
    try:
        yield
    finally:
        detector.stop()


app = FastAPI(title="Self-Healing Edge System (PS1)", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root() -> JSONResponse:
    return JSONResponse(
        {
            "service": "self-healing-backend",
            "message": "Frontend runs on Next.js app",
            "frontend_url": "http://localhost:3000",
        }
    )


@app.post("/api/heartbeat", response_model=HeartbeatResponse)
def heartbeat(body: HeartbeatBody | None = None) -> HeartbeatResponse:
    _ = body.device_type if body is not None else DeviceType.RASPBERRY_PI
    state.record_heartbeat(external=True)
    snapshot = state.snapshot()
    return HeartbeatResponse(
        ok=True,
        status=snapshot.status,
        device_name=snapshot.device_name,
        device_status=snapshot.device_status,
        heartbeat_delay=snapshot.heartbeat_delay,
        anomaly_score=snapshot.anomaly_score,
    )


@app.get("/api/status", response_model=StatusResponse)
def status() -> StatusResponse:
    return state.snapshot()


@app.get("/api/services")
def services() -> dict:
    """Kubernetes-style service inventory (same sources as /api/status)."""
    return state.services_api_payload()


@app.get("/metrics")
def prometheus_metrics() -> Response:
    _ = state.snapshot()
    return Response(content=export_metrics(), media_type=metrics_content_type())


@app.get("/api/observability-metrics", response_model=ExposedMetricsResponse)
def observability_metrics_json() -> ExposedMetricsResponse:
    """Same numbers as /metrics (Prometheus text), parsed for embedded UI charts."""
    snap = state.snapshot()
    raw = export_metrics().decode("utf-8")
    parsed = parse_prometheus_exposition(raw)
    return ExposedMetricsResponse(
        heartbeat_delay=float(parsed.get("heartbeat_delay", snap.heartbeat_delay)),
        anomaly_score=float(parsed.get("anomaly_score", snap.anomaly_score)),
        failure_count=float(parsed.get("failure_count", snap.failures)),
        recovery_count=float(parsed.get("recovery_count", snap.recoveries)),
        cpu_usage=float(parsed.get("cpu_usage", snap.cpu_usage)),
        memory_usage=float(parsed.get("memory_usage", snap.memory_usage)),
        packet_loss=float(parsed.get("packet_loss", snap.packet_loss)),
    )


@app.post("/api/inject-failure", response_model=InjectFailureResponse)
def inject_failure(body: InjectFailureBody | None = None) -> InjectFailureResponse:
    duration = 10.0 if body is None else max(1.0, float(body.duration_s))
    state.inject_failure(duration_s=duration)
    return InjectFailureResponse(ok=True, mode="stop_heartbeat", message=f"Injected heartbeat loss for {duration:.1f}s")


@app.post("/api/recover", response_model=RecoverResponse)
def recover() -> RecoverResponse:
    if state.start_recovery():
        time.sleep(state.recovery_service.recovery_delay_s)
        state.complete_recovery()
        return RecoverResponse(ok=True, message="Recovery completed")
    return RecoverResponse(ok=True, message="Recovery already in progress")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
