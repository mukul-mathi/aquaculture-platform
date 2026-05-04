from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# Uses SQLite locally — no Docker/PostgreSQL needed
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./aquaculture.db")

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    with engine.connect() as conn:
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS farmers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                phone TEXT,
                village TEXT,
                district TEXT DEFAULT 'West Godavari',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """))
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS ponds (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                farmer_id INTEGER REFERENCES farmers(id),
                pond_number TEXT,
                area_acres REAL,
                species TEXT,
                stocking_date DATE,
                seed_count INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """))
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS disease_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pond_id INTEGER REFERENCES ponds(id),
                image_url TEXT,
                disease_name TEXT,
                severity TEXT,
                treatment TEXT,
                ai_response TEXT,
                detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """))
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS feed_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pond_id INTEGER REFERENCES ponds(id),
                feed_brand TEXT,
                quantity_kg REAL,
                cost_per_kg REAL,
                total_cost REAL,
                fed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """))
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS market_prices (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                species TEXT,
                count_per_kg TEXT,
                price_per_kg REAL,
                min_price REAL,
                max_price REAL,
                market_location TEXT,
                source TEXT DEFAULT 'Manual',
                recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """))
        conn.execute(text("""
            CREATE TABLE IF NOT EXISTS weather_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                location TEXT DEFAULT 'West Godavari',
                temperature REAL,
                humidity REAL,
                wind_speed REAL,
                weather_condition TEXT,
                ai_advisory TEXT,
                logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """))
        # Insert sample data if not exists
        existing = conn.execute(text("SELECT COUNT(*) FROM farmers")).fetchone()
        if existing[0] == 0:
            conn.execute(text("INSERT INTO farmers (name, phone, village) VALUES ('Raju Farmer', '9876543210', 'Bhimavaram')"))
            conn.execute(text("INSERT INTO ponds (farmer_id, pond_number, area_acres, species, stocking_date, seed_count) VALUES (1, 'Pond-1', 2.5, 'Vannamei', '2026-01-01', 150000)"))
        conn.commit()
