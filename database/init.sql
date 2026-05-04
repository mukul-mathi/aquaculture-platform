-- Farmers
CREATE TABLE farmers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    village VARCHAR(100),
    district VARCHAR(100) DEFAULT 'West Godavari',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Ponds
CREATE TABLE ponds (
    id SERIAL PRIMARY KEY,
    farmer_id INT REFERENCES farmers(id),
    pond_number VARCHAR(20),
    area_acres DECIMAL(5,2),
    species VARCHAR(50),
    stocking_date DATE,
    seed_count INT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Project 2: Disease Detection
CREATE TABLE disease_reports (
    id SERIAL PRIMARY KEY,
    pond_id INT REFERENCES ponds(id),
    image_url TEXT,
    disease_name VARCHAR(100),
    severity VARCHAR(20),
    treatment TEXT,
    ai_response TEXT,
    detected_at TIMESTAMP DEFAULT NOW()
);

-- Project 3: Feed Logs
CREATE TABLE feed_logs (
    id SERIAL PRIMARY KEY,
    pond_id INT REFERENCES ponds(id),
    feed_brand VARCHAR(100),
    quantity_kg DECIMAL(8,2),
    cost_per_kg DECIMAL(8,2),
    total_cost DECIMAL(10,2),
    fed_at TIMESTAMP DEFAULT NOW()
);

-- Project 4: Market Prices
CREATE TABLE market_prices (
    id SERIAL PRIMARY KEY,
    species VARCHAR(50),
    price_per_kg DECIMAL(8,2),
    market_location VARCHAR(100),
    recorded_at TIMESTAMP DEFAULT NOW()
);

-- Project 6: Weather Logs
CREATE TABLE weather_logs (
    id SERIAL PRIMARY KEY,
    location VARCHAR(100) DEFAULT 'West Godavari',
    temperature DECIMAL(5,2),
    humidity DECIMAL(5,2),
    wind_speed DECIMAL(5,2),
    weather_condition VARCHAR(100),
    ai_advisory TEXT,
    logged_at TIMESTAMP DEFAULT NOW()
);

-- Sample data
INSERT INTO farmers (name, phone, village)
VALUES ('Raju Farmer', '9876543210', 'Bhimavaram');

INSERT INTO ponds (farmer_id, pond_number, area_acres, species, stocking_date, seed_count)
VALUES (1, 'Pond-1', 2.5, 'Vannamei', '2026-01-01', 150000);
