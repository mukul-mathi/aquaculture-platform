from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database.db import get_db
from app.services.market_service import fetch_market_prices_online, get_price_insights
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

class MarketPrice(BaseModel):
    species: str
    count_per_kg: Optional[str] = "N/A"
    price_per_kg: float
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    market_location: str

@router.get("/fetch-online")
async def fetch_online_prices(db: Session = Depends(get_db)):
    try:
        result = await fetch_market_prices_online()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to fetch prices: {str(e)}")

    prices = result.get("prices", [])
    if not prices:
        return {"message": "No prices found.", "prices": [], "insights": "", "source_counts": {}}

    for p in prices:
        try:
            db.execute(text("""
                INSERT INTO market_prices (species, count_per_kg, price_per_kg, min_price, max_price, market_location, source)
                VALUES (:species, :count, :price, :min_price, :max_price, :location, :source)
            """), {
                "species": p["species"],
                "count": p.get("count_per_kg", "N/A"),
                "price": p["price_per_kg"],
                "min_price": p.get("min_price", p["price_per_kg"]),
                "max_price": p.get("max_price", p["price_per_kg"]),
                "location": p["market_location"],
                "source": p.get("source", "AI Estimated")
            })
        except Exception:
            pass
    db.commit()

    try:
        insights = get_price_insights(prices)
    except Exception:
        insights = "AI insights unavailable."

    return {
        "prices": prices,
        "insights": insights,
        "source_counts": result.get("source_counts", {}),
        "total_records": result.get("total_records", 0),
        "live_data": result.get("live_data", False)
    }

@router.post("/price")
def add_price(price: MarketPrice, db: Session = Depends(get_db)):
    db.execute(text("""
        INSERT INTO market_prices (species, count_per_kg, price_per_kg, min_price, max_price, market_location, source)
        VALUES (:species, :count, :price, :min_price, :max_price, :location, :source)
    """), {
        "species": price.species,
        "count": price.count_per_kg or "N/A",
        "price": price.price_per_kg,
        "min_price": price.min_price or price.price_per_kg,
        "max_price": price.max_price or price.price_per_kg,
        "location": price.market_location,
        "source": "Manual"
    })
    db.commit()
    return {"message": "Price recorded"}

@router.get("/latest")
def get_latest_prices(db: Session = Depends(get_db)):
    result = db.execute(text("""
        SELECT species, count_per_kg, price_per_kg, min_price, max_price, market_location, source, recorded_at
        FROM market_prices
        ORDER BY recorded_at DESC
        LIMIT 50
    """)).fetchall()
    return [row._asdict() for row in result]

@router.get("/trend/{species}")
def get_price_trend(species: str, count_per_kg: Optional[str] = None, db: Session = Depends(get_db)):
    if count_per_kg:
        result = db.execute(text("""
            SELECT price_per_kg, count_per_kg, market_location, recorded_at
            FROM market_prices
            WHERE species = :species AND count_per_kg = :count
            ORDER BY recorded_at DESC LIMIT 30
        """), {"species": species, "count": count_per_kg}).fetchall()
    else:
        result = db.execute(text("""
            SELECT price_per_kg, count_per_kg, market_location, recorded_at
            FROM market_prices
            WHERE species = :species
            ORDER BY recorded_at DESC LIMIT 30
        """), {"species": species}).fetchall()
    return [row._asdict() for row in result]
