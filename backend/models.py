from __future__ import annotations

from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class SystemStatus(str, Enum):
    HEALTHY = "HEALTHY"
    FAILURE = "FAILURE"


class DeviceType(str, Enum):
    ARDUINO_UNO = "ARDUINO_UNO"
    RASPBERRY_PI = "RASPBERRY_PI"


class EventType(str, Enum):
    """Event types for system audit log. Only meaningful events are logged."""
    DEVICE_CONNECTED = "DEVICE CONNECTED"
    TELEMETRY_UPDATED = "TELEMETRY UPDATED"
    ML_ANOMALY_DETECTED = "ML ANOMALY DETECTED"
    FAILURE_DETECTED = "FAILURE DETECTED"
    RECOVERY_START = "RECOVERY START"
    RECOVERY_COMPLETE = "RECOVERY COMPLETE"
    POD_RESTART = "POD RESTART"
    CHAOS = "CHAOS"
    KUBERNETES_EVENT = "KUBERNETES EVENT"


class Event(BaseModel):
    ts: float
    type: EventType
    message: str


class MicroserviceStatus(BaseModel):
    status: str
    health: int


class StatusResponse(BaseModel):
    status: SystemStatus
    device_name: str
    device_status: str
    last_heartbeat: Optional[float]
    delay: float
    heartbeat_delay: float
    telemetry_rate_hz: float
    adaptive_threshold_s: float
    cpu_usage: float
    memory_usage: float
    system_load: float
    packet_loss: float
    response_time_ms: float
    response_time: float
    anomaly_score: float
    self_healing_score: float
    failures: int
    recoveries: int
    failure_count: int
    recovery_count: int
    events: list[Event]
    service_health_map: list[dict]
    services: dict[str, MicroserviceStatus]
    restart_logs: list[dict]
    now_ts: float
    telemetry_history: dict[str, list[float]] = Field(default_factory=dict)
    service_logs: dict[str, list[str]] = Field(default_factory=dict)  # NEW: Structured per-service logs


class HeartbeatResponse(BaseModel):
    ok: bool
    status: SystemStatus
    device_name: str
    device_status: str
    heartbeat_delay: float
    anomaly_score: float


class InjectFailureResponse(BaseModel):
    ok: bool
    mode: str
    message: str


class ExposedMetricsResponse(BaseModel):
    """Values aligned with Prometheus gauges (parsed from /metrics for UI)."""

    heartbeat_delay: float
    anomaly_score: float
    failure_count: float
    recovery_count: float
    cpu_usage: float
    memory_usage: float
    packet_loss: float
    source: str = "prometheus_text"
