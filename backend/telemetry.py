from __future__ import annotations

import time
from collections import deque
from typing import Deque, Optional


class TelemetryEngine:
    """Tracks heartbeat timings and rolling delay samples."""

    def __init__(self, threshold_s: float = 5.0, rolling_size: int = 120) -> None:
        self.threshold_s = max(0.1, float(threshold_s))
        self.last_heartbeat: Optional[float] = None
        self.prev_heartbeat: Optional[float] = None
        self.last_external_heartbeat: Optional[float] = None
        self.last_source: str = "RASPBERRY_PI"
        self.delays: Deque[float] = deque(maxlen=max(10, rolling_size))
        self.ignore_heartbeat_until_ts = 0.0

    def record_heartbeat(self, ts: Optional[float] = None, source: str = "RASPBERRY_PI", external: bool = True) -> bool:
        now = ts if ts is not None else time.time()
        if now < self.ignore_heartbeat_until_ts:
            return False
        if self.last_heartbeat is not None:
            self.delays.append(max(0.0, now - self.last_heartbeat))
        self.prev_heartbeat = self.last_heartbeat
        self.last_heartbeat = now
        self.last_source = source
        if external:
            self.last_external_heartbeat = now
        return True

    def current_delay(self, now: Optional[float] = None) -> float:
        n = now if now is not None else time.time()
        if self.last_heartbeat is None:
            return self.threshold_s * 2.0
        return max(0.0, n - self.last_heartbeat)

    def anomaly_score(self, now: Optional[float] = None) -> float:
        return self.current_delay(now) / self.threshold_s

    def inject_heartbeat_loss(self, duration_s: float = 10.0) -> None:
        self.ignore_heartbeat_until_ts = time.time() + max(1.0, float(duration_s))

