from __future__ import annotations

import threading
import time
from collections import deque
from dataclasses import asdict, dataclass
from typing import Deque, Optional


@dataclass
class Event:
    ts: float
    kind: str
    message: str


@dataclass
class Snapshot:
    system_status: str
    issue_type: str
    last_heartbeat_ts: Optional[float]
    heartbeat_delay_s: float
    heartbeat_inter_delay_s: float
    anomaly_score: float
    anomaly_detected: bool
    failure_count: int
    recovery_count: int
    chaos_stop_heartbeat_active: bool
    chaos_api_failure_active: bool
    now_ts: float


class MonitorState:
    """
    PS1 state: Arduino heartbeat stream is primary telemetry.
    anomaly_score = heartbeat_delay_s / heartbeat_threshold_s
    If anomaly_score > 1 -> unhealthy (FAILURE when enforced by detector).
    """

    def __init__(self, heartbeat_threshold_s: float = 5.0) -> None:
        self.heartbeat_threshold_s = max(0.1, float(heartbeat_threshold_s))
        self._lock = threading.Lock()
        self._monitor_start_ts = time.time()
        self._last_heartbeat_ts: Optional[float] = None
        self._prev_heartbeat_ts: Optional[float] = None
        self._heartbeat_inter_delay_s = 0.0
        self._status = "HEALTHY"
        self._issue_type = "NONE"
        self._anomaly_detected = False
        self._failure_count = 0
        self._recovery_count = 0
        self._ignore_heartbeat_until = 0.0
        self._chaos_api_failure = False
        self._events: Deque[Event] = deque(maxlen=300)
        self._events.appendleft(Event(ts=time.time(), kind="STATUS", message="Monitor initialized (heartbeat telemetry)"))

    def begin_chaos_stop_heartbeat(self, duration_s: float = 45.0) -> None:
        with self._lock:
            self._ignore_heartbeat_until = time.time() + max(1.0, float(duration_s))
            self._events.appendleft(
                Event(ts=time.time(), kind="CHAOS", message="Chaos: heartbeat ignored (simulated stop)")
            )

    def set_chaos_api_failure(self, active: bool) -> None:
        with self._lock:
            self._chaos_api_failure = bool(active)
            if active:
                self._events.appendleft(Event(ts=time.time(), kind="CHAOS", message="Chaos: API failure mode enabled"))

    def clear_chaos_flags(self) -> None:
        with self._lock:
            self._ignore_heartbeat_until = 0.0
            self._chaos_api_failure = False

    def record_heartbeat(self) -> None:
        with self._lock:
            now = time.time()
            if now < self._ignore_heartbeat_until:
                return
            if self._last_heartbeat_ts is not None:
                self._heartbeat_inter_delay_s = max(0.0, now - self._last_heartbeat_ts)
            self._prev_heartbeat_ts = self._last_heartbeat_ts
            self._last_heartbeat_ts = now
            self._events.appendleft(Event(ts=now, kind="HEARTBEAT", message="Heartbeat received (bridge/Arduino)"))

    def _heartbeat_age_s(self, now: float) -> float:
        if self._last_heartbeat_ts is None:
            return max(0.0, now - self._monitor_start_ts)
        return max(0.0, now - self._last_heartbeat_ts)

    def _compute_anomaly_score(self, now: float) -> float:
        age = self._heartbeat_age_s(now)
        return age / max(0.001, self.heartbeat_threshold_s)

    def detect_failure(self, issue_type: str, reason: str) -> None:
        with self._lock:
            transitioning = self._status != "FAILURE"
            if transitioning:
                self._failure_count += 1
            self._status = "FAILURE"
            self._issue_type = issue_type
            self._anomaly_detected = True
            if transitioning:
                self._events.appendleft(Event(ts=time.time(), kind="DETECT", message=reason))

    def set_healthy(self, reason: str) -> None:
        with self._lock:
            prev = self._status
            self._status = "HEALTHY"
            self._issue_type = "NONE"
            self._anomaly_detected = False
            if prev != "HEALTHY":
                self._events.appendleft(Event(ts=time.time(), kind="STATUS", message=reason))

    def apply_autonomous_recovery(self, reason: str, simulate_heartbeat: bool = True) -> None:
        """Reset to HEALTHY without human input; optionally simulate telemetry resumption."""
        with self._lock:
            now = time.time()
            self._recovery_count += 1
            self._ignore_heartbeat_until = 0.0
            self._chaos_api_failure = False
            self._status = "HEALTHY"
            self._issue_type = "NONE"
            self._anomaly_detected = False
            if simulate_heartbeat:
                self._last_heartbeat_ts = now
            self._events.appendleft(Event(ts=now, kind="RECOVERY", message=reason))

    def add_event(self, kind: str, message: str) -> None:
        with self._lock:
            self._events.appendleft(Event(ts=time.time(), kind=kind, message=message))

    def snapshot(self) -> Snapshot:
        now = time.time()
        with self._lock:
            delay = self._heartbeat_age_s(now)
            score = self._compute_anomaly_score(now)
            if self._chaos_api_failure:
                score = max(score, 2.0)
            return Snapshot(
                system_status=self._status,
                issue_type=self._issue_type,
                last_heartbeat_ts=self._last_heartbeat_ts,
                heartbeat_delay_s=delay,
                heartbeat_inter_delay_s=self._heartbeat_inter_delay_s,
                anomaly_score=score,
                anomaly_detected=self._anomaly_detected or (score > 1.0) or self._chaos_api_failure,
                failure_count=self._failure_count,
                recovery_count=self._recovery_count,
                chaos_stop_heartbeat_active=now < self._ignore_heartbeat_until,
                chaos_api_failure_active=self._chaos_api_failure,
                now_ts=now,
            )

    def events(self, limit: int = 30) -> list[dict]:
        with self._lock:
            items = list(self._events)[: max(1, min(limit, len(self._events)))]
        return [asdict(e) for e in items]
