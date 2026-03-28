from __future__ import annotations

import logging
import threading
import time
from collections import deque
from typing import Deque

from detection_service.service import DetectionService
from device_service.service import DeviceService
from gateway.service import GatewayService
from models import Event, EventType, MicroserviceStatus, StatusResponse, SystemStatus
from orchestrator.service import OrchestratorService
from prometheus_metrics import update_metrics_from_snapshot
from recovery_service.service import RecoveryService
from telemetry_service.service import TelemetryService

logger = logging.getLogger("self_healing.state")

_DETECTING = "Detecting Device..."
_PI_PROMOTE_TICKS = 2


class SystemState:
    def __init__(self, heartbeat_threshold_s: float = 5.0, max_events: int = 50) -> None:
        self._lock = threading.Lock()
        self._status: SystemStatus = SystemStatus.HEALTHY
        self._device_name = _DETECTING
        self._device_public_status = "INITIALIZING"
        self._system_active = False  # Force flag for demo mode
        self._failure_count = 0
        self._recovery_count = 0
        self._events: Deque[Event] = deque(maxlen=max(1, max_events))
        
        # Structured per-service logging (last 10 entries each)
        self._service_logs: dict[str, Deque[str]] = {
            "edge": deque(maxlen=10),      # Edge device service logs
            "device": deque(maxlen=10),
            "telemetry": deque(maxlen=10),
            "detection": deque(maxlen=10),
            "recovery": deque(maxlen=10),
            "orchestrator": deque(maxlen=10),
        }
        
        self.telemetry = TelemetryService(base_threshold_s=heartbeat_threshold_s)
        self.device_service = DeviceService()
        self.detection_service = DetectionService()
        self.recovery_service = RecoveryService(recovery_delay_s=2.0)
        self.orchestrator = OrchestratorService()
        self.gateway = GatewayService()
        self._recovery_in_progress = False
        self._last_telemetry_update_log_ts: float = 0.0
        self._telemetry_ticks = 0
        self._consecutive_zero_telemetry = 0  # Track zero telemetry
        
        # Initialize with startup events
        self._log_locked(EventType.RECOVERY_COMPLETE, "System initialized — shared state online")
        self._log_locked(EventType.KUBERNETES_EVENT, "Kubernetes orchestrator started - monitoring 6 pods")
        
        # Initialize ALL service logs with visible entries
        self._log_service("edge", "🔌 Edge device service STARTED - Scanning for COM ports...")
        self._log_service("device", "⚙️ Device service STARTED - Monitoring layer ready")
        self._log_service("telemetry", "📡 Telemetry service STARTED - Metrics generation active")
        self._log_service("detection", "🤖 Detection service STARTED - ML anomaly detection ready")
        self._log_service("recovery", "🔧 Recovery service STARTED - Autonomous healing on standby")
        self._log_service("orchestrator", "☸️ Kubernetes orchestrator STARTED - Monitoring 6 pods (1 physical + 5 virtual)")
        
        logger.info("✅ All 6 microservices initialized and logging enabled")

    def _log_locked(self, event_type: EventType, message: str, ts: float | None = None) -> None:
        now = ts if ts is not None else time.time()
        self._events.appendleft(Event(ts=now, type=event_type, message=message))

    def _log_service(self, service_name: str, message: str) -> None:
        """Log to specific service log array (last 10 entries)."""
        if service_name in self._service_logs:
            now = time.time()
            timestamp = time.strftime("%H:%M:%S", time.localtime(now))
            self._service_logs[service_name].appendleft(f"[{timestamp}] {message}")

    def get_service_logs(self) -> dict[str, list[str]]:
        """Get all service logs for API response."""
        with self._lock:
            logs = {
                "edge": list(self._service_logs["edge"]),
                "device": list(self._service_logs["device"]),
                "telemetry": list(self._service_logs["telemetry"]),
                "detection": list(self._service_logs["detection"]),
                "recovery": list(self._service_logs["recovery"]),
                "orchestrator": list(self._service_logs["orchestrator"]),
            }
            # Debug logging
            total_logs = sum(len(v) for v in logs.values())
            logger.info(f"📋 Returning {total_logs} service logs (edge={len(logs['edge'])}, device={len(logs['device'])}, telemetry={len(logs['telemetry'])})")
            return logs

    def _edge_active_locked(self) -> bool:
        return self._device_name in ("Arduino Uno", "Raspberry Pi")

    def _resolve_arduino_locked(self) -> None:
        """CRITICAL: FORCE activation on ANY COM port detection with model identification."""
        has_com_port = self.device_service.has_arduino_like_port()
        
        # IMMEDIATE FORCE ACTIVATION when COM port detected
        if has_com_port:
            # Use the detect_device function directly for detailed info
            from device_service.service import detect_device
            device_info = detect_device()
            detected_name = device_info.get("device_name", "Arduino Uno")
            
            if self._device_name != detected_name or not self._system_active:
                old_name = self._device_name
                self._device_name = detected_name
                self._device_public_status = "ACTIVE"
                self._system_active = True  # FORCE IMMEDIATE
                logger.info(f"🔌 COM PORT DETECTED → FORCE ACTIVATING {detected_name}")
                self._log_locked(EventType.DEVICE_CONNECTED, f"DEVICE CONNECTED: {detected_name} (COM port active)")
                self._log_service("edge", f"✅ DEVICE CONNECTED (COM) - {detected_name} ACTIVE")
                self._log_service("device", f"Edge layer activated - monitoring {detected_name}")
                logger.info(f"📝 Device changed from '{old_name}' to '{detected_name}'")
            return
        
        # Fallback to Raspberry Pi if no Arduino but system should be active
        if self._device_name and self._device_name != "Raspberry Pi":
            old_name = self._device_name
            self._device_name = "Raspberry Pi"
            self._device_public_status = "ACTIVE"
            self._system_active = True
            self._log_service("edge", f"⚠️ {old_name} disconnected → Switching to internal simulation")
            self._log_service("device", f"{old_name} disconnected → Raspberry Pi mode")
            self._log_locked(EventType.DEVICE_CONNECTED, f"DEVICE: {old_name} disconnected → Raspberry Pi mode")
            logger.info(f"📝 Device changed from '{old_name}' to 'Raspberry Pi'")

    def _resolve_pi_after_telemetry_locked(self) -> None:
        """Promote to Raspberry Pi after telemetry active without Arduino."""
        if self.device_service.has_arduino_like_port():
            return
        if self._device_name != _DETECTING:
            return
        if self._telemetry_ticks < _PI_PROMOTE_TICKS:
            return
        
        # FORCE activation on Raspberry Pi mode too
        self._device_name = "Raspberry Pi"
        self._device_public_status = "ACTIVE"
        self._system_active = True  # FORCE system active
        self._log_locked(EventType.DEVICE_CONNECTED, "DEVICE CONNECTED: Raspberry Pi (internal edge engine)")
        logger.info("Raspberry Pi mode activated - system ENABLED")

    def tick_simulation(self) -> None:
        """CRITICAL PATCH: Force telemetry generation IMMEDIATELY on COM detection."""
        with self._lock:
            old_device_name = self._device_name
            self._resolve_arduino_locked()
            new_device_name = self._device_name
            
            # Log device connection changes prominently
            if old_device_name != new_device_name and new_device_name in ("Arduino Uno", "Raspberry Pi"):
                logger.info(f"🔌 DEVICE CHANGE: {old_device_name} → {new_device_name}")
                self._log_service("edge", f"DEVICE SWITCH: {old_device_name} → {new_device_name}")
            
            now = time.time()
            edge = self._edge_active_locked()
            
            # FORCE activation after 2 ticks if still detecting
            if not self._system_active and self._telemetry_ticks >= 2:
                logger.info("⚠️ No device after 2 ticks → FORCING Raspberry Pi mode")
                self._device_name = "Raspberry Pi"
                self._device_public_status = "ACTIVE"
                self._system_active = True
                self._log_locked(EventType.DEVICE_CONNECTED, "DEVICE CONNECTED: Raspberry Pi (forced for demo)")
                self._log_service("edge", "No physical device detected → Starting internal simulation")
            
            # CRITICAL: Force edge_active TRUE as soon as system is active
            force_edge_active = self._system_active or edge
            
            # GENERATE TELEMETRY EVERY TICK (1 second)
            self.telemetry.live_tick(now, edge_active=force_edge_active)
            self._telemetry_ticks += 1
            
            # Verify telemetry is not zero
            current_cpu = self.telemetry.peek_for_detection(now, force_edge_active, False, False)[0]
            if current_cpu < 1.0:
                self._consecutive_zero_telemetry += 1
                if self._consecutive_zero_telemetry >= 2:
                    logger.warning("🚨 ZERO TELEMETRY DETECTED → Forcing non-zero values")
                    self.telemetry.force_nonzero_generation()
            else:
                self._consecutive_zero_telemetry = 0
            
            # LOG TELEMETRY EVERY SECOND (visible in UI events)
            if force_edge_active and (now - self._last_telemetry_update_log_ts) >= 1.0:
                t = self.telemetry.snapshot(now, edge_active=force_edge_active, system_failed=False, recovery_active=False, anomaly_score=0.0)
                self._log_locked(
                    EventType.TELEMETRY_UPDATED,
                    f"📡 TELEMETRY: cpu={t.cpu_usage:.1f}% mem={t.memory_usage:.1f}% loss={t.packet_loss:.2f}%",
                )
                self._log_service("telemetry", f"✅ Metrics: CPU={t.cpu_usage:.1f}% | MEM={t.memory_usage:.1f}% | LOSS={t.packet_loss:.2f}%")
                self._last_telemetry_update_log_ts = now
            
            # LOG DEVICE SERVICE STATUS EVERY 5 SECONDS
            if (now - self._last_telemetry_update_log_ts) >= 5.0:
                self._log_service("device", f"⏱️ Monitoring active - Device: {self._device_name}")
            
            self._resolve_pi_after_telemetry_locked()

    def refresh_device_from_hardware(self) -> None:
        with self._lock:
            self._resolve_arduino_locked()
            self._resolve_pi_after_telemetry_locked()

    def current_device_name(self) -> str:
        with self._lock:
            self._resolve_arduino_locked()
            return self._device_name

    def record_heartbeat(self, external: bool = True) -> None:
        _ = external
        with self._lock:
            if self.telemetry.record_heartbeat():
                self._resolve_arduino_locked()

    def inject_failure(self, duration_s: float = 10.0) -> None:
        with self._lock:
            self.telemetry.inject_heartbeat_loss(duration_s=duration_s)
            self._log_locked(EventType.CHAOS, f"Injected heartbeat loss for {duration_s:.1f}s")

    def evaluate_anomaly(self) -> tuple[bool, float]:
        with self._lock:
            now = time.time()
            edge_active = self._edge_active_locked()
            skip = not edge_active or self._recovery_in_progress
            delay = self.telemetry.compute_delay_s(now)
            fail = self._status == SystemStatus.FAILURE
            rec = self._recovery_in_progress
            cpu_guess, loss_guess = self.telemetry.peek_for_detection(now, edge_active, fail, rec)
            result = self.detection_service.detect(
                delay_s=delay,
                adaptive_threshold_s=self.telemetry.adaptive_threshold(),
                delay_history=self.telemetry.delay_history,
                cpu_usage=cpu_guess,
                packet_loss_pct=loss_guess,
                skip=skip,
            )
            return result.is_anomaly, result.anomaly_score

    def mark_failure(self, reason: str) -> bool:
        """Mark system failure and trigger orchestrator pod restart."""
        with self._lock:
            if self._status == SystemStatus.FAILURE:
                return False
            self._status = SystemStatus.FAILURE
            self._failure_count += 1
            self._log_locked(EventType.ML_ANOMALY_DETECTED, f"ML ANOMALY DETECTED: {reason}")
            self._log_locked(EventType.POD_RESTART, "POD RESTART: detection_service, recovery_service")
            self._log_locked(EventType.KUBERNETES_EVENT, "Kubernetes: Scaling down affected pods")
            self._log_locked(EventType.KUBERNETES_EVENT, "Kubernetes: Deploying replacement instances")
            
            # Log to service-specific logs
            self._log_service("detection", f"ML DETECTED ANOMALY - {reason}")
            self._log_service("recovery", "RECOVERY START - Pod restart initiated")
            self._log_service("orchestrator", "K8s restarting pods (detection + recovery)")
            
            self.orchestrator.mark_failure()
            return True

    def start_recovery(self) -> bool:
        with self._lock:
            if self._recovery_in_progress:
                return False
            self._recovery_in_progress = True
            self._log_locked(EventType.RECOVERY_START, "RECOVERY START")
            self._log_locked(EventType.KUBERNETES_EVENT, "Kubernetes: Initiating recovery rollout")
            self._log_locked(EventType.KUBERNETES_EVENT, "Kubernetes: Health checks scheduled for recovering pods")
            
            # Log to service-specific logs
            self._log_service("recovery", "RECOVERY START - Autonomous healing initiated")
            self._log_service("orchestrator", "K8s health checks scheduled")
            
            self.orchestrator.mark_recovering()
            return True

    def complete_recovery(self) -> None:
        with self._lock:
            now = time.time()
            self.recovery_service.recover()
            self._status = SystemStatus.HEALTHY
            self._recovery_count += 1
            self._recovery_in_progress = False
            self.telemetry.ignore_heartbeat_until_ts = 0.0
            self.telemetry.last_heartbeat_ts = now - 0.35
            self.orchestrator.mark_recovered()
            self._log_locked(EventType.RECOVERY_COMPLETE, "RECOVERY COMPLETE", now)
            self._log_locked(EventType.KUBERNETES_EVENT, "Kubernetes: All pods healthy - rollout complete")
            self._log_locked(EventType.TELEMETRY_UPDATED, f"System restored: failures={self._failure_count} recoveries={self._recovery_count}")
            
            # Log to service-specific logs
            self._log_service("recovery", "RECOVERY COMPLETE - System restored to HEALTHY")
            self._log_service("orchestrator", "K8s pods stable - All services RUNNING")
            self._log_service("detection", "Monitoring resumed - Anomaly detection active")

    def _services_payload_locked(self) -> dict[str, MicroserviceStatus]:
        out: dict[str, MicroserviceStatus] = {}
        for row in self.orchestrator.health_map():
            name = row["name"]
            out[name] = MicroserviceStatus(status=row["status"], health=row["health"])
        return out

    def services_api_payload(self) -> dict:
        """Extended API payload with service logs for UI display."""
        with self._lock:
            return {
                "services": self._services_payload_locked(),
                "service_health_map": self.orchestrator.health_map(),
                "device_name": self._device_name,
                "system_status": self._status.value,
                "service_logs": self.get_service_logs(),  # NEW: Structured logs
            }

    def snapshot(self) -> StatusResponse:
        with self._lock:
            self._resolve_arduino_locked()
            self._resolve_pi_after_telemetry_locked()
            now = time.time()
            edge_active = self._edge_active_locked()
            skip_detect = not edge_active or self._recovery_in_progress
            fail = self._status == SystemStatus.FAILURE
            rec = self._recovery_in_progress
            cpu_guess, loss_guess = self.telemetry.peek_for_detection(now, edge_active, fail, rec)
            delay = self.telemetry.compute_delay_s(now)
            d = self.detection_service.detect(
                delay_s=delay,
                adaptive_threshold_s=self.telemetry.adaptive_threshold(),
                delay_history=self.telemetry.delay_history,
                cpu_usage=cpu_guess,
                packet_loss_pct=loss_guess,
                skip=skip_detect,
            )
            t = self.telemetry.snapshot(
                now,
                edge_active=edge_active,
                system_failed=fail,
                recovery_active=rec,
                anomaly_score=d.anomaly_score,
            )
            self_healing_score = max(
                0.0,
                100.0
                - (self._failure_count * 8.0)
                + (self._recovery_count * 5.0)
                - (d.anomaly_score * 20),
            )
            safe_name = (self._device_name or "").strip() or _DETECTING
            svc_map = self._services_payload_locked()
            hist = self.telemetry.chart_series()
            payload = StatusResponse(
                status=self._status,
                device_name=safe_name,
                device_status=self._device_public_status,
                last_heartbeat=t.last_heartbeat_ts,
                delay=t.heartbeat_delay_s,
                heartbeat_delay=t.heartbeat_delay_s,
                telemetry_rate_hz=t.telemetry_rate_hz,
                adaptive_threshold_s=t.adaptive_threshold_s,
                cpu_usage=t.cpu_usage,
                memory_usage=t.memory_usage,
                system_load=t.system_load,
                packet_loss=t.packet_loss,
                response_time_ms=t.response_time_ms,
                response_time=t.response_time_ms,
                anomaly_score=d.anomaly_score,
                self_healing_score=round(self_healing_score, 2),
                failures=self._failure_count,
                recoveries=self._recovery_count,
                failure_count=self._failure_count,
                recovery_count=self._recovery_count,
                events=list(self._events),
                service_health_map=self.orchestrator.health_map(),
                services=svc_map,
                restart_logs=list(self.orchestrator.restart_logs),
                now_ts=now,
                telemetry_history=hist,
                service_logs=self.get_service_logs(),  # INCLUDE SERVICE LOGS
            )
            update_metrics_from_snapshot(payload)
            if edge_active and (now - self._last_telemetry_update_log_ts) >= 10.0:
                self._log_locked(
                    EventType.TELEMETRY_UPDATED,
                    f"Telemetry: delay={t.heartbeat_delay_s:.2f}s cpu={t.cpu_usage:.1f}% mem={t.memory_usage:.1f}% loss={t.packet_loss:.2f}%",
                )
                self._last_telemetry_update_log_ts = now
            return payload
