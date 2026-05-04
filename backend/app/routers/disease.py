from fastapi import APIRouter, File, UploadFile, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database.db import get_db
from app.services.claude_service import analyze_disease

router = APIRouter()

@router.post("/analyze")
async def analyze_disease_image(
    pond_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    image_bytes = await file.read()
    result = analyze_disease(image_bytes, file.content_type)

    db.execute(text("""
        INSERT INTO disease_reports (pond_id, disease_name, severity, treatment, ai_response)
        VALUES (:pond_id, :disease_name, :severity, :treatment, :ai_response)
    """), {
        "pond_id": pond_id,
        "disease_name": result["disease_name"],
        "severity": result["severity"],
        "treatment": result["ai_response"],
        "ai_response": result["ai_response"]
    })
    db.commit()
    return result

@router.get("/history/{pond_id}")
def get_disease_history(pond_id: int, db: Session = Depends(get_db)):
    result = db.execute(
        text("SELECT * FROM disease_reports WHERE pond_id = :id ORDER BY detected_at DESC"),
        {"id": pond_id}
    ).fetchall()
    return [row._asdict() for row in result]
