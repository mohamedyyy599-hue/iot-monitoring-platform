import os
import random
import time
import requests

# Configuration (falls back to localhost and 5 seconds if env vars aren't set)
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")
INTERVAL_SEC = int(os.getenv("INTERVAL_SEC", 5))

while True:
    sensor_id = random.choice(["sensor-1", "sensor-2", "sensor-3"])
    temperature = random.uniform(18.0, 30.0)
    humidity = random.uniform(30.0, 60.0)
    reading_time = int(time.time() * 1000)

    payload = {
        "sensor_id": sensor_id,
        "temperature": temperature,
        "humidity": humidity,
        "reading_time": reading_time
    }

    try:
        requests.post(f"{BACKEND_URL}/readings", json=payload)
        print(f"Data sent successfully for {sensor_id}: {payload}")
    except Exception as e:
        print(f"Failed to send data: {e}")

    time.sleep(INTERVAL_SEC)
