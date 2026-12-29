
import os
import pandas as pd

from backend.services.forecast_service import predict_demand
from backend.services.network_service import get_network_analysis
from backend.services.model_loader import models


def generate_recommendations():

    # 1. Demand forecast
    forecast = predict_demand()

    # 2. Network analysis
    network = get_network_analysis()

    recommendations = []

    demand = float(forecast["predicted_demand"])

    # 3. Demand planning recommendations
    if demand > 100:
        priority = "High"
        message = (
            f"High demand of {demand:.2f} units is predicted. "
            "Increase inventory preparation and review stock availability."
        )
    elif demand > 50:
        priority = "Medium"
        message = (
            f"Moderate demand of {demand:.2f} units is predicted. "
            "Review inventory levels and prepare replenishment plans."
        )
    else:
        priority = "Low"
        message = (
            f"Predicted demand is {demand:.2f} units. "
            "Maintain appropriate inventory levels."
        )

    recommendations.append({
        "category": "Demand Planning",
        "priority": priority,
        "recommendation": message
    })

    # 4. Network dependency recommendations
    top_nodes = network.get("most_connected_nodes", [])

    if top_nodes:
        important_node = top_nodes[0]

        recommendations.append({
            "category": "Network Dependencies",
            "priority": "Medium",
            "recommendation": (
                f"Monitor {important_node['node']}, which has "
                f"{important_node['connections']} connections. "
                "Review its dependencies to identify potential "
                "supply-chain bottlenecks."
            )
        })

    # 5. Demand anomaly analysis
    anomaly_model = models["anomaly"]
    anomaly_features = models["config"]["anomaly_features"]

    base_dir = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "..")
    )

    history_path = os.path.join(
        base_dir,
        "models",
        "product_demand_history.csv"
    )

    history = pd.read_csv(
        history_path,
        index_col=0,
        parse_dates=True
    ).sort_index()

    anomaly_details = {}

    if len(history) >= 8:

        demand_series = history["Daily_Demand"]

        latest_demand = float(demand_series.iloc[-1])
        previous_demand = float(demand_series.iloc[-2])
        average_demand = float(demand_series.tail(7).mean())
        demand_std = float(demand_series.tail(7).std())

        anomaly_row = {
            "Daily_Demand": latest_demand,
            "Previous_Day_Demand": previous_demand,
            "Rolling_Average_7": average_demand,
            "Rolling_Std_7": demand_std,
            "Day_of_Week": int(history.index[-1].dayofweek),
            "Month": int(history.index[-1].month)
        }

        anomaly_input = pd.DataFrame(
            [anomaly_row]
        )[anomaly_features]

        anomaly_prediction = int(
            anomaly_model.predict(anomaly_input)[0]
        )

        anomaly_score = float(
            anomaly_model.decision_function(anomaly_input)[0]
        )

        is_anomaly = anomaly_prediction == -1

        anomaly_details = {
            "latest_daily_demand": round(latest_demand, 2),
            "previous_day_demand": round(previous_demand, 2),
            "seven_day_average": round(average_demand, 2),
            "seven_day_std": round(demand_std, 2),
            "anomaly_score": round(anomaly_score, 4),
            "anomaly_status": (
                "Anomaly Detected" if is_anomaly else "Normal"
            ),
            "analysis_date": str(history.index[-1].date())
        }

        if is_anomaly:
            recommendations.append({
                "category": "Demand Anomaly Alert",
                "priority": "High",
                "recommendation": (
                    f"Unusual demand of {latest_demand:.2f} units "
                    f"was detected compared with the seven-day "
                    f"average of {average_demand:.2f} units. "
                    "Investigate demand changes and review inventory."
                )
            })
        else:
            recommendations.append({
                "category": "Demand Anomaly Analysis",
                "priority": "Low",
                "recommendation": (
                    f"Demand of {latest_demand:.2f} units is within "
                    f"the model's expected pattern. The seven-day "
                    f"average is {average_demand:.2f} units. "
                    "Continue monitoring demand."
                )
            })

    else:
        anomaly_details = {
            "anomaly_status": "Insufficient Data",
            "message": "At least 8 historical records are required."
        }

        recommendations.append({
            "category": "Demand Anomaly Analysis",
            "priority": "Low",
            "recommendation": (
                "Insufficient historical demand records for "
                "reliable anomaly analysis."
            )
        })

    # 6. Return results
    return {
        "forecast": forecast,
        "network_summary": network,
        "anomaly_analysis": anomaly_details,
        "recommendations": recommendations
    }
