from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
import db, config

app = FastAPI(title="IoT app")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_methods=["*"],
    allow_headers=["*"]
    )

class ReadingIn(BaseModel):
    sensor_id: str
    reading_time: int
    temperature: float
    humidity: float


@app.get("/health")
def health_check():
    if db.ping():
        return {"status": "ok"}
    raise HTTPException(status_code=503, detail="Cassandra unreachable")

@app.post("/readings", status_code = 201)
def create_reading(reading: ReadingIn):
    dt = datetime.fromtimestamp(reading.reading_time / 1000)
    db.insert_reading(reading.sensor_id, dt, reading.temperature, reading.humidity)
    return {"status": "created"}

@app.get("/sensors")
def get_sensors():
    return db.get_all_sensors_state()

@app.get("/readings/{sensor_id}")
def get_readings(sensor_id: str, limit: int = 10):
    if limit > 100:
        limit = 100
    return db.get_reading_for_sensor(sensor_id=sensor_id, limit=limit)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=config.APP_PORT)