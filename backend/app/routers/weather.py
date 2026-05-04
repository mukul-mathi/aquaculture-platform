from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database.db import get_db
from app.services.weather_service import get_weather, get_farming_advisory
import os

router = APIRouter()

@router.get("/test")
async def test_keys():
    openweather_key = os.getenv("OPENWEATHER_API_KEY")
    gemini_key = os.getenv("GEMINI_API_KEY")
    return {
        "openweather_key_set": bool(openweather_key),
        "openweather_key_preview": openweather_key[:6] + "..." if openweather_key else "NOT SET",
        "gemini_key_set": bool(gemini_key),
        "gemini_key_preview": gemini_key[:6] + "..." if gemini_key else "NOT SET",
    }

@router.get("/test-weather")
async def test_weather():
    import httpx
    key = os.getenv("OPENWEATHER_API_KEY")
    async with httpx.AsyncClient() as http:
        response = await http.get(
            "https://api.openweathermap.org/data/2.5/weather",
            params={"q": "Bhimavaram,IN", "appid": key, "units": "metric"}
        )
        return response.json()

@router.get("/advisory")
async def get_weather_advisory(
    lat: float = 16.5449,
    lon: float = 81.5212,
    db: Session = Depends(get_db)
):
    try:
        weather_data = await get_weather(lat, lon)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Weather fetch failed: {str(e)}")

    temp = weather_data["main"]["temp"]
    humidity = weather_data["main"]["humidity"]
    wind = weather_data["wind"]["speed"]
    condition = weather_data["weather"][0]["description"]

    try:
        advisory = get_farming_advisory(weather_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Gemini AI failed: {str(e)}")

    db.execute(text("""
        INSERT INTO weather_logs (location, temperature, humidity, wind_speed, weather_condition, ai_advisory)
        VALUES (:location, :temp, :humidity, :wind, :condition, :advisory)
    """), {
        "location": f"{lat},{lon}",
        "temp": temp,
        "humidity": humidity,
        "wind": wind,
        "condition": condition,
        "advisory": advisory
    })
    db.commit()

    return {
        "weather": {
            "temperature": temp,
            "humidity": humidity,
            "wind_speed": wind,
            "condition": condition
        },
        "advisory": advisory
    }

@router.get("/history")
def get_weather_history(db: Session = Depends(get_db)):
    result = db.execute(
        text("SELECT * FROM weather_logs ORDER BY logged_at DESC LIMIT 10")
    ).fetchall()
    return [row._asdict() for row in result]
