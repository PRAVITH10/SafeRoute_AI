// ============================================================
// Person 3 OWNS this file
// Pre-calculated routes for Bangalore demo
// Each route is an array of [lat, lng] waypoints
// ============================================================

export const CITY_CENTER = { lat: 12.9716, lng: 77.5946 };

export const START_POINT = {
  lat: 12.9352,
  lng: 77.6245,
  label: "Koramangala (Start)"
};

export const END_POINT = {
  lat: 12.9698,
  lng: 77.7499,
  label: "Whitefield (Destination)"
};

// ROUTE 1 — Normal fastest route (GREEN)
// Via MG Road + Old Madras Road — 25 min
export const ROUTE_NORMAL = [
  [12.9352, 77.6245],
  [12.9450, 77.6270],
  [12.9550, 77.6310],
  [12.9650, 77.6350],
  [12.9756, 77.6099], // MG Road / Trinity Circle  ← Alert 1 blocks HERE
  [12.9800, 77.6250],
  [12.9850, 77.6400],
  [12.9900, 77.6500],
  [12.9947, 77.6560], // Old Madras Road
  [12.9870, 77.6750],
  [12.9780, 77.6950],
  [12.9698, 77.7499], // Whitefield
];

// ROUTE 2 — After Alert 1 fires (AMBER)
// Via Indiranagar + Marathahalli, avoids MG Road — 34 min
export const ROUTE_AFTER_ALERT_1 = [
  [12.9352, 77.6245],
  [12.9400, 77.6350],
  [12.9450, 77.6400],
  [12.9500, 77.6450],
  [12.9591, 77.6500], // Indiranagar bypass
  [12.9591, 77.6974], // Marathahalli ← Alert 2 blocks Outer Ring Road near here
  [12.9650, 77.7100],
  [12.9680, 77.7300],
  [12.9698, 77.7499], // Whitefield
];

// ROUTE 3 — After Alert 2 fires (RED)
// Southern bypass via Silk Board — longest but safest — 42 min
export const ROUTE_AFTER_ALERT_2 = [
  [12.9352, 77.6245],
  [12.9300, 77.6280],
  [12.9250, 77.6250],
  [12.9173, 77.6233], // Silk Board
  [12.9100, 77.6400],
  [12.9050, 77.6600],
  [12.9100, 77.6900],
  [12.9200, 77.7100],
  [12.9350, 77.7300],
  [12.9500, 77.7450],
  [12.9698, 77.7499], // Whitefield
];

export const ALL_ROUTES = [ROUTE_NORMAL, ROUTE_AFTER_ALERT_1, ROUTE_AFTER_ALERT_2];

export const ROUTE_COLORS = {
  safe:      "#00FF88",  // Green  — all clear
  rerouting: "#FFB800",  // Amber  — one alert active
  danger:    "#FF3B3B",  // Red    — critical reroute
};

export const ROUTE_LABELS = [
  "● OPTIMAL ROUTE  —  25 MIN",
  "⚠ REROUTING ACTIVE  —  34 MIN",
  "🚨 EMERGENCY REROUTE  —  42 MIN",
];
