
import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

from backend.services.prediction_service import predict_delivery_risk

load_dotenv()


def analyze_delivery_risk(order_data):

    try:
        # Get prediction from the existing XGBoost model
        prediction = predict_delivery_risk(order_data)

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
        You are a professional Supply Chain Risk Analyst.

        Analyze this machine learning delivery risk prediction.

        Prediction: {prediction["late_delivery_prediction"]}
        Risk Status: {prediction["risk_status"]}
        Risk Probability: {prediction["risk_percentage"]}%

        Explain:
        1. What this prediction means.
        2. Potential operational consequences.
        3. Preventive actions the business can consider.
        4. One priority recommendation.

        Important:
        - Use simple professional business language.
        - Do not invent shipment information.
        - Do not claim certainty from a probabilistic prediction.
        - Base your explanation only on the supplied prediction.
        """

        response = llm.invoke(prompt)

        return {
            "agent": "Risk Analyst Agent",
            "prediction": prediction,
            "analysis": response.text
        }

    except Exception as e:
        return {
            "agent": "Risk Analyst Agent",
            "error": str(e)
        }
