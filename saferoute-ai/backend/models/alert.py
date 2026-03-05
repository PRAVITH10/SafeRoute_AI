from pydantic import BaseModel
from typing import Optional
from enum import Enum

class EventType(str, Enum):
    flood = "flood"
    fire = "fire"
    accident = "accident"
    protest = "protest"
    collapse = "collapse"
    unknown = "unknown"

class Severity(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"

class ParseAlertRequest(BaseModel):
    text: str                           # Raw social media text
    source: Optional[str] = "manual"   # twitter, facebook, scanner etc.

class ParsedAlert(BaseModel):
    event_type: EventType
    location: str                       # Human readable location
    severity: Severity
    radius_km: float                    # How wide the danger zone is
    confidence: float                   # 0.0 to 1.0
    lat: Optional[float] = None         # Filled by geocoding step
    lng: Optional[float] = None
    original_text: str
    source: str

class SimulateRequest(BaseModel):
    alert_id: int                       # 1, 2, or 3 — picks a pre-built demo alert
