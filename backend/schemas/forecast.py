
from fastapi import APIRouter, HTTPException, Query
from backend.services.forecast_service import predict_demand

router = APIRouter()


@router.get("/forecast-demand")
def forecast_demand(
    days: int = Query(default=7, ge=1, le=30)
):
    try:
        result = predict_demand(forecast_days=days)

        return {
            "success": True,
            "forecast": result
        }

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )
