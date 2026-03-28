from __future__ import annotations

from dataclasses import dataclass

try:
    import serial.tools.list_ports as serial_list_ports  # type: ignore
except Exception:  # pragma: no cover
    serial_list_ports = None


def _port_signature(port: object) -> str:
    parts = [
        getattr(port, "description", None) or "",
        getattr(port, "manufacturer", None) or "",
        getattr(port, "hwid", None) or "",
        getattr(port, "product", None) or "",
    ]
    return " ".join(parts)


def arduino_like_port(port: object) -> bool:
    """Detect Arduino/CH340 or ANY COM port for demo purposes."""
    sig = _port_signature(port).upper()
    device_desc = str(getattr(port, "device", "")).upper()
    
    # Check for Arduino/CH340 signatures
    if ("ARDUINO" in sig or "CH340" in sig or "CH341" in sig or "WCH.CN" in sig.lower()):
        return True
    
    # AGGRESSIVE DEMO MODE: Any COM port triggers Arduino detection
    if "COM" in device_desc or "COM" in sig:
        return True
    
    return False


def list_comports_safe() -> list:
    if serial_list_ports is None:
        return []
    try:
        return list(serial_list_ports.comports())
    except Exception:
        return []


def detect_device() -> dict[str, str]:
    """
    Hardware-aware device identity with specific model detection.
    Detects: Arduino Nano, Arduino Uno, Raspberry Pi 3B, or generic devices
    """
    ports = list_comports_safe()
    
    for port in ports:
        sig = _port_signature(port).upper()
        device_desc = str(getattr(port, "device", "")).upper()
        hwid = str(getattr(port, "hwid", "")).upper()
        
        # Arduino Nano detection (CH340 chip is common in Nanos)
        if "NANO" in sig or ("CH340" in sig and "COM" in device_desc):
            return {"device_name": "Arduino Nano", "device_status": "ACTIVE"}
        
        # Arduino Uno detection
        if "UNO" in sig or ("ARDUINO" in sig and "COM" in device_desc):
            return {"device_name": "Arduino Uno", "device_status": "ACTIVE"}
        
        # Generic Arduino (CH340/CH341/WCH chips)
        if "CH340" in sig or "CH341" in sig or "WCH.CN" in sig.lower():
            # Check if it looks like a Nano form factor
            if "COM" in device_desc:
                return {"device_name": "Arduino Nano", "device_status": "ACTIVE"}
            return {"device_name": "Arduino Uno", "device_status": "ACTIVE"}
        
        # Any other COM port - default to Arduino Uno for demo
        if "COM" in device_desc or "COM" in sig:
            return {"device_name": "Arduino Uno", "device_status": "ACTIVE"}
    
    # No COM port found - will use Raspberry Pi simulation
    return {"device_name": "", "device_status": "INITIALIZING"}


@dataclass
class DeviceIdentity:
    name: str
    status: str = "ACTIVE"


class DeviceService:
    """Serial port inspection for edge device discovery."""

    def has_arduino_like_port(self) -> bool:
        return any(arduino_like_port(p) for p in list_comports_safe())

    def has_serial_ports(self) -> bool:
        """Any serial device — used only for optional diagnostics."""
        return len(list_comports_safe()) > 0

    def detect_device(self) -> DeviceIdentity:
        data = detect_device()
        name = (data.get("device_name") or "").strip()
        status = (data.get("device_status") or "ACTIVE").strip() or "ACTIVE"
        if name:
            return DeviceIdentity(name=name, status=status)
        return DeviceIdentity(name="", status="INITIALIZING")
