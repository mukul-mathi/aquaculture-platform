from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database.db import get_db
from pydantic import BaseModel

router = APIRouter()

class FeedLog(BaseModel):
    pond_id: int
    feed_brand: str
    quantity_kg: float
    cost_per_kg: float

@router.post("/log")
def log_feed(feed: FeedLog, db: Session = Depends(get_db)):
    total_cost = feed.quantity_kg * feed.cost_per_kg
    db.execute(text("""
        INSERT INTO feed_logs (pond_id, feed_brand, quantity_kg, cost_per_kg, total_cost)
        VALUES (:pond_id, :brand, :qty, :cost, :total)
    """), {
        "pond_id": feed.pond_id,
        "brand": feed.feed_brand,
        "qty": feed.quantity_kg,
        "cost": feed.cost_per_kg,
        "total": total_cost
    })
    db.commit()
    return {"message": "Feed logged", "total_cost": total_cost}

@router.get("/summary/{pond_id}")
def get_feed_summary(pond_id: int, db: Session = Depends(get_db)):
    result = db.execute(text("""
        SELECT
            SUM(quantity_kg) as total_feed_kg,
            SUM(total_cost) as total_cost,
            COUNT(*) as total_entries,
            AVG(cost_per_kg) as avg_cost_per_kg
        FROM feed_logs WHERE pond_id = :id
    """), {"id": pond_id}).fetchone()
    return result._asdict()

@router.get("/logs/{pond_id}")
def get_feed_logs(pond_id: int, db: Session = Depends(get_db)):
    result = db.execute(
        text("SELECT * FROM feed_logs WHERE pond_id = :id ORDER BY fed_at DESC"),
        {"id": pond_id}
    ).fetchall()
    return [row._asdict() for row in result]
