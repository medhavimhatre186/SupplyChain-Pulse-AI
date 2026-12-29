
import os
import sqlite3
import math
import statistics

from backend.services.forecast_service import predict_demand


# Database configuration
BASE_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..")
)

DATABASE_DIR = os.path.join(BASE_DIR, "data")
DATABASE_PATH = os.path.join(DATABASE_DIR, "inventory.db")


# Database connection
def get_connection():
    os.makedirs(DATABASE_DIR, exist_ok=True)

    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row

    return connection


# Initialize database
def initialize_inventory_database():
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS inventory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id TEXT UNIQUE NOT NULL,
            product_name TEXT NOT NULL,
            current_stock REAL NOT NULL,
            reorder_level REAL NOT NULL,
            lead_time_days INTEGER NOT NULL,
            buffer_days INTEGER NOT NULL DEFAULT 2
        )
    """)

    connection.commit()
    connection.close()


# Add inventory item
def add_inventory_item(
    product_id,
    product_name,
    current_stock,
    reorder_level,
    lead_time_days,
    buffer_days=2
):
    connection = get_connection()

    try:
        connection.execute("""
            INSERT INTO inventory (
                product_id,
                product_name,
                current_stock,
                reorder_level,
                lead_time_days,
                buffer_days
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            product_id,
            product_name,
            current_stock,
            reorder_level,
            lead_time_days,
            buffer_days
        ))

        connection.commit()

        return {
            "success": True,
            "message": "Inventory item added successfully"
        }

    except sqlite3.IntegrityError:
        raise ValueError("Product ID already exists")

    finally:
        connection.close()


# Get all inventory items
def get_all_inventory():
    connection = get_connection()

    try:
        rows = connection.execute(
            "SELECT * FROM inventory ORDER BY id DESC"
        ).fetchall()

        return [dict(row) for row in rows]

    finally:
        connection.close()


# Update stock quantity
def update_inventory_stock(product_id, new_stock):
    connection = get_connection()

    try:
        cursor = connection.execute("""
            UPDATE inventory
            SET current_stock = ?
            WHERE product_id = ?
        """, (new_stock, product_id))

        connection.commit()

        if cursor.rowcount == 0:
            raise ValueError("Product ID not found")

        return {
            "success": True,
            "message": "Inventory stock updated successfully"
        }

    finally:
        connection.close()


# AI-based inventory analysis
def analyze_inventory():
    inventory_items = get_all_inventory()

    if not inventory_items:
        return {
            "success": True,
            "total_items": 0,
            "message": "No inventory items found.",
            "inventory_analysis": []
        }

    # Get seven-day machine learning demand forecast
    forecast_data = predict_demand(forecast_days=7)

    forecast_values = [
        float(item["predicted_demand"])
        for item in forecast_data["forecast"]
    ]

    if not forecast_values:
        raise ValueError("Demand forecast is empty.")

    average_daily_demand = statistics.mean(forecast_values)

    demand_std = (
        statistics.pstdev(forecast_values)
        if len(forecast_values) > 1
        else 0
    )

    results = []

    for item in inventory_items:

        current_stock = float(item["current_stock"])
        lead_time = int(item["lead_time_days"])
        buffer_days = int(item["buffer_days"])

        # Safety stock calculation
        safety_stock = (
            demand_std * math.sqrt(lead_time)
            + average_daily_demand * buffer_days
        )

        # Reorder point calculation
        reorder_point = (
            average_daily_demand * lead_time
            + safety_stock
        )

        # Estimated stock coverage
        if average_daily_demand > 0:
            days_remaining = round(
                current_stock / average_daily_demand, 2
            )
        else:
            days_remaining = None

        # Inventory status
        if average_daily_demand <= 0:
            status = "Insufficient Forecast"

        elif current_stock <= average_daily_demand * lead_time:
            status = "Critical - Stockout Risk"

        elif current_stock <= reorder_point:
            status = "Reorder Now"

        else:
            status = "Healthy"

        # Suggested reorder quantity
        suggested_reorder_quantity = max(
            0,
            math.ceil(reorder_point - current_stock)
        )

        results.append({
            "product_id": item["product_id"],
            "product_name": item["product_name"],
            "current_stock": current_stock,
            "average_daily_demand": round(
                average_daily_demand, 2
            ),
            "safety_stock": round(safety_stock, 2),
            "reorder_point": round(reorder_point, 2),
            "days_remaining": days_remaining,
            "status": status,
            "reorder_required": current_stock <= reorder_point,
            "suggested_reorder_quantity":
                suggested_reorder_quantity
        })

    return {
        "success": True,
        "forecast_type": forecast_data["forecast_type"],
        "historical_data_through":
            forecast_data["historical_data_through"],
        "total_items": len(results),
        "inventory_analysis": results
    }


# Initialize database
initialize_inventory_database()
