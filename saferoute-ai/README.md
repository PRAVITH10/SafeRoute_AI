# 🚨 SafeRoute AI
> Dynamic routing that keeps you alive when standard maps fail.

## Team Roles
| Person | Role | Folder |
|--------|------|--------|
| Person 1 | Frontend / UI | `frontend/src/components` |
| Person 2 | Backend / AI | `backend/` |
| Person 3 | Map & Routing | `frontend/src/hooks` + `frontend/src/utils` |
| Person 4 | Demo & Slides | `docs/` |

## Quick Start

### Backend (Person 2)
```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env       # Add your ANTHROPIC_API_KEY
uvicorn main:app --reload --port 8000
```

### Frontend (Person 1 & 3)
```bash
cd frontend
npm install
npm start
```

## API Endpoints
- `POST /api/parse-alert` — Send disaster text, get back structured JSON
- `POST /api/simulate-alert` — Fire a pre-built demo alert
- `GET  /api/alerts` — Get all active alerts
- `GET  /api/health` — Check server is running
