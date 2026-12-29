
import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

from backend.services.forecast_service import predict_demand

load_dotenv()


def plan_inventory():

    try:
        # Get the existing ML demand forecast
        forecast_data = predict_demand(forecast_days=7)

        forecast = forecast_data["forecast"]
        predicted_demand = forecast_data["predicted_demand"]

        # Calculate total forecast demand
        total_forecast_demand = round(
            sum(day["predicted_demand"] for day in forecast),
            2
        )

        average_daily_demand = round(
            total_forecast_demand / len(forecast),
            2
        )

        api_key = os.getenv("GOOGLE_API_KEY")
        model_name = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

        if not api_key:
            raise ValueError("GOOGLE_API_KEY is missing from .env")

        # Initialize Gemini
        llm = ChatGoogleGenerativeAI(
            model=model_name,
            google_api_key=api_key
        )

        prompt = f"""
        You are a professional Inventory Planning Analyst.

        Analyze the following demand forecast.

        Product ID: {forecast_data["product_id"]}
        Next-day predicted demand: {predicted_demand}
        Seven-day total predicted demand: {total_forecast_demand}
        Average daily predicted demand: {average_daily_demand}
        Historical data through: {forecast_data["historical_data_through"]}

        Seven-day forecast:
        {forecast}

        Provide:
        1. Inventory planning analysis.
        2. Suggested replenishment strategy.
        3. Potential stockout and overstock risks.
        4. One actionable inventory recommendation.

        Important:
        - Use simple professional business language.
        - Do not invent current stock levels or supplier lead times.
        - Do not claim that forecasted demand is actual demand.
        - Mention that this forecast uses historical data.
        """

        response = llm.invoke(prompt)

        return {
            "agent": "Inventory Planning Agent",
            "product_id": forecast_data["product_id"],
            "predicted_demand": predicted_demand,
            "seven_day_total_demand": total_forecast_demand,
            "average_daily_demand": average_daily_demand,
            "historical_data_through": forecast_data["historical_data_through"],
            "analysis": response.text
        }

    except Exception as e:
        return {
            "agent": "Inventory Planning Agent",
            "error": str(e)
        }
