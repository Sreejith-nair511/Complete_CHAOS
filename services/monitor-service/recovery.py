from __future__ import annotations

import logging

import docker

logger = logging.getLogger("monitor.recovery")


class RecoveryEngine:
    def __init__(self, target_service: str = "api-service") -> None:
        self.target_service = target_service
        try:
            self.client = docker.from_env()
        except Exception as exc:  # pragma: no cover - environment without Docker
            logger.warning("Docker client unavailable: %s", exc)
            self.client = None

    def restart_target(self, reason: str) -> bool:
        if self.client is None:
            logger.warning("Skipping docker restart (no client): %s", reason)
            return False
        try:
            container = self.client.containers.get(self.target_service)
            container.restart(timeout=5)
            logger.info("Restarted %s due to %s", self.target_service, reason)
            return True
        except docker.errors.NotFound:
            logger.error("Container not found: %s", self.target_service)
            return False

    def stop_then_start_target(self, reason: str, down_seconds: float = 2.0) -> bool:
        if self.client is None:
            return False
        try:
            container = self.client.containers.get(self.target_service)
            container.stop(timeout=3)
            logger.info("Stopped %s for chaos injection: %s", self.target_service, reason)
            if down_seconds > 0:
                import time

                time.sleep(down_seconds)
            container.start()
            logger.info("Started %s after chaos injection", self.target_service)
            return True
        except docker.errors.NotFound:
            logger.error("Container not found: %s", self.target_service)
            return False
        except docker.errors.DockerException as exc:
            logger.error("Docker stop/start failed: %s", exc)
            return False

    def stop_target(self, reason: str) -> bool:
        if self.client is None:
            return False
        try:
            container = self.client.containers.get(self.target_service)
            container.stop(timeout=3)
            logger.info("Stopped %s due to %s", self.target_service, reason)
            return True
        except docker.errors.NotFound:
            logger.error("Container not found: %s", self.target_service)
            return False
        except docker.errors.DockerException as exc:
            logger.error("Docker stop failed: %s", exc)
            return False
