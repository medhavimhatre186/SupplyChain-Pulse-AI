from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Any, Dict
from backend.services.prediction_service import predict_delivery_risk

router = APIRouter()

class DeliveryPredictionRequest(BaseModel):
    order_data: Dict[str, Any]

@router.post("/predict-delivery-risk")
def delivery_risk_prediction(request: DeliveryPredictionRequest):

    try:
        result = predict_delivery_risk(request.order_data)

        return {
            "success": True,
            "prediction": result
        }

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )
