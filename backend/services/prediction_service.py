import pandas as pd
from backend.services.model_loader import models

def predict_delivery_risk(order_data):

    model = models["xgboost"]
    required_features = models["config"]["delivery_features"]

    input_df = pd.DataFrame([order_data])

    missing_features = [
        feature for feature in required_features
        if feature not in input_df.columns
    ]

    if missing_features:
        raise ValueError(
            f"Missing features: {missing_features}"
        )

    input_df = input_df[required_features]

    prediction = model.predict(input_df)[0]
    probabilities = model.predict_proba(input_df)[0]

    positive_class_index = list(model.classes_).index(1)
    risk_probability = float(
        probabilities[positive_class_index]
    )

    return {
        "late_delivery_prediction": int(prediction),
        "risk_probability": round(risk_probability, 4),
        "risk_percentage": round(risk_probability * 100, 2),
        "risk_status": (
            "High Risk" if prediction == 1 else "Low Risk"
        )
    }
