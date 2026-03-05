# 🛡️ SafeRoute AI

**Real-time disaster routing intelligence powered by AI**

SafeRoute AI closes the gap between traditional navigation systems and ground reality during emergencies. While conventional maps optimize for traffic, SafeRoute AI monitors social media, emergency broadcasts, and real-time reports to detect disasters as they unfold—rerouting drivers before they reach danger zones.

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react)](https://reactjs.org/)
[![Anthropic Claude](https://img.shields.io/badge/Claude-Sonnet_4-8B5CF6?logo=anthropic)](https://www.anthropic.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?logo=leaflet)](https://leafletjs.com/)

---

## 🎯 Problem Statement

During the 2023 Lahaina wildfires in Maui, traditional navigation systems directed people toward fire zones. Why? Because empty roads appeared "traffic-free"—the algorithms couldn't distinguish between clear roads and roads empty due to evacuation.

**Climate disasters are accelerating.** Flash floods, wildfires, urban flooding, and infrastructure failures move faster than official alert systems. People on the ground post in real-time—we turn that signal into safe navigation.

---

## ✨ Key Features

- **🤖 AI-Powered Alert Parsing**: Uses Claude (Anthropic) to extract structured disaster data from unstructured social media posts
- **📍 Real-time Geocoding**: Converts location names to coordinates for precise mapping
- **🗺️ Interactive Map View**: Visualizes disaster zones and dynamic route adjustments using Leaflet
- **⚡ Live Alert Feed**: Real-time polling mechanism displays active alerts as they're detected
- **🎮 Demo Simulation**: Pre-built disaster scenarios for presentations and testing
- **🔄 Automatic Rerouting**: Instantly recalculates safe routes when new threats are detected
- **🎨 Modern UI**: Clean, responsive interface with severity-based color coding

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      SAFEROUTE AI SYSTEM                     │
└─────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐
│  Social Media    │         │  Emergency       │
│  Posts/Alerts    │────────▶│  Scanner         │
└──────────────────┘         └──────────────────┘
                                      │
                                      ▼
                          ┌──────────────────────┐
                          │   FastAPI Backend    │
                          │  ┌────────────────┐  │
                          │  │  LLM Parser    │  │◀─── Claude API
                          │  │  (Claude)      │  │
                          │  └────────────────┘  │
                          │  ┌────────────────┐  │
                          │  │  Geocoder      │  │
                          │  └────────────────┘  │
                          │  ┌────────────────┐  │
                          │  │  Alert Store   │  │
                          │  └────────────────┘  │
                          └──────────────────────┘
                                      │
                                      ▼ REST API
                          ┌──────────────────────┐
                          │   React Frontend     │
                          │  ┌────────────────┐  │
                          │  │  Map View      │  │
                          │  │  (Leaflet)     │  │
                          │  └────────────────┘  │
                          │  ┌────────────────┐  │
                          │  │  Alert Feed    │  │
                          │  └────────────────┘  │
                          │  ┌────────────────┐  │
                          │  │  Simulation    │  │
                          │  └────────────────┘  │
                          └──────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.9+**
- **Node.js 16+** & npm
- **Anthropic API Key** ([Get one here](https://console.anthropic.com/))

### 1️⃣ Clone the Repository

```powershell
git clone https://github.com/yourusername/SafeRoute_AI.git
cd SafeRoute_AI\saferoute-ai
```

### 2️⃣ Backend Setup

```powershell
cd backend

# Create virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Configure environment
# Create .env file with:
# ANTHROPIC_API_KEY=your_api_key_here

# Start the server
uvicorn main:app --reload
```

Backend will run at **http://localhost:8000**

### 3️⃣ Frontend Setup

```powershell
cd ..\frontend

# Install dependencies
npm install

# Start React app
npm start
```

Frontend will run at **http://localhost:3000**

---

## 📖 API Documentation

### Base URL
```
http://localhost:8000/api
```

### Endpoints

#### `POST /api/parse-alert`
Parse raw text and create a structured alert with coordinates.

**Request Body:**
```json
{
  "text": "URGENT: Bridge collapse on MG Road near Trinity Circle!",
  "source": "Twitter @BangaloreTraffic"
}
```

**Response:**
```json
{
  "id": 1709123456789,
  "event_type": "collapse",
  "location": "MG Road",
  "severity": "critical",
  "radius_km": 0.8,
  "confidence": 0.95,
  "lat": 12.9756,
  "lng": 77.6099,
  "original_text": "URGENT: Bridge collapse...",
  "source": "Twitter @BangaloreTraffic"
}
```

#### `POST /api/simulate`
Trigger a pre-built demo alert (1, 2, or 3).

**Request Body:**
```json
{
  "alert_id": 1
}
```

#### `GET /api/active-alerts`
Fetch all currently active disaster alerts.

**Response:**
```json
[
  {
    "id": 1709123456789,
    "event_type": "fire",
    "location": "Outer Ring Road",
    "severity": "critical",
    "lat": 12.9352,
    "lng": 77.6245
  }
]
```

#### `POST /api/clear-alerts`
Reset all alerts (useful for demos).

---

## 🎮 Demo Mode

SafeRoute AI includes a built-in simulation panel for presentations:

1. **Start both backend and frontend**
2. **Click "RESET DEMO"** to clear all alerts and reset the route
3. **Click Alert Buttons** (1, 2, 3) to simulate disasters:
   - **Alert 1**: Bridge collapse on MG Road
   - **Alert 2**: Wildfire crossing Outer Ring Road
   - **Alert 3**: Flash flood at Silk Board underpass

Watch the map automatically reroute around danger zones in real-time!

See [`docs/DEMO_SCRIPT.md`](saferoute-ai/docs/DEMO_SCRIPT.md) for the full presentation script.

---

## 🛠️ Technology Stack

### Backend
- **FastAPI** — High-performance Python web framework
- **Anthropic Claude Sonnet 4** — LLM for natural language parsing
- **Pydantic** — Data validation and serialization
- **Uvicorn** — ASGI server
- **Python-dotenv** — Environment configuration

### Frontend
- **React 18** — Component-based UI
- **Leaflet + React-Leaflet** — Interactive mapping
- **Axios** — HTTP client
- **CSS3** — Modern styling with animations

---

## 📂 Project Structure

```
saferoute-ai/
├── backend/
│   ├── main.py                 # FastAPI app entry point
│   ├── requirements.txt        # Python dependencies
│   ├── routes/
│   │   ├── __init__.py
│   │   └── alerts.py           # Alert endpoints
│   ├── services/
│   │   ├── __init__.py
│   │   ├── llm_parser.py       # Claude integration
│   │   └── geocoder.py         # Location to coordinates
│   └── models/
│       ├── __init__.py
│       └── alert.py            # Pydantic schemas
├── frontend/
│   ├── package.json
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.jsx             # Main React component
│       ├── index.js            # React entry point
│       ├── components/
│       │   ├── AlertFeed.jsx   # Live alert cards
│       │   ├── Header.jsx      # Top navigation
│       │   ├── MapView.jsx     # Leaflet map
│       │   └── SimulatePanel.jsx # Demo controls
│       ├── data/
│       │   ├── demoAlerts.js   # Pre-built scenarios
│       │   └── routes.js       # Route polylines
│       ├── styles/
│       │   └── global.css      # App-wide styles
│       └── utils/
│           └── api.js          # Backend API calls
└── docs/
    └── DEMO_SCRIPT.md          # Presentation guide
```

---

## 🔧 Configuration

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```env
ANTHROPIC_API_KEY=your_api_key_here
```

### Adding New Locations

Edit `backend/services/geocoder.py` to add locations for your demo area:

```python
LOCATION_MAP = {
    "your location name": (latitude, longitude),
    # Example:
    "times square": (40.7580, -73.9855),
}
```

---

## 🎯 Use Cases

- **Emergency Services**: Rapid rerouting during natural disasters
- **Delivery Fleets**: Avoid disrupted routes in real-time
- **Public Transit**: Dynamic route adjustments for buses
- **Ride-sharing**: Protect drivers from entering danger zones
- **Event Planning**: Navigate around protests, closures, fires

---

## 🚧 Roadmap

- [ ] Integration with Twitter/X API for live feeds
- [ ] Multi-source alert aggregation (police scanners, emergency broadcasts)
- [ ] Mobile app (React Native)
- [ ] User-submitted reports with photo verification
- [ ] Historical disaster data analysis
- [ ] Multi-city support with automatic geocoding
- [ ] WebSocket support for instant push notifications
- [ ] Route confidence scoring

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

Built with ❤️ by the SafeRoute AI team for creating safer navigation in emergency situations.

---

## 🙏 Acknowledgments

- **Anthropic** for Claude API access
- **OpenStreetMap** contributors for map data
- **Leaflet** for the mapping library
- Inspired by real-world incidents where better routing could have saved lives

---

## 📞 Contact

For questions, suggestions, or collaborations:

- **GitHub Issues**: [Report bugs or request features](https://github.com/yourusername/SafeRoute_AI/issues)
- **Email**: your.email@example.com

---

<div align="center">

**🌍 Making navigation safer, one route at a time.**

[Demo](https://yourdemo.com) • [Documentation](https://docs.saferoute.ai) • [Report Bug](https://github.com/yourusername/SafeRoute_AI/issues)

</div>