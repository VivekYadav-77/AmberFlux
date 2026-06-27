from fastapi import FastAPI
from pydantic import BaseModel
import uvicorn


class AnalyzeRequest(BaseModel):
    quote_id: str


app = FastAPI(title="Mock Document Analysis Service")


@app.post("/analyze")
def analyze(payload: AnalyzeRequest):
    return {
        "risk": "Medium",
        "missing_items": ["Structural drawings", "Load requirements"],
        "confidence": 91,
    }


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
