# ============================================================
# Person 3: Add more roads from your demo city here
# Format: "location name as Claude might return it": (lat, lng)
# ============================================================

LOCATION_MAP = {
    # Major Roads — Bangalore
    "mg road": (12.9756, 77.6099),
    "m.g. road": (12.9756, 77.6099),
    "old madras road": (12.9947, 77.6560),
    "outer ring road": (12.9352, 77.6245),
    "hosur road": (12.9121, 77.6446),
    "bannerghatta road": (12.8908, 77.5967),
    "bellary road": (13.0358, 77.5970),
    "tumkur road": (13.0120, 77.5540),
    "mysore road": (12.9412, 77.5285),
    "whitefield main road": (12.9698, 77.7499),

    # Key Areas & Intersections
    "trinity circle": (12.9756, 77.6099),
    "silk board": (12.9173, 77.6233),
    "hebbal": (13.0358, 77.5970),
    "koramangala": (12.9352, 77.6245),
    "whitefield": (12.9698, 77.7499),
    "electronic city": (12.8456, 77.6603),
    "marathahalli": (12.9591, 77.6974),
    "indiranagar": (12.9784, 77.6408),
    "jayanagar": (12.9250, 77.5938),
    "rajajinagar": (13.0105, 77.5542),
    "kr puram": (12.9947, 77.6960),
    "yeshwanthpur": (13.0200, 77.5600),

    # Bridges / Underpasses
    "hebbal bridge": (13.0456, 77.5912),
    "tin factory": (12.9947, 77.6560),
    "adyar bridge": (13.0012, 77.5667),

    # City fallback
    "bangalore": (12.9716, 77.5946),
    "bengaluru": (12.9716, 77.5946),
}

def geocode_location(location_text: str) -> tuple:
    """Convert location name string to (lat, lng) coordinates."""
    key = location_text.lower().strip()

    # Exact match
    if key in LOCATION_MAP:
        return LOCATION_MAP[key]

    # Partial match — checks if any known location is mentioned
    for map_key, coords in LOCATION_MAP.items():
        if map_key in key or key in map_key:
            return coords

    # Fallback to city center with a warning
    print(f"[GEOCODER WARNING] Location not found: '{location_text}' — defaulting to city center")
    return LOCATION_MAP["bangalore"]
