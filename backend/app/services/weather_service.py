import httpx
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

OPENWEATHER_KEY = os.getenv("OPENWEATHER_API_KEY")
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

async def get_weather(lat: float = 16.5449, lon: float = 81.5212) -> dict:
    async with httpx.AsyncClient() as http:
        response = await http.get(
            "https://api.openweathermap.org/data/2.5/weather",
            params={
                "lat": lat,
                "lon": lon,
                "appid": OPENWEATHER_KEY,
                "units": "metric"
            }
        )
        data = response.json()
        if data.get("cod") != 200:
            raise Exception(f"Weather API error: {data.get('message', 'Unknown error')}")
        return data

def get_farming_advisory(weather_data: dict) -> str:
    temp = weather_data["main"]["temp"]
    humidity = weather_data["main"]["humidity"]
    wind = weather_data["wind"]["speed"]
    condition = weather_data["weather"][0]["description"]

    prompt = f"""You are an expert aquaculture advisor for West Godavari, Andhra Pradesh.

Current weather:
- Temperature: {temp}°C
- Humidity: {humidity}%
- Wind Speed: {wind} m/s
- Condition: {condition}

Give practical farming advice for today covering:
1. Feed management
2. Aeration requirements
3. Disease risk level
4. Any precautions needed
Keep it short and practical for local shrimp/fish farmers."""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=512
    )
    return response.choices[0].message.content
