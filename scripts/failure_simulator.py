from __future__ import annotations

import argparse
import logging
import sys

import requests


def main() -> int:
    parser = argparse.ArgumentParser(description="Trigger failure mode in Self-Healing backend")
    parser.add_argument("--base-url", default="http://localhost:8000", help="Backend base URL")
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s failure-sim - %(message)s")
    url = f"{args.base_url.rstrip('/')}/api/inject-failure"

    try:
        response = requests.post(url, timeout=3)
        response.raise_for_status()
        payload = response.json()
        logging.info(
            "Failure injected. status=%s failures=%s recoveries=%s",
            payload.get("status"),
            payload.get("failure_count"),
            payload.get("recovery_count"),
        )
        return 0
    except requests.RequestException as exc:
        logging.error("Could not inject failure: %s", exc)
        return 1


if __name__ == "__main__":
    sys.exit(main())
