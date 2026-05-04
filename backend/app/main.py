from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import disease, feed, market, weather, news
from app.database.db import init_db
from dotenv import load_dotenv
import os

load_dotenv(os.path.join(os.path.dirname(__file__), '../../.env'))

app = FastAPI(title="Aquaculture Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(disease.router, prefix="/api/disease", tags=["Disease Detection"])
app.include_router(feed.router,    prefix="/api/feed",    tags=["Feed Tracker"])
app.include_router(market.router,  prefix="/api/market",  tags=["Market Prices"])
app.include_router(weather.router, prefix="/api/weather", tags=["Weather Advisory"])
app.include_router(news.router,    prefix="/api/news",    tags=["News & Tips"])

@app.on_event("startup")
def startup():
    init_db()

@app.get("/")
def root():
    return {"message": "Aquaculture Platform API Running"}
