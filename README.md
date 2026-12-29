# SupplyChain Pulse AI

An AI-powered supply chain intelligence platform combining Machine Learning, predictive analytics, anomaly detection, network analysis, and AI-assisted recommendations.

## Features

- Delivery Risk Prediction using XGBoost and Random Forest.
- Demand Forecasting using Random Forest.
- Demand Anomaly Detection using Isolation Forest.
- Product-Region Network Analysis using NetworkX.
- Inventory Management and reorder recommendations.
- AI-assisted recommendations.
- LangGraph-based AI workflow.
- Model Performance Evaluation dashboard.

## Technology Stack

**AI/ML:** Python, Pandas, NumPy, Scikit-learn, XGBoost, LangGraph, NetworkX

**Backend:** FastAPI, Uvicorn, Joblib

**Frontend:** React, Vite, JavaScript, CSS

## Model Performance

| Metric | XGBoost | Random Forest |
|---|---:|---:|
| Accuracy | 69.85% | 68.90% |
| Precision | 83.73% | 79.45% |
| Recall | 55.88% | 58.37% |
| F1 Score | 67.03% | 67.30% |
| ROC-AUC | 74.77% | 75.71% |

*Note: Preliminary grouped-split evaluation. Overlap with original training data has not been verified.*

## Installation

### Backend

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload
```

API documentation: http://127.0.0.1:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Dataset

The DataCo Smart Supply Chain dataset is not included in this repository. Place it at `data/raw/DataCoSupplyChainDataset.csv` before running the application.

## Author

**Medhavi Rajesh Mhatre**

Computer Engineering | AI & Machine Learning Enthusiast