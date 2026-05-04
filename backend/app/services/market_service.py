import httpx
from groq import Groq
import os
import json
from datetime import date
from dotenv import load_dotenv
import asyncio

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Try fetching from data.gov.in with short timeout
async def fetch_from_data_gov(http: httpx.AsyncClient) -> list:
    try:
        response = await http.get(
            "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070",
            params={
                "api-key": "579b464db66ec23bdd000001cdd3946e44ce4aad38d848a1e4bebb66",
                "format": "json",
                "limit": 100,
                "filters[State]": "Andhra Pradesh",
            },
            timeout=8
        )
        data = response.json()
        records = data.get("records", [])
        prices = []
        fish_keywords = ["prawn", "shrimp", "fish", "rohu", "catla", "tilapia", "crab", "vannamei"]
        for r in records:
            commodity = r.get("Commodity", "")
            if any(k in commodity.lower() for k in fish_keywords):
                price = float(r.get("Modal_Price", r.get("Modal_x0020_Price", 0)) or 0)
                if price > 0:
                    prices.append({
                        "species": commodity,
                        "price_per_kg": price,
                        "min_price": float(r.get("Min_Price", r.get("Min_x0020_Price", price)) or price),
                        "max_price": float(r.get("Max_Price", r.get("Max_x0020_Price", price)) or price),
                        "market_location": r.get("Market", ""),
                        "district": r.get("District", ""),
                        "date": r.get("Arrival_Date", str(date.today())),
                        "source": "Agmarknet / data.gov.in",
                        "reliability": "Very High"
                    })
        return prices
    except Exception as e:
        print(f"data.gov.in unavailable: {e}")
        return []


