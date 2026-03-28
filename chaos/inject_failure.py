from __future__ import annotations

import argparse
import logging
import subprocess
import sys

import requests


def run_subprocess(command: list[str]) -> bool:
    try:
        subprocess.run(command, check=True)
        return True
    except subprocess.CalledProcessError as exc:
        logging.error("Command failed: %s", exc)
        return False


def main() -> int:
    parser = argparse.ArgumentParser(description="Chaos injector for PS1 self-healing system")
    parser.add_argument(
        "--mode",
        choices=["stop_heartbeat", "api_failure", "stop_container"],
        default="stop_heartbeat",
    )
    parser.add_argument("--gateway-url", default="http://localhost:8080")
    parser.add_argument("--container", default="api-service")
    parser.add_argument("--duration-s", type=float, default=45.0)
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s chaos - %(message)s")

    base = args.gateway_url.rstrip("/")

    if args.mode == "stop_container":
        logging.info("Stopping container: %s", args.container)
        ok = run_subprocess(["docker", "stop", args.container])
        return 0 if ok else 1

    path = f"{base}/api/inject-failure"
    body = {"mode": args.mode}
    if args.mode == "stop_heartbeat":
        body["duration_s"] = max(1.0, args.duration_s)

    try:
        response = requests.post(path, json=body, timeout=5.0)
        response.raise_for_status()
        logging.info("Injected failure: %s", response.json())
        return 0
    except requests.RequestException as exc:
        logging.error("Inject failed: %s", exc)
        return 1


if __name__ == "__main__":
    sys.exit(main())
