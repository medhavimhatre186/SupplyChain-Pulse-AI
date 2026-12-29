import os
import json
import joblib

BASE_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..")
)

MODEL_DIR = os.path.join(BASE_DIR, "models")

def load_models():

    model_files = {
        "random_forest": "random_forest_delivery.pkl",
        "xgboost": "xgboost_delivery.pkl",
        "forecast": "demand_forecasting.pkl",
        "anomaly": "anomaly_detection.pkl",
        "network": "supplychain_network.pkl",
    }

    models = {}

    for name, filename in model_files.items():
        path = os.path.join(MODEL_DIR, filename)

        if not os.path.exists(path):
            raise FileNotFoundError(f"Missing model file: {path}")

        models[name] = joblib.load(path)

    config_path = os.path.join(MODEL_DIR, "training_metadata.json")

    with open(config_path, "r") as file:
        models["config"] = json.load(file)

    return models


models = load_models()