# Fallback: Use Groq AI to estimate count-wise prices
def fetch_ai_estimated_prices() -> list:
    today = date.today()
    season = 'Summer' if today.month in [3,4,5] else 'Monsoon' if today.month in [6,7,8,9] else 'Winter'

    prompt = f"""You are a market data expert for aquaculture in West Godavari, Andhra Pradesh, India.

Today's date: {today.strftime('%B %d, %Y')}
Season: {season}

Generate realistic current wholesale market prices (INR per kg) for shrimp/prawn with COUNT-WISE pricing.
Count per kg means how many shrimp/prawn pieces are in 1 kg. Higher count = smaller size = lower price.

Use these exact count values: 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150
(count 20 = 20 pieces per kg = biggest = highest price, count 150 = smallest = lowest price)

Return ONLY a valid JSON array (no extra text):
[
  {{"species": "Vannamei Shrimp", "count_per_kg": "20", "price_per_kg": 620, "min_price": 600, "max_price": 640, "market_location": "Bhimavaram", "district": "West Godavari"}},
  {{"species": "Vannamei Shrimp", "count_per_kg": "30", "price_per_kg": 520, "min_price": 500, "max_price": 540, "market_location": "Bhimavaram", "district": "West Godavari"}},
  {{"species": "Vannamei Shrimp", "count_per_kg": "40", "price_per_kg": 440, "min_price": 420, "max_price": 460, "market_location": "Bhimavaram", "district": "West Godavari"}},
  {{"species": "Vannamei Shrimp", "count_per_kg": "50", "price_per_kg": 380, "min_price": 360, "max_price": 400, "market_location": "Bhimavaram", "district": "West Godavari"}},
  {{"species": "Vannamei Shrimp", "count_per_kg": "60", "price_per_kg": 330, "min_price": 310, "max_price": 350, "market_location": "Bhimavaram", "district": "West Godavari"}},
  {{"species": "Vannamei Shrimp", "count_per_kg": "70", "price_per_kg": 290, "min_price": 270, "max_price": 310, "market_location": "Bhimavaram", "district": "West Godavari"}},
  {{"species": "Vannamei Shrimp", "count_per_kg": "80", "price_per_kg": 260, "min_price": 240, "max_price": 280, "market_location": "Bhimavaram", "district": "West Godavari"}},
  {{"species": "Vannamei Shrimp", "count_per_kg": "100", "price_per_kg": 220, "min_price": 200, "max_price": 240, "market_location": "Bhimavaram", "district": "West Godavari"}},
  {{"species": "Vannamei Shrimp", "count_per_kg": "120", "price_per_kg": 190, "min_price": 170, "max_price": 210, "market_location": "Bhimavaram", "district": "West Godavari"}},
  {{"species": "Vannamei Shrimp", "count_per_kg": "150", "price_per_kg": 160, "min_price": 140, "max_price": 180, "market_location": "Bhimavaram", "district": "West Godavari"}},
  {{"species": "Tiger Prawn", "count_per_kg": "20", "price_per_kg": 900, "min_price": 870, "max_price": 930, "market_location": "Kakinada", "district": "East Godavari"}},
  {{"species": "Tiger Prawn", "count_per_kg": "30", "price_per_kg": 780, "min_price": 750, "max_price": 810, "market_location": "Kakinada", "district": "East Godavari"}},
  {{"species": "Tiger Prawn", "count_per_kg": "40", "price_per_kg": 660, "min_price": 630, "max_price": 690, "market_location": "Kakinada", "district": "East Godavari"}},
  {{"species": "Tiger Prawn", "count_per_kg": "50", "price_per_kg": 560, "min_price": 530, "max_price": 590, "market_location": "Kakinada", "district": "East Godavari"}},
  {{"species": "Tiger Prawn", "count_per_kg": "60", "price_per_kg": 480, "min_price": 450, "max_price": 510, "market_location": "Kakinada", "district": "East Godavari"}},
  {{"species": "Tiger Prawn", "count_per_kg": "80", "price_per_kg": 400, "min_price": 370, "max_price": 430, "market_location": "Kakinada", "district": "East Godavari"}},
  {{"species": "Tiger Prawn", "count_per_kg": "100", "price_per_kg": 340, "min_price": 310, "max_price": 370, "market_location": "Kakinada", "district": "East Godavari"}},
  {{"species": "Rohu", "count_per_kg": "N/A", "price_per_kg": 220, "min_price": 200, "max_price": 240, "market_location": "Bhimavaram", "district": "West Godavari"}},
  {{"species": "Catla", "count_per_kg": "N/A", "price_per_kg": 230, "min_price": 200, "max_price": 260, "market_location": "Rajahmundry", "district": "East Godavari"}},
  {{"species": "Tilapia", "count_per_kg": "N/A", "price_per_kg": 180, "min_price": 160, "max_price": 200, "market_location": "Narasapuram", "district": "West Godavari"}},
  {{"species": "Pomfret", "count_per_kg": "N/A", "price_per_kg": 620, "min_price": 580, "max_price": 660, "market_location": "Kakinada", "district": "East Godavari"}},
  {{"species": "Crab", "count_per_kg": "N/A", "price_per_kg": 450, "min_price": 420, "max_price": 480, "market_location": "Bhimavaram", "district": "West Godavari"}}
]

Adjust all prices realistically based on {season} season in Andhra Pradesh."""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=900
    )

    try:
        text = response.choices[0].message.content.strip()
        print(f"Groq response: {text[:200]}")
        start = text.find('[')
        end = text.rfind(']') + 1
        if start != -1 and end > start:
            prices_raw = json.loads(text[start:end])
            return [{
                **p,
                "date": str(today),
                "source": "AI Estimated (Groq)",
                "reliability": "Medium"
            } for p in prices_raw]
        print("No JSON array found in Groq response")
        return get_hardcoded_prices(today)
    except Exception as e:
        print(f"AI price estimation failed: {e}")
        return get_hardcoded_prices(today)


