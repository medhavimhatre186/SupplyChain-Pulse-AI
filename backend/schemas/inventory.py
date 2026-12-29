
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.services.inventory_service import (
    add_inventory_item,
    get_all_inventory,
    update_inventory_stock,
    analyze_inventory
)


router = APIRouter()


# ==========================================
# REQUEST MODELS
# ==========================================

class InventoryItem(BaseModel):

    product_id: str

    product_name: str

    current_stock: float = Field(ge=0)

    reorder_level: float = Field(ge=0)

    lead_time_days: int = Field(ge=0)

    buffer_days: int = Field(default=2, ge=0)


class StockUpdate(BaseModel):

    new_stock: float = Field(ge=0)


# ==========================================
# ADD INVENTORY ITEM
# ==========================================

@router.post("/inventory")
def create_inventory(item: InventoryItem):

    try:

        result = add_inventory_item(
            product_id=item.product_id,
            product_name=item.product_name,
            current_stock=item.current_stock,
            reorder_level=item.reorder_level,
            lead_time_days=item.lead_time_days,
            buffer_days=item.buffer_days
        )

        return result

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# ==========================================
# GET ALL INVENTORY
# ==========================================

@router.get("/inventory")
def read_inventory():

    items = get_all_inventory()

    return {

        "success": True,

        "total_items": len(items),

        "inventory": items

    }


# ==========================================
# UPDATE INVENTORY STOCK
# ==========================================

@router.put("/inventory/{product_id}")
def update_stock(
    product_id: str,
    stock: StockUpdate
):

    try:

        return update_inventory_stock(
            product_id=product_id,
            new_stock=stock.new_stock
        )

    except ValueError as e:

        raise HTTPException(
            status_code=404,
            detail=str(e)
        )


# ==========================================
# INVENTORY INTELLIGENCE ANALYSIS
# ==========================================

@router.get("/inventory/analysis")
def inventory_analysis():

    try:

        return analyze_inventory()

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
