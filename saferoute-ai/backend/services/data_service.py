"""
SafeRoute AI — Data Service
Loads all 6 CSV datasets and builds hazard/alert/risk objects for the frontend.
"""

import os
import math
import pandas as pd
from typing import List, Tuple, Dict, Any

DATA_FOLDER = os.path.join(os.path.dirname(__file__), "..", "..", "data")

# ---------------------------------------------------------------------------
# Haversine
# ---------------------------------------------------------------------------

def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Distance in km between two lat/lng points."""
    R = 6371
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


# ---------------------------------------------------------------------------
# Individual loaders — each returns latitude, longitude, risk, hazard_type
# ---------------------------------------------------------------------------

def _safe_csv(name: str) -> pd.DataFrame:
    path = os.path.join(DATA_FOLDER, name)
    if os.path.exists(path):
        return pd.read_csv(path)
    print(f"[data] WARNING: {path} not found")
    return pd.DataFrame()


def load_fire() -> pd.DataFrame:
    df = _safe_csv("fire_bengaluru.csv")
    if df.empty:
        return df
    df["risk"] = df["bright_ti4"].apply(lambda b: 9 if b > 350 else 6 if b > 330 else 3)
    df["hazard_type"] = "fire"
    return df[["latitude", "longitude", "risk", "hazard_type", "bright_ti4", "acq_time"]].copy()


def load_floods() -> pd.DataFrame:
    df = _safe_csv("floods_bengaluru.csv")
    if df.empty:
        return df
    df["risk"] = df["water_level"].apply(lambda w: 9 if w > 3 else 6 if w > 2 else 3)
    df["hazard_type"] = "flood"
    return df[["latitude", "longitude", "risk", "hazard_type", "water_level", "acq_time"]].copy()


def load_accidents() -> pd.DataFrame:
    df = _safe_csv("accidents_bengaluru.csv")
    if df.empty:
        return df
    smap = {"Fatal": 10, "Serious": 7, "Slight": 4}
    df["risk"] = df["severity"].map(smap).fillna(4).astype(int)
    df["hazard_type"] = "accident"
    return df[["latitude", "longitude", "risk", "hazard_type", "severity", "vehicle_type", "acq_time"]].copy()


def load_storms() -> pd.DataFrame:
    df = _safe_csv("storms_bengaluru.csv")
    if df.empty:
        return df
    df["risk"] = df["wind_speed"].apply(lambda w: 9 if w > 60 else 6 if w > 45 else 3)
    df["hazard_type"] = "storm"
    return df[["latitude", "longitude", "risk", "hazard_type", "wind_speed", "acq_time"]].copy()


def load_crowds() -> pd.DataFrame:
    df = _safe_csv("crowded_bengaluru.csv")
    if df.empty:
        return df
    df["risk"] = df["risk_score"].apply(lambda s: 8 if s > 60 else 5 if s > 35 else 2)
    df["hazard_type"] = "crowd"
    return df[["latitude", "longitude", "risk", "hazard_type", "crowd_density", "event_type", "acq_time"]].copy()


def load_rainfall() -> pd.DataFrame:
    df = _safe_csv("rainfall_bengaluru.csv")
    if df.empty:
        return df
    df["risk"] = df["precipitation"].apply(lambda p: 8 if p > 60 else 5 if p > 40 else 2)
    df["hazard_type"] = "rainfall"
    return df[["latitude", "longitude", "risk", "hazard_type", "precipitation", "acq_time"]].copy()


# ---------------------------------------------------------------------------
# Combined loader
# ---------------------------------------------------------------------------

def load_all_datasets() -> pd.DataFrame:
    frames = [load_fire(), load_floods(), load_accidents(), load_storms(), load_crowds(), load_rainfall()]
    frames = [f for f in frames if not f.empty]
    if not frames:
        return pd.DataFrame(columns=["latitude", "longitude", "risk", "hazard_type"])
    return pd.concat(frames, ignore_index=True)


def get_risk_points(df: pd.DataFrame) -> List[Tuple[float, float, int, str]]:
    """(lat, lng, risk, hazard_type) for every row."""
    rows = df[["latitude", "longitude", "risk", "hazard_type"]].dropna()
    return list(rows.itertuples(index=False, name=None))


# ---------------------------------------------------------------------------
# Frontend builders
# ---------------------------------------------------------------------------

_TYPE_MAP = {
    "fire": "fire",
    "flood": "flood",
    "accident": "blocked",
    "storm": "construction",
    "crowd": "protest",
    "rainfall": "flood",
}


def _severity(risk: int) -> str:
    if risk >= 8:
        return "high"
    if risk >= 5:
        return "medium"
    return "low"


def build_hazards(df: pd.DataFrame, limit: int = 50) -> List[Dict[str, Any]]:
    if df.empty:
        return []
    top = df.nlargest(limit, "risk")
    out: List[Dict[str, Any]] = []
    for idx, r in top.iterrows():
        ht = r.get("hazard_type", "")
        title_map = {
            "fire": f"Active fire (brightness {r.get('bright_ti4', 'N/A')})",
            "flood": f"Flood warning — water {r.get('water_level', 'N/A')}m",
            "accident": f"{r.get('severity', '')} accident — {r.get('vehicle_type', '')}",
            "storm": f"Storm — wind {r.get('wind_speed', 'N/A')} km/h",
            "crowd": f"Crowd — {r.get('event_type', 'gathering')}",
            "rainfall": f"Heavy rainfall — {r.get('precipitation', 'N/A')}mm",
        }
        out.append({
            "id": str(idx),
            "type": _TYPE_MAP.get(ht, "fire"),
            "lat": float(r["latitude"]),
            "lng": float(r["longitude"]),
            "severity": _severity(int(r["risk"])),
            "title": title_map.get(ht, "Hazard detected"),
            "location": f"{r['latitude']:.4f} N, {r['longitude']:.4f} E",
            "hazard_type": ht,
        })
    return out


def build_alerts(df: pd.DataFrame, limit: int = 20) -> List[Dict[str, Any]]:
    if df.empty:
        return []
    top = df.nlargest(limit, "risk")
    title_map = {
        "fire": "Building fire spreading rapidly",
        "flood": "Flash flood warning issued",
        "accident": "Accident — road closed",
        "storm": "Severe storm warning",
        "crowd": "Large crowd — road blocked",
        "rainfall": "Heavy rainfall — road flooding",
    }
    out: List[Dict[str, Any]] = []
    for idx, r in top.iterrows():
        ht = r.get("hazard_type", "")
        out.append({
            "id": str(idx),
            "type": _TYPE_MAP.get(ht, "fire"),
            "severity": _severity(int(r["risk"])),
            "title": title_map.get(ht, "Hazard detected"),
            "location": f"{r['latitude']:.4f} N, {r['longitude']:.4f} E",
            "time": str(r.get("acq_time", "N/A")),
            "distance": f"{round(haversine(12.9716, 77.5946, r['latitude'], r['longitude']), 1)} km",
        })
    return out


def compute_risk_analysis(df: pd.DataFrame) -> Dict[str, Any]:
    if df.empty:
        return {"overall_safety": 100, "metrics": [], "hazard_counts": {"high": 0, "medium": 0, "low": 0}}

    categories = {
        "Fire Risk": df[df["hazard_type"] == "fire"],
        "Flood Risk": df[df["hazard_type"].isin(["flood", "rainfall"])],
        "Traffic Risk": df[df["hazard_type"] == "accident"],
        "Civil Unrest": df[df["hazard_type"] == "crowd"],
        "Infrastructure": df[df["hazard_type"] == "storm"],
    }
    metrics: List[Dict[str, Any]] = []
    for name, cat_df in categories.items():
        score = int(min(cat_df["risk"].mean() * 10, 100)) if not cat_df.empty else 0
        status = "danger" if score >= 60 else "warning" if score >= 30 else "safe"
        if not cat_df.empty and len(cat_df) > 5:
            recent = cat_df.tail(len(cat_df) // 5)
            trend = "up" if recent["risk"].mean() > cat_df["risk"].mean() else "down"
        else:
            trend = "stable"
        metrics.append({"category": name, "score": score, "status": status, "trend": trend})

    avg_risk = df["risk"].mean()
    overall = max(0, min(100, int(100 - avg_risk * 10)))
    high = int((df["risk"] >= 8).sum())
    med = int(((df["risk"] >= 5) & (df["risk"] < 8)).sum())
    low = int((df["risk"] < 5).sum())
    return {"overall_safety": overall, "metrics": metrics, "hazard_counts": {"high": high, "medium": med, "low": low}}
