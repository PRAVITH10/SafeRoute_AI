/**
 * SafeRoute AI — API Service
 * Connects the React frontend to the FastAPI backend.
 */

const API_BASE = "http://localhost:8000/api";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RouteResponse {
  safest_route: [number, number][];
  direct_route: [number, number][];
  distance_km: number;
  direct_distance_km: number;
  eta_minutes: number;
  safety_score: number;
  direct_safety_score: number;
  max_edge_risk: number;
  risk_segments: { from: [number, number]; to: [number, number]; risk: number }[];
  total_nodes: number;
}

export interface Hazard {
  id: string;
  type: "fire" | "flood" | "protest" | "construction" | "blocked";
  lat: number;
  lng: number;
  severity: "low" | "medium" | "high";
  title: string;
  location: string;
  hazard_type: string;
}

export interface Alert {
  id: string;
  type: "fire" | "flood" | "protest" | "construction" | "blocked";
  severity: "low" | "medium" | "high";
  title: string;
  location: string;
  time: string;
  distance: string;
}

export interface RiskMetric {
  category: string;
  score: number;
  status: "safe" | "warning" | "danger";
  trend: "up" | "down" | "stable";
}

export interface RiskAnalysis {
  overall_safety: number;
  metrics: RiskMetric[];
  hazard_counts: { high: number; medium: number; low: number };
}

export interface HealthStatus {
  status: string;
  ready: boolean;
  loading: boolean;
  error: string | null;
}

// ---------------------------------------------------------------------------
// Fetch helper
// ---------------------------------------------------------------------------

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(body.detail || `API error ${res.status}`);
  }
  return res.json();
}

// ---------------------------------------------------------------------------
// API calls
// ---------------------------------------------------------------------------

export function getHealth(): Promise<HealthStatus> {
  return fetchJSON(`${API_BASE}/health`);
}

export function getRoute(
  sourceLat: number, sourceLng: number,
  destLat: number,   destLng: number,
): Promise<RouteResponse> {
  return fetchJSON(`${API_BASE}/route`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      source_lat: sourceLat, source_lng: sourceLng,
      dest_lat: destLat,     dest_lng: destLng,
    }),
  });
}

export async function getHazards(limit = 50): Promise<Hazard[]> {
  const d = await fetchJSON<{ hazards: Hazard[] }>(`${API_BASE}/hazards?limit=${limit}`);
  return d.hazards;
}

export async function getAlerts(limit = 20): Promise<Alert[]> {
  const d = await fetchJSON<{ alerts: Alert[] }>(`${API_BASE}/alerts?limit=${limit}`);
  return d.alerts;
}

export function getRiskAnalysis(): Promise<RiskAnalysis> {
  return fetchJSON(`${API_BASE}/risk-analysis`);
}

export function updateRoute(
  sourceLat: number, sourceLng: number,
  destLat: number,   destLng: number,
): Promise<RouteResponse> {
  return fetchJSON(`${API_BASE}/route/update`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      source_lat: sourceLat, source_lng: sourceLng,
      dest_lat: destLat,     dest_lng: destLng,
    }),
  });
}
