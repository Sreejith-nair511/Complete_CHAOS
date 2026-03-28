from __future__ import annotations

import logging
import os
import threading
import time

from recovery import RecoveryEngine
from state import MonitorState

logger = logging.getLogger("monitor.detector")


class MonitorLoop:
    """
    Background loop: PS1 detection uses live heartbeat telemetry only.
    anomaly_score = heartbeat_delay / threshold  -> unhealthy if > 1
    Chaos API failure forces unhealthy until autonomous recovery clears it.
    """

    def __init__(self, state: MonitorState, interval_s: float = 1.0) -> None:
        self.state = state
        self.interval_s = interval_s
        self.target_service = os.getenv("TARGET_RECOVERY_SERVICE", "api-service")
        self.recovery = RecoveryEngine(target_service=self.target_service)
        self._thread: threading.Thread | None = None
        self._stop_event = threading.Event()
        self._cooldown_s = float(os.getenv("RECOVERY_COOLDOWN_S", "4"))
        self._last_recovery_ts: float | None = None
        self._failure_since: float | None = None
        self._min_failure_s = float(os.getenv("MIN_FAILURE_BEFORE_RECOVER_S", "1"))

    def start(self) -> None:
        if self._thread and self._thread.is_alive():
            return
        self._stop_event.clear()
        self._thread = threading.Thread(target=self._run, name="monitor-loop", daemon=True)
        self._thread.start()
        logger.info("Monitor loop started (heartbeat + chaos detection).")

    def stop(self) -> None:
        self._stop_event.set()
        if self._thread:
            self._thread.join(timeout=2.0)
        logger.info("Monitor loop stopped.")

    def _run(self) -> None:
        while not self._stop_event.is_set():
            self._tick()
            self._stop_event.wait(self.interval_s)

    def _tick(self) -> None:
        snap = self.state.snapshot()
        unhealthy = bool(snap.chaos_api_failure_active) or snap.anomaly_score > 1.0

        if unhealthy:
            reason = self._failure_reason(snap)
            issue = "API_FAILURE" if snap.chaos_api_failure_active else "HEARTBEAT_TIMEOUT"
            self.state.detect_failure(issue_type=issue, reason=reason)
            now = time.time()
            if self._failure_since is None:
                self._failure_since = now
            if now - self._failure_since >= self._min_failure_s:
                self._maybe_autonomous_recover(issue)
            return

        self._failure_since = None
        self.state.set_healthy("Telemetry nominal: heartbeat within threshold.")

    def _failure_reason(self, snap) -> str:
        if snap.chaos_api_failure_active:
            return "Chaos API failure flag active"
        return f"Heartbeat delay {snap.heartbeat_delay_s:.2f}s (threshold {self.state.heartbeat_threshold_s:.2f}s)"

    def _maybe_autonomous_recover(self, issue: str) -> None:
        now = time.time()
        if self._last_recovery_ts is not None and (now - self._last_recovery_ts) < self._cooldown_s:
            return

        self.state.add_event("DECIDE", f"Autonomous recovery triggered for {issue}")
        self._last_recovery_ts = now

        if issue == "API_FAILURE":
            ok = self.recovery.restart_target(reason="Autonomous recovery: API chaos")
            if not ok:
                self.state.add_event("RECOVERY", "Docker restart failed; clearing chaos flags only")

        self.state.apply_autonomous_recovery(
            reason=f"Autonomous self-heal after {issue}",
            simulate_heartbeat=True,
        )

