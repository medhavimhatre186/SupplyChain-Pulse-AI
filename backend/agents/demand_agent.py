
import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from backend.services.forecast_service import predict_demand

load_dotenv()

def analyze_demand():

    try:
        # Get predictions from the existing ML model
        forecast_data = predict_demand(forecast_days=7)

        predicted_demand = forecast_data["predicted_demand"]
        forecast = forecast_data["forecast"]
        product_id = forecast_data["product_id"]

        # Initialize Gemini
        api_key = os.getenv("GOOGLE_API_KEY")
        model_name = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

        if not api_key:
            raise ValueError("GOOGLE_API_KEY is missing from .env")

        llm = ChatGoogleGenerativeAI(
            model=model_name,
            google_api_key=api_key,
            temperature=0.2
        )

        prompt = f"""
        You are a professional Supply Chain Demand Analyst.

        Analyze the following machine learning demand forecast.

        Product ID: {product_id}
        Predicted next-day demand: {predicted_demand}

        Seven-day forecast:
        {forecast}

        Provide:
        1. Demand trend analysis.
        2. Inventory planning recommendation.
        3. Potential business risk.
        4. One actionable recommendation.

        Important:
        - Use simple professional business language.
        - Do not invent facts.
        - Clearly mention that this forecast is based on historical data.
        """

        response = llm.invoke(prompt)

        return {
            "agent": "Demand Analyst Agent",
            "product_id": product_id,
            "predicted_demand": predicted_demand,
            "historical_data_through": forecast_data["historical_data_through"],
            "analysis": response.text
        }

    except Exception as e:
        return {
            "agent": "Demand Analyst Agent",
            "error": str(e)
        }