def get_hardcoded_prices(today) -> list:
    base = [
        {"species": "Vannamei Shrimp", "count_per_kg": "20",  "price_per_kg": 620, "min_price": 600, "max_price": 640, "market_location": "Bhimavaram",   "district": "West Godavari"},
        {"species": "Vannamei Shrimp", "count_per_kg": "30",  "price_per_kg": 520, "min_price": 500, "max_price": 540, "market_location": "Bhimavaram",   "district": "West Godavari"},
        {"species": "Vannamei Shrimp", "count_per_kg": "40",  "price_per_kg": 440, "min_price": 420, "max_price": 460, "market_location": "Bhimavaram",   "district": "West Godavari"},
        {"species": "Vannamei Shrimp", "count_per_kg": "50",  "price_per_kg": 380, "min_price": 360, "max_price": 400, "market_location": "Bhimavaram",   "district": "West Godavari"},
        {"species": "Vannamei Shrimp", "count_per_kg": "60",  "price_per_kg": 330, "min_price": 310, "max_price": 350, "market_location": "Bhimavaram",   "district": "West Godavari"},
        {"species": "Vannamei Shrimp", "count_per_kg": "70",  "price_per_kg": 290, "min_price": 270, "max_price": 310, "market_location": "Bhimavaram",   "district": "West Godavari"},
        {"species": "Vannamei Shrimp", "count_per_kg": "80",  "price_per_kg": 260, "min_price": 240, "max_price": 280, "market_location": "Bhimavaram",   "district": "West Godavari"},
        {"species": "Vannamei Shrimp", "count_per_kg": "100", "price_per_kg": 220, "min_price": 200, "max_price": 240, "market_location": "Bhimavaram",   "district": "West Godavari"},
        {"species": "Vannamei Shrimp", "count_per_kg": "120", "price_per_kg": 190, "min_price": 170, "max_price": 210, "market_location": "Bhimavaram",   "district": "West Godavari"},
        {"species": "Vannamei Shrimp", "count_per_kg": "150", "price_per_kg": 160, "min_price": 140, "max_price": 180, "market_location": "Bhimavaram",   "district": "West Godavari"},
        {"species": "Tiger Prawn",     "count_per_kg": "20",  "price_per_kg": 900, "min_price": 870, "max_price": 930, "market_location": "Kakinada",     "district": "East Godavari"},
        {"species": "Tiger Prawn",     "count_per_kg": "30",  "price_per_kg": 780, "min_price": 750, "max_price": 810, "market_location": "Kakinada",     "district": "East Godavari"},
        {"species": "Tiger Prawn",     "count_per_kg": "40",  "price_per_kg": 660, "min_price": 630, "max_price": 690, "market_location": "Kakinada",     "district": "East Godavari"},
        {"species": "Tiger Prawn",     "count_per_kg": "50",  "price_per_kg": 560, "min_price": 530, "max_price": 590, "market_location": "Kakinada",     "district": "East Godavari"},
        {"species": "Tiger Prawn",     "count_per_kg": "60",  "price_per_kg": 480, "min_price": 450, "max_price": 510, "market_location": "Kakinada",     "district": "East Godavari"},
        {"species": "Tiger Prawn",     "count_per_kg": "80",  "price_per_kg": 400, "min_price": 370, "max_price": 430, "market_location": "Kakinada",     "district": "East Godavari"},
        {"species": "Tiger Prawn",     "count_per_kg": "100", "price_per_kg": 340, "min_price": 310, "max_price": 370, "market_location": "Kakinada",     "district": "East Godavari"},
        {"species": "Rohu",            "count_per_kg": "N/A", "price_per_kg": 220, "min_price": 200, "max_price": 240, "market_location": "Bhimavaram",   "district": "West Godavari"},
        {"species": "Catla",           "count_per_kg": "N/A", "price_per_kg": 230, "min_price": 200, "max_price": 260, "market_location": "Rajahmundry",  "district": "East Godavari"},
        {"species": "Tilapia",         "count_per_kg": "N/A", "price_per_kg": 180, "min_price": 160, "max_price": 200, "market_location": "Narasapuram",  "district": "West Godavari"},
        {"species": "Pomfret",         "count_per_kg": "N/A", "price_per_kg": 620, "min_price": 580, "max_price": 660, "market_location": "Kakinada",     "district": "East Godavari"},
        {"species": "Crab",            "count_per_kg": "N/A", "price_per_kg": 450, "min_price": 420, "max_price": 480, "market_location": "Bhimavaram",   "district": "West Godavari"},
    ]
    return [{**p, "date": str(today), "source": "Reference Prices", "reliability": "Medium"} for p in base]


async def fetch_market_prices_online() -> dict:
    async with httpx.AsyncClient() as http:
        live_prices = await fetch_from_data_gov(http)

    source_counts = {}
    all_prices = []

    if live_prices:
        all_prices = live_prices
        source_counts["Agmarknet / data.gov.in"] = len(live_prices)
    else:
        # Fallback to AI estimated prices
        ai_prices = fetch_ai_estimated_prices()
        all_prices = ai_prices
        source_counts["AI Estimated (Groq)"] = len(ai_prices)

    return {
        "prices": all_prices,
        "source_counts": source_counts,
        "total_records": len(all_prices),
        "live_data": len(live_prices) > 0
    }


def get_price_insights(prices: list) -> str:
    if not prices:
        return "No market price data available."

    price_summary = "\n".join([
        f"- {p['species']} at {p['market_location']}: ₹{p['price_per_kg']}/kg"
        for p in prices[:8]
    ])

    prompt = f"""You are an aquaculture market analyst for West Godavari, Andhra Pradesh.

Current market prices:
{price_summary}

Give a brief market analysis in 4 points:
1. Best species to sell today (highest value)
2. Price observation (high/low season)
3. Best market to target
4. One key recommendation for farmers

Under 120 words, practical advice only."""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=200
    )
    return response.choices[0].message.content
