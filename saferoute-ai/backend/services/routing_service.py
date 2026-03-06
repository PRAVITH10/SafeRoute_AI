"""
SafeRoute AI - Routing Service
Loads the OSMnx road graph, assigns risk weights via spatial indexing (KDTree),
and runs A* pathfinding with a haversine heuristic for optimal safest routes.

FIXES APPLIED:
  - Bug 1: Weights now ALWAYS reset before applying new risks (stale weight fix)
  - Bug 2: Graph edges initialised with weight=length/1000 on first load
  - Bug 3: find_safest_route delegates to find_direct_route when no active risks
  - Bug 4: RISK_THRESHOLD added — micro-risks below 0.05 are ignored
"""

import os
import pickle
import time
from typing import List, Tuple, Dict, Any, Optional

import numpy as np
import networkx as nx
from scipy.spatial import cKDTree

try:
    import osmnx as ox
except ImportError:
    ox = None  # type: ignore

from .data_service import haversine

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
CITY            = "Bengaluru, India"
RISK_RADIUS_KM  = 0.3          # hazards within 300 m affect an edge
RISK_RADIUS_DEG = RISK_RADIUS_KM / 111.0
RISK_WEIGHT     = 5.0          # km-equivalent penalty per unit of normalised risk
                               # raised from 2.0 → 5.0 so critical roads are
                               # strongly avoided, not just slightly penalised

# FIX 4: Ignore risks below this threshold — prevents invisible micro-reroutes
# from distant incidents bleeding into nearby-but-safe edges.
RISK_THRESHOLD  = 0.05         # 5% of max risk = effectively zero

CACHE_DIR    = os.path.join(os.path.dirname(__file__), "..", "cache")
GRAPH_CACHE  = os.path.join(CACHE_DIR, "bangalore_graph.pkl")

_graph: Optional[nx.MultiDiGraph] = None

# FIX 1 (support): Track how many risk points are currently active.
# find_safest_route reads this to decide whether rerouting is needed at all.
_active_risk_count: int = 0


def _ensure_cache_dir():
    os.makedirs(CACHE_DIR, exist_ok=True)


# ---------------------------------------------------------------------------
# Graph loading  (downloads once, then uses disk cache)
# ---------------------------------------------------------------------------

def load_graph() -> nx.MultiDiGraph:
    global _graph
    if _graph is not None:
        return _graph

    _ensure_cache_dir()

    if os.path.exists(GRAPH_CACHE):
        print("[routing] Loading cached road network ...")
        with open(GRAPH_CACHE, "rb") as f:
            _graph = pickle.load(f)
        print(f"[routing] Graph loaded — {_graph.number_of_nodes()} nodes, "
              f"{_graph.number_of_edges()} edges")
    else:
        if ox is None:
            raise RuntimeError("osmnx is not installed. Run: pip install osmnx")

        print("[routing] Downloading road network for Bengaluru (~1 min first time) ...")
        t0 = time.time()
        _graph = ox.graph_from_place(CITY, network_type="drive")
        print(f"[routing] Downloaded in {time.time() - t0:.1f}s — "
              f"{_graph.number_of_nodes()} nodes, {_graph.number_of_edges()} edges")

        with open(GRAPH_CACHE, "wb") as f:
            pickle.dump(_graph, f)
        print("[routing] Graph cached to disk.")

    # FIX 2: Initialise weight on every edge RIGHT NOW so A* always has a
    # valid numeric weight even before assign_risk_weights is ever called.
    # weight = length in km, risk = 0.  (length is in metres in OSMnx data)
    for _, _, data in _graph.edges(data=True):
        data["weight"] = data.get("length", 100) / 1000
        data["risk"]   = 0.0

    return _graph


# ---------------------------------------------------------------------------
# Risk assignment - O(N log H) via scipy cKDTree
# ---------------------------------------------------------------------------

