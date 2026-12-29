
import pandas as pd
from backend.services.model_loader import models


def predict_demand(forecast_days=7):

    model = models["forecast"]
    config = models["config"]

    history_path = "models/product_demand_history.csv"

    history = pd.read_csv(
        history_path,
        index_col=0,
        parse_dates=True
    )

    history = history.sort_index()

    if len(history) < 28:
        raise ValueError(
            "At least 28 days of demand history are required."
        )

    if forecast_days < 1 or forecast_days > 30:
        raise ValueError(
            "Forecast days must be between 1 and 30."
        )

    demand_history = history["Daily_Demand"].astype(float).tolist()

    last_date = history.index.max()

    forecast_results = []

    features = config["forecast_features"]

    for day in range(1, forecast_days + 1):

        forecast_date = last_date + pd.Timedelta(days=day)

        row = {
            "Day_of_Week": forecast_date.dayofweek,
            "Month": forecast_date.month,
            "Day_of_Month": forecast_date.day,
            "Lag_1": demand_history[-1],
            "Lag_7": demand_history[-7],
            "Lag_14": demand_history[-14],
            "Lag_28": demand_history[-28],
            "Rolling_Mean_7": sum(demand_history[-7:]) / 7,
            "Rolling_Mean_14": sum(demand_history[-14:]) / 14
        }

        input_df = pd.DataFrame([row])[features]

        prediction = float(model.predict(input_df)[0])
        prediction = max(0, prediction)

        prediction = round(prediction, 2)

        forecast_results.append({
            "forecast_date": forecast_date.strftime("%Y-%m-%d"),
            "predicted_demand": prediction
        })

        demand_history.append(prediction)

    return {
        "product_id": config["selected_product"],
        "forecast_type": "Historical-data-based recursive forecast",
        "historical_data_through": last_date.strftime("%Y-%m-%d"),
        "forecast_days": forecast_days,
        "predicted_demand": forecast_results[0]["predicted_demand"],
        "forecast": forecast_results
    }
