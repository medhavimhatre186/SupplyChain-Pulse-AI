
import json
import warnings
import joblib
import pandas as pd

from sklearn.model_selection import GroupShuffleSplit
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    classification_report
)

warnings.filterwarnings("ignore", category=UserWarning)

DATA_PATH = "data/raw/DataCoSupplyChainDataset.csv"

FEATURES = [
    "Shipping Mode",
    "Order Item Quantity",
    "Order Item Product Price",
    "Order Item Discount",
    "Order Item Discount Rate",
    "Category Name",
    "Department Name",
    "Market",
    "Order Region",
    "Order Country",
    "Customer Country",
    "Customer State",
    "Customer City",
    "Days for shipment (scheduled)",
    "Order_Year",
    "Order_Month",
    "Order_Weekday"
]

TARGET = "Late_delivery_risk"

print("Loading dataset...")

df = pd.read_csv(DATA_PATH, encoding="latin1")

# Extract date-based features
order_dates = pd.to_datetime(
    df["order date (DateOrders)"],
    errors="coerce"
)

df["Order_Year"] = order_dates.dt.year
df["Order_Month"] = order_dates.dt.month
df["Order_Weekday"] = order_dates.dt.dayofweek

# Keep only required columns and remove invalid records
df = df[FEATURES + [TARGET, "Order Id"]].dropna(
    subset=[TARGET, "Order Id"]
)

X = df[FEATURES]
y = df[TARGET].astype(int)
groups = df["Order Id"]

# Recreate a grouped 80/20 split.
splitter = GroupShuffleSplit(
    n_splits=1,
    test_size=0.2,
    random_state=42
)

train_idx, test_idx = next(
    splitter.split(X, y, groups)
)

X_test = X.iloc[test_idx]
y_test = y.iloc[test_idx]

print("\nDataset prepared.")
print("Total rows:", len(df))
print("Test rows:", len(X_test))
print("Test unique orders:", groups.iloc[test_idx].nunique())

results = {}

model_files = {
    "XGBoost": "models/xgboost_delivery.pkl",
    "Random Forest": "models/random_forest_delivery.pkl"
}

for model_name, model_path in model_files.items():

    print(f"\nEvaluating {model_name}...")

    model = joblib.load(model_path)

    predictions = model.predict(X_test)
    probabilities = model.predict_proba(X_test)[:, 1]

    metrics = {
        "accuracy": float(accuracy_score(y_test, predictions)),
        "precision": float(
            precision_score(y_test, predictions, zero_division=0)
        ),
        "recall": float(
            recall_score(y_test, predictions, zero_division=0)
        ),
        "f1_score": float(
            f1_score(y_test, predictions, zero_division=0)
        ),
        "roc_auc": float(
            roc_auc_score(y_test, probabilities)
        ),
        "confusion_matrix": confusion_matrix(
            y_test, predictions
        ).tolist()
    }

    results[model_name] = metrics

    print("\nMetrics:")
    for metric, value in metrics.items():
        print(f"{metric}: {value}")

    print("\nClassification report:")
    print(
        classification_report(
            y_test,
            predictions,
            target_names=["On-time", "Late"],
            zero_division=0
        )
    )

with open("model_evaluation_report.json", "w") as file:
    json.dump(results, file, indent=4)

print("\nEvaluation completed.")
print("Report saved: model_evaluation_report.json")