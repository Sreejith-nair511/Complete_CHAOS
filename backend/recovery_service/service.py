from __future__ import annotations


class RecoveryService:
    def __init__(self, recovery_delay_s: float = 2.0) -> None:
        self.recovery_delay_s = max(0.5, float(recovery_delay_s))

    def recover(self) -> None:
        """Apply recovery side effects only.
        The enforced wait duration is handled outside the state lock (detector / API route)
        so requests and telemetry are not blocked for the whole recovery window.
        """

