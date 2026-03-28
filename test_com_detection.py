"""Test COM port detection and logging"""
import time
import sys
sys.path.insert(0, 'backend')

from device_service.service import DeviceService

device = DeviceService()

print("🔌 Testing COM Port Detection")
print("=" * 50)

for i in range(10):
    has_com = device.has_arduino_like_port()
    detected = device.detect_device()
    
    print(f"\n[{i+1}] Scan result:")
    print(f"  Has COM port: {has_com}")
    print(f"  Detected device: {detected.name}")
    print(f"  Status: {detected.status}")
    
    if has_com:
        print(f"  ✅ ARDUINO DETECTED!")
    else:
        print(f"  ⏳ No physical device (using simulation)")
    
    time.sleep(1)
