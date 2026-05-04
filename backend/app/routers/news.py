from fastapi import APIRouter, HTTPException
from app.services.news_service import (
    fetch_aquaculture_news, get_farming_tips,
    get_disease_treatments, get_organic_farming_guide
)

router = APIRouter()

@router.get("/latest")
async def get_latest_news():
    try:
        news = await fetch_aquaculture_news()
        return {"news": news, "total": len(news)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/tips")
def get_tips():
    try:
        tips = get_farming_tips()
        return {"tips": tips, "total": len(tips)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/organic-guide")
def get_organic_guide():
    try:
        guide = get_organic_farming_guide()
        return guide
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/disease-treatment/{disease_name}")
def get_treatment(disease_name: str):
    try:
        treatment = get_disease_treatments(disease_name)
        return treatment
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
