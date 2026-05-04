from groq import Groq
import base64
import os
from dotenv import load_dotenv

load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def analyze_disease(image_bytes: bytes, mime_type: str) -> dict:
    image_data = base64.standard_b64encode(image_bytes).decode("utf-8")

    response = client.chat.completions.create(
        model="llama-3.2-11b-vision-preview",
        messages=[{
            "role": "user",
            "content": [
                {
                    "type": "image_url",
                    "image_url": {
                        "url": f"data:{mime_type};base64,{image_data}"
                    }
                },
                {
                    "type": "text",
                    "text": """You are an aquaculture disease expert specializing in
shrimp and fish farming in Andhra Pradesh, India.
Analyze this image and provide:
1. Disease name (if detected)
2. Severity: Low / Medium / High
3. Symptoms observed
4. Treatment recommendations
5. Preventive measures
Keep the response practical for local farmers."""
                }
            ]
        }],
        max_tokens=1024
    )

    response_text = response.choices[0].message.content
    return {
        "ai_response": response_text,
        "disease_name": extract_disease_name(response_text),
        "severity": extract_severity(response_text)
    }

def extract_disease_name(text: str) -> str:
    lines = text.split('\n')
    for line in lines:
        if 'disease' in line.lower() or 'infection' in line.lower():
            return line.strip()[:100]
    return "Unknown - Manual Review Needed"

def extract_severity(text: str) -> str:
    text_lower = text.lower()
    if 'high' in text_lower:
        return 'High'
    elif 'medium' in text_lower:
        return 'Medium'
    return 'Low'
