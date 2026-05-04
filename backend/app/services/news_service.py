import httpx
from groq import Groq
import os
from dotenv import load_dotenv
from datetime import date
import json

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))
GNEWS_KEY = os.getenv("GNEWS_API_KEY")


async def fetch_aquaculture_news() -> list:
    news = []
    seen_titles = set()

    if GNEWS_KEY:
        # Multiple queries across all geographic + topic scopes
        queries = [
            ("aquaculture West Godavari shrimp harvest", "Local", 90),
            ("shrimp farming Andhra Pradesh 2024 2025", "State", 80),
            ("MPEDA aquaculture India export", "National", 70),
            ("India shrimp export seafood 2025", "National", 65),
            ("global shrimp aquaculture market 2025", "International", 50),
            ("Vietnam Thailand shrimp export competition", "International", 45),
            ("aquaculture disease outbreak India", "National", 60),
            ("fish farming technology innovation", "International", 40),
        ]
        try:
            async with httpx.AsyncClient(timeout=12) as http:
                for query, category, relevance_score in queries:
                    response = await http.get(
                        "https://gnews.io/api/v4/search",
                        params={"q": query, "lang": "en", "max": 5, "apikey": GNEWS_KEY}
                    )
                    data = response.json()
                    for article in data.get("articles", []):
                        title = article.get("title", "")
                        title_key = title[:60].lower()
                        if title_key in seen_titles:
                            continue
                        seen_titles.add(title_key)
                        news.append({
                            "title": title,
                            "description": article.get("description", ""),
                            "url": article.get("url", ""),
                            "source": article.get("source", {}).get("name", ""),
                            "published_at": article.get("publishedAt", ""),
                            "image": article.get("image", ""),
                            "category": category,
                            "relevance_score": relevance_score,
                            "type": "live"
                        })
        except Exception as e:
            print(f"GNews fetch failed: {e}")

    # AI fallback when no live news
    if not news:
        news = await get_ai_news_summary()

    # Sort: live news first, higher relevance_score first, then by date
    news.sort(key=lambda x: (
        0 if x.get("type") == "live" else 1,
        -x.get("relevance_score", 50),
        x.get("published_at", ""),
    ), reverse=False)

    return news


async def get_ai_news_summary() -> list:
    today = date.today().strftime("%B %d, %Y")
    prompt = f"""You are an aquaculture news expert. Today is {today}.

Generate 12 realistic recent aquaculture news items. Make the most impactful and locally relevant news come first.
Cover these categories in this priority order:
- LOCAL (West Godavari, Krishna, East Godavari districts — shrimp harvests, local market prices, farmer issues) [most important]
- ANDHRA PRADESH (state-level aquaculture policies, MPEDA updates, export data)
- NATIONAL (India shrimp exports, NFDB schemes, aquaculture regulations)
- INTERNATIONAL (global shrimp market, Thailand/Vietnam competition, import/export trends)

Return ONLY a valid JSON array sorted by importance (most relevant first, no extra text):
[
  {{
    "title": "headline",
    "description": "2-3 sentence detailed summary",
    "source": "source name like The Hindu, MPEDA, Aquaculture India etc",
    "category": "Local / State / National / International",
    "published_at": "{today}",
    "url": "",
    "image": "",
    "relevance_score": 90,
    "tags": ["shrimp", "export"]
  }}
]"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=2000
    )

    text = response.choices[0].message.content.strip()
    start = text.find('[')
    end = text.rfind(']') + 1
    if start != -1 and end > start:
        items = json.loads(text[start:end])
        return [{**item, "type": "ai_generated"} for item in items]
    return []


def get_farming_tips() -> list:
    today = date.today()
    season = 'Summer' if today.month in [3,4,5] else 'Monsoon' if today.month in [6,7,8,9] else 'Winter'
    month = today.strftime("%B")

    prompt = f"""You are an expert aquaculture advisor for West Godavari, Andhra Pradesh.
Today: {today.strftime("%B %d, %Y")} — {season} season.

Generate 14 advanced practical aquafarming tips. Put the MOST CRITICAL and immediately actionable tips first.
Cover these categories:

1. ORGANIC FARMING — natural/organic farming techniques (probiotics, natural feed, water treatment without chemicals)
2. FARMING TECHNIQUES — best techniques for West Godavari coastal lands (semi-intensive, intensive, biofloc, RAS)
3. LAND SUITABILITY — which species/methods are best for different soil types (clay, sandy, brackish water areas)
4. WATER QUALITY — advanced water management for {season} season
5. FEED OPTIMIZATION — cost-effective feeding strategies
6. DISEASE PREVENTION — proactive prevention for {month}
7. HARVEST — optimal harvesting techniques and timing
8. PROFIT MAXIMIZATION — business tips for better ROI

