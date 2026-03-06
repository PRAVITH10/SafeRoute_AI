# 🛡️ SafeRoute AI

**Real-time hazard-aware routing for Bengaluru, powered by AI**

SafeRoute AI closes the gap between traditional navigation and ground reality during emergencies. While conventional maps optimize for traffic, SafeRoute AI ingests real-time hazard data — fires, floods, accidents, storms, crowd surges, and heavy rainfall — to reroute drivers around danger zones before they reach them.

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115.0-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?logo=leaflet)](https://leafletjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)](https://www.typescriptlang.org/)

---

## 🎯 Problem Statement

During the 2023 Lahaina wildfires in Maui, traditional navigation systems directed people toward fire zones. Why? Because empty roads appeared "traffic-free" — the algorithms couldn't distinguish between clear roads and roads empty due to evacuation.

**Climate disasters are accelerating.** Flash floods, wildfires, urban flooding, and infrastructure failures move faster than official alert systems. SafeRoute AI turns real-time hazard data into safe navigation.

---

## ✨ Key Features

- **🗺️ Hazard-Aware Routing** — A\* pathfinding over the OSMnx road graph with risk-weighted edges avoids danger zones automatically
- **📊 Multi-Source Hazard Data** — Ingests 7 real-time datasets: fires, floods, accidents, storms, crowds, rainfall, and landslides
- **🔄 Dynamic Risk Weights** — KDTree spatial indexing assigns risk penalties to road segments within 300 m of any hazard
- **📍 Interactive Map** — Leaflet-based map shows safest vs. direct routes with color-coded risk segments
- **⚡ Live Alerts Feed** — Real-time alert cards with severity levels and hazard types
- **📈 Risk Analysis Dashboard** — Overall safety scores, category breakdowns, and trend indicators
- **🎨 Modern UI** — Tailwind CSS + Radix UI components with a mobile-first device-frame design
- **🔐 Login Flow** — Login / Sign Up / Create Account pages with route protection

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      SAFEROUTE AI SYSTEM                     │
└──────────────────────────────────────────────────────────────┘

  ┌──────────────────┐
  │  CSV Datasets    │   fires, floods, accidents, storms,
  │  (7 sources)     │   crowds, rainfall, landslides
  └────────┬─────────┘
           ▼
  ┌──────────────────────────┐
  │     FastAPI Backend      │
  │  ┌────────────────────┐  │
  │  │  Data Service      │  │ ◀── pandas loading + risk scoring
  │  │  (data_service.py) │  │
  │  └────────────────────┘  │
  │  ┌────────────────────┐  │
  │  │  Routing Service   │  │ ◀── OSMnx graph + A* + KDTree
  │  │  (routing_service) │  │
  │  └────────────────────┘  │
  └────────────┬─────────────┘
               │ REST API
               ▼
  ┌──────────────────────────┐
  │   React + Vite Frontend  │
  │  ┌────────────────────┐  │
  │  │  MapView (Leaflet) │  │
  │  └────────────────────┘  │
  │  ┌────────────────────┐  │
  │  │  Live Alerts Panel │  │
  │  └────────────────────┘  │
  │  ┌────────────────────┐  │
  │  │  Risk Analysis     │  │
  │  └────────────────────┘  │
  │  ┌────────────────────┐  │
  │  │  Route Results     │  │
  │  └────────────────────┘  │
  └──────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.9+**
- **Node.js 18+** & npm
- ~1 GB disk space (for the Bengaluru road graph cache)

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/SafeRoute_AI.git
cd SafeRoute_AI/saferoute-ai
```

### 2️⃣ Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Linux/macOS
# .\venv\Scripts\Activate.ps1   # Windows PowerShell

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload
```

> The first launch downloads the Bengaluru road network via OSMnx (~1 min). Subsequent starts use the disk cache at `backend/cache/bangalore_graph.pkl`.

Backend runs at **http://localhost:8000**

### 3️⃣ Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at **http://localhost:5173**

---

## 📖 API Documentation

### Base URL

```
http://localhost:8000/api
```

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/health` | Server health check (ready / loading / error) |
| `GET`  | `/api/status` | Detailed status: data points, risk points, graph nodes/edges |
| `POST` | `/api/route` | Compute safest + direct route between two coordinates |
| `GET`  | `/api/hazards?limit=50` | Fetch active hazard markers for the map |
| `GET`  | `/api/alerts?limit=20` | Fetch live alert cards |
| `GET`  | `/api/risk-analysis` | Overall safety score, category metrics, hazard counts |
| `POST` | `/api/route/update` | Reload datasets, recalculate risk weights, and reroute |

### Example — Compute Route

**`POST /api/route`**

```json
{
  "source_lat": 12.9352,
  "source_lng": 77.6245,
  "dest_lat": 12.9698,
  "dest_lng": 77.7500
}
```

**Response:**

```json
{
  "safest_route": [[12.935, 77.624], [12.940, 77.630]],
  "direct_route": [[12.935, 77.624], [12.938, 77.628]],
  "distance_km": 14.2,
  "direct_distance_km": 12.8,
  "eta_minutes": 28,
  "safety_score": 87.5,
  "direct_safety_score": 62.3,
  "max_edge_risk": 0.45,
  "risk_segments": [],
  "total_nodes": 312
}
```

---

## 🛠️ Technology Stack

### Backend

| Technology | Purpose |
|------------|---------|
| **FastAPI** | High-performance async Python web framework |
| **OSMnx** | Downloads & caches the OpenStreetMap road graph |
| **NetworkX** | A\* pathfinding with custom risk-weighted edges |
| **scikit-learn / SciPy** | KDTree spatial indexing for hazard proximity |
| **pandas** | CSV dataset loading and risk scoring |
| **Pydantic** | Request/response validation |
| **Uvicorn** | ASGI server |

### Frontend

| Technology | Purpose |
|------------|---------|
| **React 19** | Component-based UI with hooks |
| **TypeScript** | Type-safe development |
| **Vite 6** | Lightning-fast HMR and build |
| **Tailwind CSS 4** | Utility-first styling with custom theme |
| **Leaflet + React-Leaflet** | Interactive map with route polylines |
| **Radix UI** | Accessible, unstyled UI primitives |
| **Recharts** | Data visualization for risk analysis |
| **React Router 7** | Client-side routing (Login → Location → Results) |
| **Lucide React** | Icon library |

---

## 📂 Project Structure

```
saferoute-ai/
├── backend/
│   ├── main.py                    # FastAPI app + endpoints
│   ├── requirements.txt           # Python dependencies
│   ├── cache/                     # Cached road graph (.pkl)
│   └── services/
│       ├── data_service.py        # CSV loading, risk scoring, hazard/alert builders
│       └── routing_service.py     # OSMnx graph, KDTree risk weights, A* routing
├── frontend/
│   ├── index.html                 # HTML entry point
│   ├── package.json               # npm dependencies
│   ├── tsconfig.json              # TypeScript config
│   ├── vite.config.ts             # Vite + Tailwind CSS plugin
│   ├── styles/
│   │   ├── fonts.css              # Custom font imports
│   │   ├── index.css              # Global styles
│   │   ├── tailwind.css           # Tailwind directives
│   │   └── theme.css              # CSS variables and theming
│   └── app/
│       ├── App.tsx                # Router: Login → Location → Results
│       ├── main.tsx               # React entry point
│       ├── components/
│       │   ├── MapView.tsx        # Leaflet map with route overlays
│       │   ├── HomeMapScreen.tsx  # Home map with hazard markers
│       │   ├── LiveAlertsPanel.tsx # Real-time alert cards
│       │   ├── AlertsPanelScreen.tsx # Alerts overview screen
│       │   ├── RiskAnalysisPanel.tsx # Safety metrics dashboard
│       │   ├── RouteResultsScreen.tsx # Route comparison view
│       │   ├── DeviceFrame.tsx    # Mobile device frame wrapper
│       │   ├── ui/               # Radix-based reusable UI components
│       │   └── figma/            # Design reference components
│       ├── pages/
│       │   ├── LoginPage.tsx      # Login / Sign Up / Create Account
│       │   ├── LocationPage.tsx   # Source & destination selection
│       │   └── RouteResultsPage.tsx # Map + route results
│       └── services/
│           └── api.ts             # Backend API client (typed)
├── data/
│   ├── accidents_bengaluru.csv
│   ├── crowded_bengaluru.csv
│   ├── fire_bengaluru.csv
│   ├── floods_bengaluru.csv
│   ├── landslides_bengaluru.csv
│   ├── rainfall_bengaluru.csv
│   └── storms_bengaluru.csv
└── docs/
    └── DEMO_SCRIPT.md             # 3-minute presentation guide
```

---

## 🎮 Demo Mode

SafeRoute AI ships with 20 pre-configured Bengaluru locations for quick demos:

1. **Start both backend and frontend**
2. **Login** on the landing page
3. **Select source & destination** from the dropdown (e.g., Koramangala → Whitefield)
4. **View the results** — safest route (green) vs. direct route (red) on the map
5. **Check the alerts panel** for active hazard warnings
6. **Review risk analysis** for safety scores and category breakdowns

See [`docs/DEMO_SCRIPT.md`](saferoute-ai/docs/DEMO_SCRIPT.md) for the full 3-minute presentation script.

---

## 🎯 Use Cases

- **Emergency Services** — Rapid rerouting during natural disasters
- **Delivery Fleets** — Avoid disrupted routes in real-time
- **Public Transit** — Dynamic route adjustments for buses
- **Ride-sharing** — Protect drivers from entering danger zones
- **Commuters** — Safer daily navigation through hazard-prone areas

---

## 🚧 Roadmap

- [ ] Live social media feed integration (Twitter/X API)
- [ ] Multi-source alert aggregation (police scanners, emergency broadcasts)
- [ ] WebSocket support for instant push notifications
- [ ] Mobile app (React Native)
- [ ] User-submitted reports with photo verification
- [ ] Historical disaster data analysis and heatmaps
- [ ] Multi-city support with automatic geocoding
- [ ] Route confidence scoring

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **OpenStreetMap** contributors for road network data
- **OSMnx** by Geoff Boeing for graph extraction
- **Leaflet** for the interactive mapping library
- Inspired by real-world incidents where better routing could have saved lives

---

<div align="center">

**🌍 Making navigation safer, one route at a time.**

</div>