import anthropic
import json
import os

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

PARSE_PROMPT = """You are an emergency routing AI. Extract disaster information from this social media post.

Return ONLY a JSON object with these exact keys (no extra text, no markdown backticks):
{{
  "event_type": one of ["flood", "fire", "accident", "protest", "collapse", "unknown"],
  "location": "exact place name mentioned in the text",
  "severity": one of ["low", "medium", "high", "critical"],
  "radius_km": a number — how many km radius is affected (minor accident=0.2, major flood=2.0, wildfire=1.5),
  "confidence": a number from 0.0 to 1.0
}}

Post: "{text}"
"""

def parse_alert_text(text: str) -> dict:
    """Send text to Claude, get back structured disaster data."""
    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=300,
        messages=[
            {"role": "user", "content": PARSE_PROMPT.format(text=text)}
        ]
    )

    response_text = message.content[0].text.strip()

    # Strip accidental markdown fences
    if "```" in response_text:
        parts = response_text.split("```")
        for part in parts:
            part = part.strip()
            if part.startswith("json"):
                part = part[4:].strip()
            if part.startswith("{"):
                response_text = part
                break

    return json.loads(response_text)
