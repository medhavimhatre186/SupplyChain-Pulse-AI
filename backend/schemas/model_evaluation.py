
import json
import os

from fastapi import APIRouter, HTTPException

router = APIRouter()

BASE_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..")
)

REPORT_PATH = os.path.join(
    BASE_DIR,
    "model_evaluation_report.json"
)


@router.get("/model-evaluation")
def get_model_evaluation():

    if not os.path.exists(REPORT_PATH):
        raise HTTPException(
            status_code=404,
            detail="Model evaluation report not found."
        )

    try:
        with open(REPORT_PATH, "r", encoding="utf-8") as file:
            report = json.load(file)

        return {
            "success": True,
            "data": report
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
