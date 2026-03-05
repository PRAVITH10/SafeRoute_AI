from fastapi import APIRouter, HTTPException
from models.alert import ParseAlertRequest, SimulateRequest
from services.llm_parser import parse_alert_text
from services.geocoder import geocode_location
from typing import List
import time

router = APIRouter()

# In-memory store — resets when server restarts (perfect for demo)
active_alerts: List[dict] = []

# ---- Pre-built demo alerts — Person 4 uses these ----
DEMO_ALERTS = {
    1: {
        "text": "URGENT: Bridge on MG Road just collapsed near Trinity Circle, cars are falling, complete blockage, DO NOT come this way!!",
        "source": "Twitter @BangaloreTraffic"
    },
    2: {
        "text": "Fire has jumped across Outer Ring Road near Marathahalli, spreading extremely fast, road completely cut off, turn back NOW",
        "source": "Facebook — Bangalore Emergency"
    },
    3: {
        "text": "Massive flash flood at Silk Board underpass, water up to car windows, 3 vehicles stranded, police asking everyone to avoid",
        "source": "Instagram @bangalorenews"
    }
}


@router.post("/parse-alert")
async def parse_alert(request: ParseAlertRequest):
    """
    Person 2 owns this.
    Raw text in → Claude parses → structured alert with coordinates out.
    """
    try:
        # Step 1: LLM extracts meaning
        parsed = parse_alert_text(request.text)

        # Step 2: Convert location name to coordinates
        lat, lng = geocode_location(parsed["location"])

        # Step 3: Assemble full alert object
        alert = {
            "id": int(time.time() * 1000),
            "event_type": parsed.get("event_type", "unknown"),
            "location": parsed.get("location", "Unknown Location"),
            "severity": parsed.get("severity", "medium"),
            "radius_km": parsed.get("radius_km", 0.5),
            "confidence": parsed.get("confidence", 0.8),
            "lat": lat,
            "lng": lng,
            "original_text": request.text,
            "source": request.source,
            "timestamp": time.strftime("%H:%M:%S")
        }

        active_alerts.append(alert)
        return alert

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Alert parsing failed: {str(e)}")


@router.post("/simulate-alert")
async def simulate_alert(request: SimulateRequest):
    """
    Person 4 uses this during the demo.
    Fires alert 1, 2, or 3 through the real pipeline.
    """
    if request.alert_id not in DEMO_ALERTS:
        raise HTTPException(status_code=400, detail="alert_id must be 1, 2, or 3")

    demo = DEMO_ALERTS[request.alert_id]
    parse_request = ParseAlertRequest(text=demo["text"], source=demo["source"])
    return await parse_alert(parse_request)


@router.get("/alerts")
async def get_alerts():
    """Frontend polls this every 2 seconds to stay updated."""
    return active_alerts


@router.delete("/alerts")
async def clear_alerts():
    """Reset between demo runs."""
    active_alerts.clear()
    return {"message": "All alerts cleared — ready for demo"}
