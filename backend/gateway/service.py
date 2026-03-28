from __future__ import annotations

from typing import Any


class GatewayService:
    """Composes public status payload from internal services."""

    def build_status(self, state_payload: dict[str, Any], orchestrator_payload: dict[str, Any]) -> dict[str, Any]:
        merged = dict(state_payload)
        merged.update(orchestrator_payload)
        return merged