Return ONLY a valid JSON array sorted by priority (High first, no extra text):
[
  {{
    "tip": "short actionable tip title",
    "detail": "3-4 sentence detailed practical explanation with specific measurements/quantities where relevant",
    "category": "Organic Farming / Farming Techniques / Land Suitability / Water Quality / Feed / Disease Prevention / Harvest / Profit",
    "priority": "High / Medium / Low",
    "suitable_for": "Vannamei / Tiger Prawn / Fish / All Species",
    "land_type": "Coastal / Inland / Brackish / All",
    "relevance_score": 90
  }}
]"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=2000
    )

    text = response.choices[0].message.content.strip()
    start = text.find('[')
    end = text.rfind(']') + 1
    if start != -1 and end > start:
        tips = json.loads(text[start:end])
        # Sort: High priority first, then by relevance_score descending
        priority_order = {"High": 0, "Medium": 1, "Low": 2}
        tips.sort(key=lambda x: (priority_order.get(x.get("priority", "Low"), 2), -x.get("relevance_score", 50)))
        return tips
    return []


def get_organic_farming_guide() -> dict:
    today = date.today()
    season = 'Summer' if today.month in [3,4,5] else 'Monsoon' if today.month in [6,7,8,9] else 'Winter'

    prompt = f"""You are an expert in organic aquaculture for West Godavari, Andhra Pradesh.
Current season: {season}

Generate a comprehensive organic farming guide. Return ONLY valid JSON (no extra text):
{{
  "introduction": "2-3 sentences about organic aquaculture benefits for West Godavari",
  "techniques": [
    {{
      "name": "technique name",
      "description": "detailed description",
      "suitable_species": ["species1", "species2"],
      "land_type": "Coastal/Inland/Brackish/All",
      "investment": "Low/Medium/High",
      "roi": "expected ROI timeline",
      "steps": ["step 1", "step 2", "step 3"]
    }}
  ],
  "organic_inputs": [
    {{
      "input": "input name",
      "purpose": "what it does",
      "application": "how to apply",
      "source": "where to get it locally"
    }}
  ],
  "land_suitability": [
    {{
      "land_type": "land type name",
      "description": "description of land",
      "suitable_species": ["species"],
      "recommended_technique": "best technique",
      "locations": ["specific locations in West Godavari"]
    }}
  ],
  "certification": "info about organic certification for export premium"
}}"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1500
    )

    text = response.choices[0].message.content.strip()
    start = text.find('{')
    end = text.rfind('}') + 1
    if start != -1 and end > start:
        return json.loads(text[start:end])
    return {}


def get_disease_treatments(disease_name: str) -> dict:
    prompt = f"""You are an aquaculture disease expert for shrimp and fish farming in Andhra Pradesh, India.

Disease: {disease_name}

Return ONLY valid JSON (no extra text):
{{
  "disease": "{disease_name}",
  "also_known_as": "other common names",
  "affected_species": ["species1", "species2"],
  "symptoms": ["symptom 1", "symptom 2", "symptom 3", "symptom 4"],
  "natural_treatments": [
    {{
      "method": "treatment name",
      "detail": "detailed how-to with quantities",
      "preparation": "how to prepare",
      "effectiveness": "High/Medium/Low",
      "cost": "Low/Medium/High"
    }}
  ],
  "chemical_treatments": [
    {{
      "medicine": "medicine name",
      "active_ingredient": "chemical name",
      "dosage": "exact dosage with units",
      "frequency": "how often",
      "duration": "how many days",
      "caution": "warnings and withdrawal period",
      "availability": "where to get in Andhra Pradesh"
    }}
  ],
  "prevention": ["tip 1", "tip 2", "tip 3", "tip 4"],
  "emergency_actions": ["immediate action 1", "immediate action 2"],
  "recovery_time": "expected recovery",
  "severity": "High/Medium/Low",
  "spread_risk": "High/Medium/Low",
  "government_helpline": "MPEDA or fisheries dept contact info"
}}"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1200
    )

    text = response.choices[0].message.content.strip()
    start = text.find('{')
    end = text.rfind('}') + 1
    if start != -1 and end > start:
        return json.loads(text[start:end])
    return {"error": "Could not generate treatment info"}
