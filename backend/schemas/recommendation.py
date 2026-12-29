from fastapi import APIRouter, HTTPException

from backend.services.recommendation_service import generate_recommendations

router = APIRouter()


@router.get("/recommendations")
def get_recommendations():
    try:
        result = generate_recommendations()

        return {
            "success": True,
            "data": result
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))