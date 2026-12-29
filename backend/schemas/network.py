from fastapi import APIRouter, HTTPException

from backend.services.network_service import get_network_analysis

router = APIRouter()


@router.get("/network-analysis")
def network_analysis():
    try:
        result = get_network_analysis()

        return {
            "success": True,
            "network": result
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))