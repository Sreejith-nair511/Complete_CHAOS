# Quick test to verify service logs
import requests
import json

print("Testing Service Logs API...")
print("=" * 60)

try:
    response = requests.get("http://localhost:8000/api/status")
    data = response.json()
    
    print(f"\n✅ Device: {data['device_name']}")
    print(f"✅ Status: {data['status']}")
    
    service_logs = data.get('service_logs', {})
    
    if service_logs:
        print(f"\n📋 SERVICE LOGS AVAILABLE:")
        print("-" * 60)
        
        for service, logs in service_logs.items():
            print(f"\n{service.upper()} ({len(logs)} entries):")
            for log in logs[:3]:  # Show first 3 logs
                print(f"  • {log}")
    else:
        print("\n❌ NO SERVICE LOGS FOUND!")
        
except Exception as e:
    print(f"\n❌ ERROR: {e}")
