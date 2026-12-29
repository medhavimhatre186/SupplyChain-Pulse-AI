import pandas as pd
from backend.services.model_loader import models


def detect_demand_anomaly(data):
    model = models["anomaly"]
    features = models["config"]["anomaly_features"]

    input_df = pd.DataFrame([data])

    missing = [feature for feature in features if feature not in input_df.columns]

    if missing:
        raise ValueError(f"Missing features: {missing}")

    input_df = input_df[features]

    prediction = int(model.predict(input_df)[0])
    score = float(model.decision_function(input_df)[0])

    return {
        "is_anomaly": prediction == -1,
        "anomaly_status": "Anomaly Detected" if prediction == -1 else "Normal",
        "anomaly_score": round(score, 4)
    }