from __future__ import annotations

import argparse
import logging
import sys

import requests


def main() -> int:
    parser = argparse.ArgumentParser(description="Inject heartbeat-loss failure for PS1 demo")
    parser.add_argument("--base-url", default="http://localhost:8000", help="Backend base URL")
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s inject - %(message)s")
    url = f"{args.base_url.rstrip('/')}/api/inject-failure"
    try:
        response = requests.post(url, timeout=3.0)
        response.raise_for_status()
        logging.info("Failure injection accepted: %s", response.json())
        return 0
    except requests.RequestException as exc:
        logging.error("Failed to inject failure: %s", exc)
        return 1


if __name__ == "__main__":
    sys.exit(main())

