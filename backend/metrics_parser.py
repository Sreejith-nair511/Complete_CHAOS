"""Parse Prometheus text exposition for JSON API (mirrors /metrics)."""

from __future__ import annotations

# PS1 gauge names exported alongside default Python/process metrics
PS1_KEYS = frozenset(
    {
        "heartbeat_delay",
        "anomaly_score",
        "failure_count",
        "recovery_count",
        "cpu_usage",
        "memory_usage",
        "packet_loss",
    }
)


def parse_prometheus_exposition(text: str) -> dict[str, float]:
    """Extract float values for known PS1 metric names (unlabeled gauges)."""
    out: dict[str, float] = {}
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        try:
            left, val_str = line.rsplit(" ", 1)
            name = left.split("{", 1)[0].strip()
            if name in PS1_KEYS:
                out[name] = float(val_str)
        except (ValueError, IndexError):
            continue
    return out
