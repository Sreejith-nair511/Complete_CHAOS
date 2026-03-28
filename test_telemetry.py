"""Test telemetry generation with Arduino connected."""
import time
import sys
sys.path.insert(0, './backend')

from backend.state import SystemState

print("=" * 60)
print("PS1 TELEMETRY GENERATION TEST")
print("=" * 60)

# Initialize system state
state = SystemState(heartbeat_threshold_s=5.0, max_events=50)

print("\nSimulating 10 ticks (10 seconds) with Arduino connected...")
print("-" * 60)

# Simulate Arduino being connected
state._system_active = True
state._device_name = "Arduino Uno"
state._device_public_status = "ACTIVE"

for i in range(10):
    state.tick_simulation()
    snap = state.snapshot()
    
    print(f"\nTick {i+1}:")
    print(f"  Device: {snap.device_name} ({snap.device_status})")
    print(f"  CPU: {snap.cpu_usage:.1f}%")
    print(f"  Memory: {snap.memory_usage:.1f}%")
    print(f"  Packet Loss: {snap.packet_loss:.2f}%")
    print(f"  Heartbeat Delay: {snap.heartbeat_delay:.3f}s")
    print(f"  System Active: {state._system_active}")
    
    time.sleep(0.1)  # Small delay to simulate real time

print("\n" + "=" * 60)
print("TEST COMPLETE")
print("=" * 60)
print(f"\nTotal events logged: {len(state.snapshot().events)}")
print(f"System status: {state.snapshot().status}")
print("\nLast 5 events:")
for event in state.snapshot().events[:5]:
    print(f"  [{event.type}] {event.message}")
