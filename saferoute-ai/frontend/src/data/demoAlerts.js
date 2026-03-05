// ============================================================
// Person 4 OWNS this file
// The 3 demo alerts used during the live presentation
// Edit the text here to make them more dramatic if needed
// ============================================================

export const DEMO_ALERTS = [
  {
    id: 1,
    buttonLabel: "🌉  Alert 1 — Bridge Collapse",
    description: "MG Road, Trinity Circle",
    text: "URGENT: Bridge on MG Road just collapsed near Trinity Circle — cars falling, complete blockage, DO NOT come this way!!",
    source: "Twitter @BangaloreTraffic",
    expectedSeverity: "critical",
    routeAfter: 1,
  },
  {
    id: 2,
    buttonLabel: "🔥  Alert 2 — Wildfire on Highway",
    description: "Outer Ring Road, Marathahalli",
    text: "Fire has jumped across Outer Ring Road near Marathahalli, spreading extremely fast, road completely cut off, turn back NOW",
    source: "Facebook — Bangalore Emergency Group",
    expectedSeverity: "critical",
    routeAfter: 2,
  },
  {
    id: 3,
    buttonLabel: "🌊  Alert 3 — Flash Flood",
    description: "Silk Board Underpass",
    text: "Silk Board underpass completely flooded, water up to car windows, 3 vehicles stranded, police asking everyone to avoid immediately",
    source: "Instagram @bangalorenews",
    expectedSeverity: "high",
    routeAfter: 2,
  },
];
