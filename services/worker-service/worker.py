from __future__ import annotations

import random
import time

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Worker Service", version="1.0.0")


class WorkRequest(BaseModel):
    payload: str = "default-task"


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "worker-service", "ts": time.time()}


@app.post("/process")
def process(req: WorkRequest) -> dict:
    # Simulate lightweight processing jitter.
    processing_ms = random.randint(60, 240)
    time.sleep(processing_ms / 1000.0)
    return {
        "status": "processed",
        "payload": req.payload,
        "processing_ms": processing_ms,
        "ts": time.time(),
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("worker:app", host="0.0.0.0", port=8002, reload=False)
