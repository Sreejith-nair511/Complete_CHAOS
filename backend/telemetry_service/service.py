from __future__ import annotations

import logging
import math
import random
import time
from collections import deque
from dataclasses import dataclass
from typing import Deque, Optional, Tuple

logger = logging.getLogger("self_healing.telemetry")


@dataclass
class TelemetrySnapshot:
    last_heartbeat_ts: Optional[float]
    heartbeat_delay_s: float
    telemetry_rate_hz: float
    adaptive_threshold_s: float
    cpu_usage: float
    memory_usage: float
    system_load: float
    packet_loss: float
    response_time_ms: float


class TelemetryService:
    """Single-writer telemetry: driven by live_tick() each second from SystemState."""

    def __init__(self, base_threshold_s: float = 5.0, rolling_window: int = 120) -> None:
        self.base_threshold_s = max(0.5, float(base_threshold_s))
        self.last_heartbeat_ts: Optional[float] = None
        self.delay_history: Deque[float] = deque(maxlen=max(20, rolling_window))
        self.ignore_heartbeat_until_ts: float = 0.0
        self.next_internal_heartbeat_at: float = 0.0
        self._cpu = 8.0
        self._memory = 32.0
        self._load = 0.1
        self._loss = 0.2
        self._hist_len = 30
        self._chart_delay: Deque[float] = deque(maxlen=self._hist_len)
        self._chart_cpu: Deque[float] = deque(maxlen=self._hist_len)
        self._chart_memory: Deque[float] = deque(maxlen=self._hist_len)
        self._chart_loss: Deque[float] = deque(maxlen=self._hist_len)
        self._chart_response_ms: Deque[float] = deque(maxlen=self._hist_len)
        # Oscillating pattern state for realistic telemetry
        self._oscillation_time = 0.0
        self._anomaly_injection_active = False
        self._anomaly_start_time = 0.0
        self._anomaly_duration = 0.0

    def compute_delay_s(self, now: float) -> float:
        if self.last_heartbeat_ts is None:
            return 0.0
        return max(0.0, now - self.last_heartbeat_ts)

    def peek_for_detection(
        self,
        now: float,
        edge_active: bool,
        system_failed: bool,
        recovery_active: bool,
    ) -> Tuple[float, float]:
        """CPU / packet loss match the last live_tick (shared state)."""
        _ = (now, edge_active, system_failed, recovery_active)
        return float(self._cpu), float(self._loss)

    def record_heartbeat(self, ts: Optional[float] = None) -> bool:
        now = ts if ts is not None else time.time()
        if now < self.ignore_heartbeat_until_ts:
            return False
        if self.last_heartbeat_ts is not None:
            self.delay_history.append(max(0.0, now - self.last_heartbeat_ts))
        self.last_heartbeat_ts = now
        return True

    def inject_heartbeat_loss(self, duration_s: float) -> None:
        self.ignore_heartbeat_until_ts = time.time() + max(1.0, float(duration_s))

    def maybe_emit_internal_heartbeat(self, device_name: str) -> bool:
        """Legacy no-op: simulation uses live_tick instead."""
        _ = device_name
        return False

    def adaptive_threshold(self) -> float:
        if len(self.delay_history) < 5:
            return self.base_threshold_s
        mean_delay = sum(self.delay_history) / len(self.delay_history)
        return max(self.base_threshold_s, mean_delay * 3.0)

    def live_tick(self, now: float, edge_active: bool) -> None:
        """
        CRITICAL PATCH: NEVER allow zero values. ALWAYS generate mock data.
        Updates every second with realistic random values.
        """
        if now < self.ignore_heartbeat_until_ts:
            return

        # Update oscillation timer
        self._oscillation_time += 1.0
        
        # Generate heartbeat delay
        base_delay = 0.3 + 0.4 * math.sin(self._oscillation_time / 15.0)
        d = base_delay + random.uniform(-0.15, 0.15)
        d = max(0.05, min(1.8, d))
        
        # Handle anomaly injection
        if self._anomaly_injection_active and (now - self._anomaly_start_time) > self._anomaly_duration:
            self._anomaly_injection_active = False
            logger.info("Anomaly injection ended")
        
        if self._anomaly_injection_active:
            anomaly_progress = (now - self._anomaly_start_time) / self._anomaly_duration
            spike_multiplier = 2.0 + 1.5 * math.sin(anomaly_progress * math.pi)
            d *= spike_multiplier
            d = min(4.0, d)

        # CRITICAL: ALWAYS generate non-zero telemetry
        if not edge_active:
            # IDLE system - still generates realistic baseline values (NEVER ZERO)
            self._cpu = random.uniform(5.0, 15.0)
            self._memory = random.uniform(20.0, 40.0)
            self._loss = random.uniform(0.0, 1.0)
            self._load = random.uniform(0.04, 0.2)
        else:
            # ACTIVE system (Arduino/Raspberry Pi) - GENERATE MOCK DATA EVERY TICK
            # CPU: 30-75% range
            cpu_base = 35.0 + 20.0 * math.sin(self._oscillation_time / 10.0)
            self._cpu = max(30.0, min(75.0, cpu_base + random.uniform(-5.0, 5.0)))
            
            # Memory: 40-85% range
            mem_base = 45.0 + 15.0 * math.sin(self._oscillation_time / 15.0)
            self._memory = max(40.0, min(85.0, mem_base + random.uniform(-3.0, 3.0)))
            
            # Packet loss: 0-2% normally, higher on spikes
            loss_base = 2.0 + 3.0 * abs(math.sin(self._oscillation_time / 8.0))
            self._loss = max(0.0, min(2.0, loss_base + random.uniform(0.0, 1.0)))
            
            # System load
            load_base = 0.3 + 0.25 * math.sin(self._oscillation_time / 12.0)
            self._load = max(0.05, min(0.95, load_base + random.uniform(-0.05, 0.05)))
            
            # Log telemetry tick for debugging
            logger.debug(f"📡 TELEMETRY: cpu={self._cpu:.1f}% mem={self._memory:.1f}% loss={self._loss:.2f}")

        # Update heartbeat
        self.last_heartbeat_ts = now - d
        self.delay_history.append(d)

        # Response time
        resp = d * 1000.0 + 2.0 if edge_active else 12.0 + d * 80.0
        
        # Update chart history (last 30 samples)
        self._chart_delay.append(float(d))
        self._chart_cpu.append(float(self._cpu))
        self._chart_memory.append(float(self._memory))
        self._chart_loss.append(float(self._loss))
        self._chart_response_ms.append(float(resp))

    def force_nonzero_generation(self) -> None:
        """FORCE non-zero telemetry values for demo purposes."""
        # Force realistic non-zero values
        self._cpu = random.uniform(35.0, 65.0)
        self._memory = random.uniform(45.0, 75.0)
        self._loss = random.uniform(0.5, 2.5)
        self._load = random.uniform(0.3, 0.6)
        
        # Update chart history with forced values
        d = random.uniform(0.3, 0.9)
        self.last_heartbeat_ts = time.time() - d
        self.delay_history.append(d)
        
        resp = d * 1000.0 + 2.0
        self._chart_delay.append(float(d))
        self._chart_cpu.append(float(self._cpu))
        self._chart_memory.append(float(self._memory))
        self._chart_loss.append(float(self._loss))
        self._chart_response_ms.append(float(resp))
        
        logger.info(f"Forced telemetry: cpu={self._cpu:.1f}% mem={self._memory:.1f}% loss={self._loss:.2f}")

    def inject_anomaly(self, duration_s: float = 10.0) -> None:
        """Inject anomaly that causes telemetry spikes for specified duration."""
        self._anomaly_injection_active = True
        self._anomaly_start_time = time.time()
        self._anomaly_duration = max(1.0, float(duration_s))
        logger.info(f"Anomaly injection started: duration={duration_s:.1f}s")

    def chart_series(self) -> dict[str, list[float]]:
        return {
            "heartbeat_delay": list(self._chart_delay),
            "cpu": list(self._chart_cpu),
            "memory": list(self._chart_memory),
            "packet_loss": list(self._chart_loss),
            "response_ms": list(self._chart_response_ms),
        }

    def snapshot(
        self,
        now: Optional[float] = None,
        *,
        edge_active: bool = False,
        system_failed: bool = False,
        recovery_active: bool = False,
        anomaly_score: float = 0.0,
    ) -> TelemetrySnapshot:
        """Read current telemetry (values last written by live_tick, optionally stress nudge)."""
        t = now if now is not None else time.time()
        delay = self.compute_delay_s(t)

        cpu = self._cpu
        mem = self._memory
        loss = self._loss
        load = self._load

        if system_failed:
            cpu = min(99.0, cpu + 12.0 + anomaly_score * 4.0)
            loss = min(6.0, loss + 2.5)
            load = min(0.99, load + 0.18)
        if recovery_active:
            cpu = min(99.0, cpu + 6.0)
            mem = min(92.0, mem + 5.0)

        if edge_active:
            response_ms = delay * 1000.0 + 2.0
        else:
            response_ms = 12.0 + delay * 80.0

        rate = 0.0
        if self.delay_history:
            avg = sum(self.delay_history) / len(self.delay_history)
            if avg > 0:
                rate = 1.0 / avg

        return TelemetrySnapshot(
            last_heartbeat_ts=self.last_heartbeat_ts,
            heartbeat_delay_s=delay,
            telemetry_rate_hz=rate,
            adaptive_threshold_s=self.adaptive_threshold(),
            cpu_usage=round(cpu, 2),
            memory_usage=round(mem, 2),
            system_load=round(load, 3),
            packet_loss=round(loss, 2),
            response_time_ms=round(response_ms, 2),
        )