def assign_risk_weights(
    G: nx.MultiDiGraph,
    risk_points: List[Tuple[float, float, int, str]],
) -> nx.MultiDiGraph:
    """
    Assign risk-aware weight to every edge.
    weight = base_distance_km + risk_penalty

    MUST be called on every route request — even when risk_points is empty —
    so that stale weights from previous incidents are always cleared.
    """
    global _active_risk_count
    _active_risk_count = len(risk_points)

    t0 = time.time()
    print(f"[routing] Assigning risks from {len(risk_points)} hazard point(s) "
          f"(radius {RISK_RADIUS_KM} km) ...")

    # FIX 1 + FIX 2: ALWAYS reset ALL edge weights first.
    # This clears any stale weights left over from a previous incident,
    # regardless of whether risk_points is empty or not.
    for _, _, data in G.edges(data=True):
        data["risk"]   = 0.0
        data["weight"] = data.get("length", 100) / 1000

    # --- fast exit when no hazards are active ----------------------------
    if not risk_points:
        print(f"[routing] No active risk points — all weights reset "
              f"in {time.time() - t0:.3f}s")
        return G

    # --- 1. Build KDTree of hazard positions ----------------------------
    rp_coords = np.array([[float(r[0]), float(r[1])] for r in risk_points])
    rp_risks  = np.array([float(r[2]) / 10.0 for r in risk_points])  # normalise 0-1
    tree      = cKDTree(rp_coords)

    # --- 2. Batch-query every node ----------------------------------------
    nodes_list  = list(G.nodes(data=True))
    node_coords = np.array([[nd["y"], nd["x"]] for _, nd in nodes_list])
    node_ids    = [nid for nid, _ in nodes_list]

    hits = tree.query_ball_point(node_coords, r=RISK_RADIUS_DEG)

    node_risk: Dict[int, float] = {}
    for idx, nearby in enumerate(hits):
        if nearby:
            dists   = np.linalg.norm(node_coords[idx] - rp_coords[nearby], axis=1)
            weights = rp_risks[nearby] * np.clip(
                1.0 - dists / RISK_RADIUS_DEG, 0, 1
            )
            raw_risk = float(weights.max())

            # FIX 4: Clamp micro-risks to zero so distant incidents don't
            # cause invisible reroutes on roads that are actually safe.
            node_risk[node_ids[idx]] = raw_risk if raw_risk >= RISK_THRESHOLD else 0.0
        else:
            node_risk[node_ids[idx]] = 0.0

    # --- 3. Apply to edges -----------------------------------------------
    risky_edges = 0
    for u, v, data in G.edges(data=True):
        r        = max(node_risk.get(u, 0.0), node_risk.get(v, 0.0))
        base_km  = data.get("length", 100) / 1000
        data["risk"]   = round(r, 4)
        data["weight"] = base_km + (r * RISK_WEIGHT)
        if r > 0:
            risky_edges += 1

    total_edges = G.number_of_edges()
    print(f"[routing] Done in {time.time() - t0:.2f}s — "
          f"{risky_edges}/{total_edges} risky edges "
          f"({100 * risky_edges / max(total_edges, 1):.1f}%)")
    return G


# ---------------------------------------------------------------------------
# A* Pathfinding - with haversine admissible heuristic
# ---------------------------------------------------------------------------

def _heuristic(u: int, v: int, G: nx.MultiDiGraph) -> float:
    """Straight-line haversine distance in km (admissible and consistent)."""
    return haversine(
        G.nodes[u]["y"], G.nodes[u]["x"],
        G.nodes[v]["y"], G.nodes[v]["x"],
    )


