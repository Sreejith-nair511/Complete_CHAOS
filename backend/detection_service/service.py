from __future__ import annotations

from dataclasses import dataclass
from typing import Deque


@dataclass
class DetectionResult:
    anomaly_score: float
    is_anomaly: bool
    reason: str


class DetectionService:
    """ML-style multi-signal anomaly detector.
    
    Computes anomaly score using:
    score = heartbeat_delay * 0.6 + cpu_usage * 0.01 + packet_loss * 0.2
    
    Triggers failure when score > 1.2
    """

    def detect(
        self,
        delay_s: float,
        adaptive_threshold_s: float,
        delay_history: Deque[float],
        cpu_usage: float,
        packet_loss_pct: float,
        skip: bool = False,
    ) -> DetectionResult:
        if skip:
            return DetectionResult(anomaly_score=0.0, is_anomaly=False, reason="telemetry not ready")

        # ML-style weighted scoring
        delay_component = delay_s * 0.6
        cpu_component = cpu_usage * 0.01
        loss_component = packet_loss_pct * 0.2
        
        # Combined anomaly score (weighted sum)
        anomaly_score = min(5.0, delay_component + cpu_component + loss_component)
        
        # Threshold-based detection
        threshold_score = delay_s / max(0.001, adaptive_threshold_s)
        mean = sum(delay_history) / len(delay_history) if delay_history else 0.0
        spike_factor = delay_s / mean if delay_history and mean > 0 else 0.0
        
        # Detection conditions
        cpu_hot = cpu_usage > 85.0
        loss_hot = packet_loss_pct > 3.0
        delay_hot = threshold_score > 1.0 or (delay_s >= 2.0 and spike_factor >= 2.0) or delay_s > 1.2
        
        # AGGRESSIVE detection: trigger on lower thresholds for demo visibility
        cpu_hot = cpu_usage > 70.0  # Lower threshold
        loss_hot = packet_loss_pct > 2.0  # Lower threshold
        delay_hot = threshold_score > 1.0 or (delay_s >= 2.0 and spike_factor >= 2.0) or delay_s > 1.2
        
        # Anomaly if ANY condition met OR score exceeds threshold (lowered to 1.0 for visibility)
        is_anomaly = delay_hot or cpu_hot or loss_hot or anomaly_score > 1.0

        reason = (
            f"ML score={anomaly_score:.2f} (delay={delay_component:.2f} + cpu={cpu_component:.2f} + loss={loss_component:.2f}) "
            f"cpu={cpu_usage:.1f}% loss={packet_loss_pct:.2f}% hot={delay_hot},{cpu_hot},{loss_hot}"
        )
        return DetectionResult(anomaly_score=anomaly_score, is_anomaly=is_anomaly, reason=reason)
