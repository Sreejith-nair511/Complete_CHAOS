"""Prometheus gauges updated from live system state."""

from __future__ import annotations

from prometheus_client import CONTENT_TYPE_LATEST, Gauge, generate_latest

from models import StatusResponse

heartbeat_delay_g = Gauge(
    "heartbeat_delay",
    "Current heartbeat delay in seconds (PS1 telemetry).",
)
anomaly_score_g = Gauge(
    "anomaly_score",
    "Multi-signal anomaly score.",
)
failure_count_g = Gauge(
    "failure_count",
    "Cumulative failure events detected.",
)
recovery_count_g = Gauge(
    "recovery_count",
    "Cumulative autonomous recovery completions.",
)
cpu_usage_g = Gauge("cpu_usage", "Synthetic edge CPU utilization (percent).")
memory_usage_g = Gauge("memory_usage", "Synthetic edge memory utilization (percent).")
packet_loss_g = Gauge("packet_loss", "Synthetic packet loss (percent).")

# Service health gauges for each of the 6 microservices
device_service_health_g = Gauge("device_service_health", "Device service health percentage")
telemetry_service_health_g = Gauge("telemetry_service_health", "Telemetry service health percentage")
detection_service_health_g = Gauge("detection_service_health", "Detection service health percentage")
recovery_service_health_g = Gauge("recovery_service_health", "Recovery service health percentage")
orchestrator_service_health_g = Gauge("orchestrator_service_health", "Orchestrator service health percentage")
observability_service_health_g = Gauge("observability_service_health", "Observability service health percentage")


def export_metrics():
    """Raw Prometheus exposition body."""
    return generate_latest()


def metrics_content_type() -> str:
    return CONTENT_TYPE_LATEST


def update_metrics_from_snapshot(snapshot: StatusResponse) -> None:
    heartbeat_delay_g.set(snapshot.heartbeat_delay)
    anomaly_score_g.set(snapshot.anomaly_score)
    failure_count_g.set(float(snapshot.failures))
    recovery_count_g.set(float(snapshot.recoveries))
    cpu_usage_g.set(snapshot.cpu_usage)
    memory_usage_g.set(snapshot.memory_usage)
    packet_loss_g.set(snapshot.packet_loss)
    
    # Update service health metrics from orchestrator
    if snapshot.service_health_map:
        for svc in snapshot.service_health_map:
            name = svc.get("name", "")
            health = float(svc.get("health", 0))
            
            if name == "device_service":
                device_service_health_g.set(health)
            elif name == "telemetry_service":
                telemetry_service_health_g.set(health)
            elif name == "detection_service":
                detection_service_health_g.set(health)
            elif name == "recovery_service":
                recovery_service_health_g.set(health)
            elif name == "orchestrator_service":
                orchestrator_service_health_g.set(health)
            elif name == "observability_service":
                observability_service_health_g.set(health)
