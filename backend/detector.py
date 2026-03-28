from __future__ import annotations

import logging
import threading
from typing import Optional

from state import SystemState

logger = logging.getLogger("self_healing.detector")


class FailureDetector:
    def __init__(self, state: SystemState, tick_s: float = 1.0, recovery_delay_s: float = 2.0) -> None:
        self._state = state
        self._tick_s = tick_s
        self._recovery_delay_s = recovery_delay_s
        self._thread: Optional[threading.Thread] = None
        self._stop_event = threading.Event()

    def start(self) -> None:
        if self._thread and self._thread.is_alive():
            return
        self._stop_event.clear()
        self._thread = threading.Thread(target=self._run, name="failure-detector", daemon=True)
        self._thread.start()
        logger.info("Failure detector started.")

    def stop(self, timeout_s: float = 2.0) -> None:
        self._stop_event.set()
        if self._thread:
            self._thread.join(timeout=timeout_s)
        logger.info("Failure detector stopped.")

    def _run(self) -> None:
        """Continuous background loop: device detection, telemetry, anomaly detection, orchestration."""
        logger.info("🚀 Detector loop STARTED - running continuous monitoring")
        iteration = 0
        while not self._stop_event.is_set():
            iteration += 1
            
            # 1. Run tick simulation (device scan + telemetry generation)
            self._state.tick_simulation()
            
            # 2. Evaluate for anomalies (ML-style detection)
            unhealthy, score = self._state.evaluate_anomaly()
            
            # 3. Trigger failure if anomaly detected
            if unhealthy:
                transitioned = self._state.mark_failure(
                    reason=f"anomaly_score={score:.2f} (delay/cpu/loss)"
                )
                if transitioned and self._state.start_recovery():
                    logger.warning(f"⚠️ Anomaly detected at iteration {iteration}, starting recovery...")
                    self._stop_event.wait(self._recovery_delay_s)
                    self._state.complete_recovery()
                    logger.info("✅ Recovery completed")
            
            # 4. Update snapshot (ensures Prometheus metrics updated)
            _ = self._state.snapshot()
            
            # Log progress EVERY 5 iterations for visibility
            if iteration % 5 == 0:
                snap = self._state.snapshot()
                logger.debug(f"📊 Iteration {iteration}: cpu={snap.cpu_usage:.1f}% mem={snap.memory_usage:.1f} device={snap.device_name}")
            
            # Wait for next tick (1 second cycle)
            self._stop_event.wait(self._tick_s)
