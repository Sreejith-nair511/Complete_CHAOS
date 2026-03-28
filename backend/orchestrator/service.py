from __future__ import annotations

import time
from dataclasses import dataclass


@dataclass
class ServiceHealth:
    name: str
    status: str
    health: int


class OrchestratorService:
    """Kubernetes-style orchestration: five logical microservices as managed pods.
    
    Monitors system state and orchestrates service lifecycle:
    - All services start RUNNING
    - On failure: detection + recovery pods → RESTARTING
    - After recovery: all pods → RUNNING
    """

    def __init__(self) -> None:
        self.services: dict[str, ServiceHealth] = {
            "edge_device_service": ServiceHealth(name="edge_device_service", status="ACTIVE", health=100),  # PHYSICAL
            "device_service": ServiceHealth(name="device_service", status="RUNNING", health=100),
            "telemetry_service": ServiceHealth(name="telemetry_service", status="RUNNING", health=100),
            "detection_service": ServiceHealth(name="detection_service", status="RUNNING", health=100),
            "recovery_service": ServiceHealth(name="recovery_service", status="RUNNING", health=100),
            "orchestrator_service": ServiceHealth(name="orchestrator_service", status="RUNNING", health=100),
        }
        self.restart_logs: list[dict] = []
        self.pod_restart_counts: dict[str, int] = {svc: 0 for svc in self.services}
        self.pod_start_times: dict[str, float] = {svc: time.time() for svc in self.services}
        self._log_kubernetes_event("Orchestrator initialized - monitoring 6 pods (1 physical + 5 virtual)")
        self._log_kubernetes_event("All pods scheduled and RUNNING")

    def _log_kubernetes_event(self, message: str) -> None:
        """Log Kubernetes-style orchestration events."""
        ts = time.time()
        self.restart_logs.insert(0, {"ts": ts, "message": message})
        self.restart_logs[:] = self.restart_logs[:40]

    def mark_failure(self) -> None:
        """Simulate Kubernetes pod restart on system failure."""
        # Edge device continues running (physical hardware)
        self.services["edge_device_service"].status = "ACTIVE"
        self.services["edge_device_service"].health = 100
        
        # Telemetry continues running but degraded
        self.services["telemetry_service"].status = "RUNNING"
        self.services["telemetry_service"].health = 72
        
        # Detection and recovery pods need restart
        self.services["detection_service"].status = "RESTARTING"
        self.services["detection_service"].health = 32
        self.pod_restart_counts["detection_service"] += 1
        
        self.services["recovery_service"].status = "RESTARTING"
        self.services["recovery_service"].health = 48
        self.pod_restart_counts["recovery_service"] += 1
        
        # Device service remains stable
        self.services["device_service"].status = "RUNNING"
        self.services["device_service"].health = 100
        
        # Orchestrator coordinates recovery
        self.services["orchestrator_service"].status = "RUNNING"
        self.services["orchestrator_service"].health = 78
        
        # Log Kubernetes-style events
        self._log_kubernetes_event("⚠️  FAILURE DETECTED: Anomaly score critical")
        self._log_kubernetes_event("🔄 POD RESTART: detection_service (restart count: {})".format(self.pod_restart_counts["detection_service"]))
        self._log_kubernetes_event("🔄 POD RESTART: recovery_service (restart count: {})".format(self.pod_restart_counts["recovery_service"]))
        self._log_kubernetes_event("📊 Pod health check: edge=ACTIVE, telemetry=DEGRADED, device=HEALTHY, orchestrator=COORDINATING")
        self._log_kubernetes_event("🎯 Failure detected - initiating pod restart sequence")

    def mark_recovering(self) -> None:
        """Mark services as recovering (rollout in progress)."""
        self.services["recovery_service"].status = "RESTARTING"
        self.services["recovery_service"].health = 66
        self.services["detection_service"].status = "RESTARTING"
        self.services["detection_service"].health = 45
        self._log_kubernetes_event("🚀 Rollout in progress - recovery pod deploying")
        self._log_kubernetes_event("⏳ Detection pod restarting...")
        self._log_kubernetes_event("⚙️  Orchestrator coordinating failover to backup instances")

    def mark_recovered(self) -> None:
        """All pods restored to healthy state."""
        for key in self.services:
            self.services[key].status = "RUNNING"
            self.services[key].health = 100
            # Reset start time on recovery
            self.pod_start_times[key] = time.time()
        self._log_kubernetes_event("✅ POD READY: detection_service")
        self._log_kubernetes_event("✅ POD READY: recovery_service")
        self._log_kubernetes_event("✨ All pods RUNNING - rollout complete")
        self._log_kubernetes_event("🎉 System health restored - all services operational")

    def health_map(self) -> list[dict]:
        """Return all 6 services (1 physical + 5 virtual) with uptime info."""
        order = [
            "edge_device_service",  # PHYSICAL
            "device_service",
            "telemetry_service",
            "detection_service",
            "recovery_service",
            "orchestrator_service",
        ]
        result = []
        now = time.time()
        for k in order:
            svc = self.services[k]
            uptime_s = now - self.pod_start_times.get(k, now)
            result.append({
                "name": svc.name,
                "status": svc.status,
                "health": svc.health,
                "restarts": self.pod_restart_counts.get(k, 0),
                "uptime_s": round(uptime_s, 1)
            })
        return result
