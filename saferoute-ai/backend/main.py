from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

from routes.alerts import router as alerts_router

app = FastAPI(
    title="SafeRoute AI API",
    description="Real-time disaster routing intelligence",
    version="1.0.0"
)

# CORS — allows React frontend to talk to this server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(alerts_router, prefix="/api")

@app.get("/api/health")
def health_check():
    return {"status": "SafeRoute AI is running", "version": "1.0.0"}
