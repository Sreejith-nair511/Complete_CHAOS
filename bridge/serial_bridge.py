from __future__ import annotations

import argparse
import logging
import sys
import time
from typing import Optional

import requests
import serial
from serial.tools import list_ports

HEARTBEAT_WORD = "HEARTBEAT"


def configure_logging(verbose: bool) -> None:
    level = logging.DEBUG if verbose else logging.INFO
    logging.basicConfig(
        level=level,
        format="%(asctime)s %(levelname)s bridge - %(message)s",
    )


def auto_detect_port() -> Optional[str]:
    ports = list(list_ports.comports())
    if not ports:
        return None

    preferred = []
    fallback = []
    for p in ports:
        dev = (p.device or "").upper()
        desc = (p.description or "").lower()
        if "USB" in dev or "USB" in (p.hwid or "").upper() or "arduino" in desc:
            preferred.append(p.device)
        else:
            fallback.append(p.device)
    return preferred[0] if preferred else fallback[0]


def post_heartbeat(base_url: str, timeout: float = 2.0) -> None:
    try:
        requests.post(f"{base_url}/api/heartbeat", timeout=timeout)
    except requests.RequestException as exc:
        logging.warning("Heartbeat POST failed: %s", exc)


def fetch_status(base_url: str, timeout: float = 2.0) -> Optional[str]:
    try:
        res = requests.get(f"{base_url}/api/status", timeout=timeout)
        res.raise_for_status()
        payload = res.json()
        return payload.get("system_status") or payload.get("status")
    except requests.RequestException as exc:
        logging.warning("Status GET failed: %s", exc)
        return None
    except ValueError as exc:
        logging.warning("Invalid JSON from backend: %s", exc)
        return None


def send_arduino_command(ser: serial.Serial, status: str, last_sent: Optional[str]) -> Optional[str]:
    command = None
    if status == "FAILURE":
        command = "FAIL"
    elif status == "HEALTHY":
        command = "RECOVER"

    if command and command != last_sent:
        ser.write(f"{command}\n".encode("utf-8"))
        logging.info("Arduino <= %s", command)
        return command
    return last_sent


def run(port: str, baud: int, base_url: str, poll_interval: float, serial_timeout: float) -> None:
    session = requests.Session()
    with serial.Serial(port=port, baudrate=baud, timeout=serial_timeout) as ser:
        try:
            ser.reset_input_buffer()
        except (AttributeError, serial.SerialException):
            pass
        logging.info("Connected to Arduino on %s @ %s baud", port, baud)
        last_status_poll = 0.0
        last_sent_command: Optional[str] = None

        while True:
            try:
                line = ser.readline().decode("utf-8", errors="ignore").strip()
                if line:
                    logging.info("Arduino => %s", line)
                    if HEARTBEAT_WORD in line.upper():
                        post_heartbeat(session, base_url)

                now = time.time()
                if now - last_status_poll >= poll_interval:
                    status = fetch_status(session, base_url)
                    if status:
                        last_sent_command = send_arduino_command(ser, status, last_sent_command)
                    last_status_poll = now
            except serial.SerialException as exc:
                logging.error("Serial error: %s", exc)
                time.sleep(1.0)
            except requests.RequestException as exc:
                logging.warning("Network error: %s", exc)
                time.sleep(0.5)
            except KeyboardInterrupt:
                logging.info("Bridge stopped by user.")
                break


def main() -> int:
    parser = argparse.ArgumentParser(description="Serial bridge: Arduino heartbeat <-> FastAPI backend")
    parser.add_argument("--port", help="Serial port (e.g., COM4, /dev/ttyUSB0)")
    parser.add_argument("--baud", type=int, default=9600, help="Serial baud rate")
    parser.add_argument("--base-url", default="http://localhost:8080", help="Gateway base URL")
    parser.add_argument("--poll-interval", type=float, default=2.0, help="Status poll interval (seconds)")
    parser.add_argument("--serial-timeout", type=float, default=0.2, help="Serial read timeout (seconds)")
    parser.add_argument("--verbose", action="store_true", help="Enable debug logs")
    args = parser.parse_args()

    configure_logging(args.verbose)

    port = args.port or auto_detect_port()
    if not port:
        logging.error("No serial port detected. Use --port to specify manually.")
        return 1

    logging.info("Using backend: %s", args.base_url)
    try:
        run(
            port=port,
            baud=args.baud,
            base_url=args.base_url.rstrip("/"),
            poll_interval=max(0.5, args.poll_interval),
            serial_timeout=max(0.05, args.serial_timeout),
        )
    except serial.SerialException as exc:
        logging.error("Could not open serial port %s: %s", port, exc)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
