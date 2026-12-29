from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Any, Dict

from backend.services.anomaly_service import detect_demand_anomaly

router = APIRouter()


class AnomalyRequest(BaseModel):
    demand_data: Dict[str, Any]


@router.post("/detect-anomaly")
def anomaly_detection(request: AnomalyRequest):
    try:
        result = detect_demand_anomaly(request.demand_data)
        return {
            "success": True,
            "anomaly": result
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))