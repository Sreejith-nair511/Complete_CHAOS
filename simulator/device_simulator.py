from __future__ import annotations

import argparse
import logging
import random
import sys
import time

import requests


def main() -> int:
    parser = argparse.ArgumentParser(description="Simulated telemetry device for PS1 demo")
    parser.add_argument("--base-url", default="http://localhost:8000", help="Backend base URL")
    parser.add_argument("--interval", type=float, default=1.0, help="Base heartbeat interval in seconds")
    parser.add_argument(
        "--device-type",
        choices=["RASPBERRY_PI"],
        default="RASPBERRY_PI",
        help="Heartbeat source tag used by backend device abstraction",
    )
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s simulator - %(message)s")
    interval = max(0.2, args.interval)
    heartbeat_url = f"{args.base_url.rstrip('/')}/api/heartbeat"
    session = requests.Session()

    logging.info(
        "Device simulator started (%s). Base interval %.2fs to %s",
        args.device_type,
        interval,
        heartbeat_url,
    )
    try:
        while True:
            try:
                res = session.post(heartbeat_url, json={"device_type": args.device_type}, timeout=2.0)
                res.raise_for_status()
                payload = res.json()
                logging.info(
                    "Heartbeat sent: status=%s device=%s delay=%.2fs anomaly=%.2f",
                    payload.get("status"),
                    payload.get("device_type"),
                    float(payload.get("heartbeat_delay", 0.0)),
                    float(payload.get("anomaly_score", 0.0)),
                )
            except requests.RequestException as exc:
                logging.warning("Heartbeat send failed: %s", exc)
            # Realistic telemetry rhythm with occasional longer delays (spikes).
            next_sleep = random.uniform(interval * 0.85, interval * 1.20)
            if random.random() < 0.1:
                next_sleep += random.uniform(1.5, 3.0)
            time.sleep(max(0.2, next_sleep))
    except KeyboardInterrupt:
        logging.info("Device simulator stopped by user.")
        return 0


if __name__ == "__main__":
    sys.exit(main())

