"""
SafeRoute AI — FastAPI Backend
Connects the routing algorithm + datasets to the React frontend.
"""

import threading
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.data_service import (
    load_all_datasets,
    get_risk_points,
    build_hazards,
    build_alerts,
    compute_risk_analysis,
)
from services.routing_service import (
    load_graph,
    assign_risk_weights,
    find_safest_route,
    find_direct_route,
)

# ---------------------------------------------------------------------------
# Global state (populated at startup in a background thread)
# ---------------------------------------------------------------------------
_state = {
    "df": None,
    "risk_points": None,
    "graph": None,
    "ready": False,
    "loading": False,
    "error": None,
}


def _init_engine():
    """Heavy initialisation — runs in a daemon thread."""
    try:
        _state["loading"] = True

        print("[startup] Loading datasets …")
        df = load_all_datasets()
        _state["df"] = df
        risk_pts = get_risk_points(df)
        _state["risk_points"] = risk_pts
        print(f"[startup] {len(df)} data rows, {len(risk_pts)} risk points loaded.")

        print("[startup] Loading road network …")
        G = load_graph()
        G = assign_risk_weights(G, risk_pts)
        _state["graph"] = G

        _state["ready"] = True
        _state["loading"] = False
        print("[startup] ✅ Backend ready!")

    except Exception as e:
        _state["error"] = str(e)
        _state["loading"] = False
        print(f"[startup] ❌ Error: {e}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    t = threading.Thread(target=_init_engine, daemon=True)
    t.start()
    yield


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
app = FastAPI(
    title="SafeRoute AI Backend",
    description="Real-time hazard-aware routing for Bengaluru",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Request model
# ---------------------------------------------------------------------------
class RouteRequest(BaseModel):
    source_lat: float
    source_lng: float
    dest_lat: float
    dest_lng: float


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "ready": _state["ready"],
        "loading": _state["loading"],
        "error": _state["error"],
    }


@app.get("/api/status")
def status():
    df = _state["df"]
    G  = _state["graph"]
    return {
        "ready": _state["ready"],
        "loading": _state["loading"],
        "error": _state["error"],
        "data_points": len(df) if df is not None else 0,
        "risk_points": len(_state["risk_points"]) if _state["risk_points"] else 0,
        "graph_nodes": G.number_of_nodes() if G else 0,
        "graph_edges": G.number_of_edges() if G else 0,
    }


@app.post("/api/route")
def compute_route(req: RouteRequest):
    if not _state["ready"]:
        raise HTTPException(503, "Engine is still loading. Try again shortly.")

    safest = find_safest_route(
        _state["graph"],
        req.source_lat, req.source_lng,
        req.dest_lat,   req.dest_lng,
    )
    if "error" in safest:
        raise HTTPException(404, safest["error"])

    direct = find_direct_route(
        _state["graph"],
        req.source_lat, req.source_lng,
        req.dest_lat,   req.dest_lng,
    )

    return {
        "safest_route":       safest["route"],
        "direct_route":       direct.get("route", []),
        "distance_km":        safest["distance_km"],
        "direct_distance_km": direct.get("distance_km", 0),
        "eta_minutes":        safest["eta_minutes"],
        "safety_score":       safest["safety_score"],
        "direct_safety_score": direct.get("safety_score", 0),
        "max_edge_risk":      safest["max_edge_risk"],
        "risk_segments":      safest["risk_segments"],
        "total_nodes":        safest["total_nodes"],
    }


@app.get("/api/hazards")
def get_hazards(limit: int = 50):
    if _state["df"] is None:
        raise HTTPException(503, "Data not loaded yet.")
    return {"hazards": build_hazards(_state["df"], limit)}


@app.get("/api/alerts")
def get_alerts(limit: int = 20):
    if _state["df"] is None:
        raise HTTPException(503, "Data not loaded yet.")
    return {"alerts": build_alerts(_state["df"], limit)}


@app.get("/api/risk-analysis")
def get_risk_analysis():
    if _state["df"] is None:
        raise HTTPException(503, "Data not loaded yet.")
    return compute_risk_analysis(_state["df"])


@app.post("/api/route/update")
def update_route(req: RouteRequest):
    """Re-load datasets + re-assign risks + re-compute route."""
    if not _state["ready"]:
        raise HTTPException(503, "Engine is still loading.")

    df = load_all_datasets()
    _state["df"] = df
    risk_pts = get_risk_points(df)
    _state["risk_points"] = risk_pts
    assign_risk_weights(_state["graph"], risk_pts)

    return compute_route(req)