def find_safest_route(
    G: nx.MultiDiGraph,
    start_lat: float, start_lng: float,
    end_lat: float,   end_lng: float,
) -> Dict[str, Any]:
    """
    FIX 3: When no active risk points exist, delegate directly to
    find_direct_route so the two functions always return the SAME path
    on a clear map.  A* is only engaged when real risks are present.
    """
    if ox is None:
        return {"error": "osmnx not installed"}

    # FIX 3: No active risks → return the plain fastest route unchanged.
    # This guarantees find_safest_route == find_direct_route on a clear map.
    if _active_risk_count == 0:
        print("[routing] No active risks — returning direct route (no reroute needed)")
        direct = find_direct_route(G, start_lat, start_lng, end_lat, end_lng)
        # Tag it so the frontend knows no rerouting occurred
        direct["rerouted"]    = False
        direct["risk_segments"] = []
        direct["max_edge_risk"] = 0.0
        if "eta_minutes" not in direct:
            km = direct.get("distance_km", 0)
            direct["eta_minutes"] = max(1, round((km / 25) * 60 * 1.3))
        return direct

    # ---- Active risks present — run A* on risk-weighted graph -----------
    orig = ox.distance.nearest_nodes(G, start_lng, start_lat)
    dest = ox.distance.nearest_nodes(G, end_lng,   end_lat)

    try:
        route_nodes = nx.astar_path(
            G, orig, dest,
            heuristic=lambda u, v: _heuristic(u, v, G),
            weight="weight",
        )
    except nx.NetworkXNoPath:
        return {"error": "No path found between these locations."}

    # --- collect stats ---------------------------------------------------
    route_coords:  List[List[float]]   = []
    risk_segments: List[Dict[str, Any]] = []
    total_km     = 0.0
    max_edge_risk = 0.0
    safe_segments = 0
    total_segments = 0

    for i in range(len(route_nodes) - 1):
        u, v  = route_nodes[i], route_nodes[i + 1]
        ed    = G.edges[u, v, 0]
        seg_km = ed.get("length", 0) / 1000
        total_km   += seg_km
        er          = ed.get("risk", 0.0)
        max_edge_risk = max(max_edge_risk, er)
        total_segments += 1

        if er > 0:
            risk_segments.append({
                "from": [G.nodes[u]["y"], G.nodes[u]["x"]],
                "to":   [G.nodes[v]["y"], G.nodes[v]["x"]],
                "risk": er,
            })
        else:
            safe_segments += 1

    for n in route_nodes:
        route_coords.append([G.nodes[n]["y"], G.nodes[n]["x"]])

    safety_score = int((safe_segments / max(total_segments, 1)) * 100)
    eta_minutes  = max(1, round((total_km / 25) * 60 * 1.3))

    return {
        "route":         route_coords,
        "distance_km":   round(total_km, 2),
        "eta_minutes":   eta_minutes,
        "safety_score":  safety_score,
        "max_edge_risk": round(max_edge_risk, 4),
        "risk_segments": risk_segments,
        "total_nodes":   len(route_nodes),
        "rerouted":      True,   # tells frontend a reroute actually happened
    }


def find_direct_route(
    G: nx.MultiDiGraph,
    start_lat: float, start_lng: float,
    end_lat: float,   end_lng: float,
) -> Dict[str, Any]:
    """
    Shortest-distance route using raw OSMnx edge lengths (ignores risk).
    Used for the 'standard maps' comparison panel.
    """
    if ox is None:
        return {"route": []}

    orig = ox.distance.nearest_nodes(G, start_lng, start_lat)
    dest = ox.distance.nearest_nodes(G, end_lng,   end_lat)

    try:
        # weight="length" uses raw metres — always available on OSMnx edges
        route_nodes = nx.shortest_path(G, orig, dest, weight="length")
    except nx.NetworkXNoPath:
        return {"route": []}

    route_coords = [[G.nodes[n]["y"], G.nodes[n]["x"]] for n in route_nodes]

    total_km = sum(
        G.edges[route_nodes[i], route_nodes[i + 1], 0].get("length", 0) / 1000
        for i in range(len(route_nodes) - 1)
    )

    total_segments = len(route_nodes) - 1
    safe_segments  = sum(
        1 for i in range(total_segments)
        if G.edges[route_nodes[i], route_nodes[i + 1], 0].get("risk", 0.0) == 0
    )
    safety_score = int((safe_segments / max(total_segments, 1)) * 100)
    eta_minutes  = max(1, round((total_km / 25) * 60 * 1.3))

    return {
        "route":        route_coords,
        "distance_km":  round(total_km, 2),
        "safety_score": safety_score,
        "eta_minutes":  eta_minutes,
        "rerouted":     False,
    }