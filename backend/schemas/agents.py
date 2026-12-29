
from fastapi import APIRouter, HTTPException
from typing import Any, Dict, Optional
from pydantic import BaseModel

from backend.agents.orchestrator import run_supply_chain_agents

router = APIRouter()


class AgentAnalysisRequest(BaseModel):
    order_data: Optional[Dict[str, Any]] = None


@router.post("/run-ai-agents")
def run_ai_agents(request: AgentAnalysisRequest):

    try:
        result = run_supply_chain_agents(
            order_data=request.order_data
        )

        return {
            "success": True,
            "message": "Multi-agent analysis completed successfully",
            "report": result
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
