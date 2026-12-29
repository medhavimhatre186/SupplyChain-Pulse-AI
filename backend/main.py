from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.schemas.recommendation import router as recommendation_router
from backend.schemas.delivery import router as delivery_router
from backend.schemas.forecast import router as forecast_router
from backend.schemas.agents import router as agents_router
from backend.schemas.inventory import router as inventory_router
from backend.schemas.model_evaluation import router as model_evaluation_router
from backend.schemas.anomaly import router as anomaly_router
from backend.schemas.network import router as network_router
app = FastAPI(
    title="SupplyChain Pulse AI",
    description="AI-Powered Supply Chain Intelligence Platform",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(delivery_router, prefix="/api", tags=["Delivery Risk Prediction"])
app.include_router(forecast_router, prefix="/api", tags=["Demand Forecasting"])
app.include_router(anomaly_router, prefix="/api", tags=["Anomaly Detection"])
app.include_router(agents_router, prefix="/api", tags=["Multi-Agent AI System"])
app.include_router(inventory_router, prefix="/api", tags=["Inventory Management"])
app.include_router(network_router, prefix="/api", tags=["Network Analysis"])
app.include_router(model_evaluation_router, prefix="/api", tags=["Model Evaluation"])
app.include_router(recommendation_router, prefix="/api", tags=["AI Recommendations"])
@app.get("/")
def home():
    return {
        "message": "Welcome to SupplyChain Pulse AI",
        "status": "Backend is running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}