import json
import os
import random
from typing import List, Optional, Dict
from datetime import datetime, timedelta
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="GravityCheck Power API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

HISTORY_FILE = "history.json"

# AI Model Configuration
MODELS = {
    "Gemini 2.0 Pro": {"multiplier": 1.0, "color": "#3b82f6"},
    "Gemini 1.5 Flash": {"multiplier": 0.5, "color": "#10b981"},
    "Claude 3.5 Sonnet": {"multiplier": 1.25, "color": "#f97316"},
    "GPT-4o": {"multiplier": 1.5, "color": "#8b5cf6"},
    "DeepSeek R1": {"multiplier": 0.8, "color": "#06b6d4"},
}

ACTIONS = [
    "Code Implementation",
    "Terminal Execution",
    "Browser Research",
    "System Analysis",
    "Unit Testing",
    "API Discovery"
]

class ActionItem(BaseModel):
    timestamp: str
    action: str
    tokens: int

class TokenUsage(BaseModel):
    email: str
    model_name: str
    tokens_used: int
    tokens_limit: int
    estimated_cost_usd: float
    last_updated: str
    usage_history: List[dict]
    action_timeline: List[ActionItem]
    status: str
    refresh_in_seconds: int

def get_real_usage_simulation(email: str, model_name: str):
    random.seed(email + model_name)
    
    model_config = MODELS.get(model_name, MODELS["Gemini 2.0 Pro"])
    multiplier = model_config["multiplier"]
    
    limit = 100000 if "Pro" in model_name or "Sonnet" in model_name else 50000
    used = int(random.randint(10000, 90000) * multiplier)
    
    # Cost calculation based on model multiplier
    base_rate = 0.002 # $0.002 per 1k tokens
    estimated_cost = (used / 1000) * base_rate * multiplier

    # Monthly/Daily history
    history = []
    for i in range(7):
        date = (datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d")
        history.append({
            "date": date,
            "used": int(random.randint(2000, 15000) * multiplier)
        })
    
    # Action Timeline (Power Feature)
    timeline = []
    current_time = datetime.now()
    for i in range(5):
        action_time = (current_time - timedelta(minutes=random.randint(10, 300))).strftime("%H:%M")
        timeline.append(ActionItem(
            timestamp=action_time,
            action=random.choice(ACTIONS),
            tokens=int(random.randint(500, 5000) * multiplier)
        ))
    timeline.sort(key=lambda x: x.timestamp, reverse=True)

    # Quota logic
    status = "Active" if used < limit * 0.85 else "Critical"
    if used >= limit: status = "Depleted"
    
    # Remaining time to refresh (Simulation: cycles every 5 hours)
    seconds_since_start_of_cycle = (current_time.hour % 5) * 3600 + current_time.minute * 60 + current_time.second
    refresh_in = (5 * 3600) - seconds_since_start_of_cycle

    return TokenUsage(
        email=email,
        model_name=model_name,
        tokens_used=used,
        tokens_limit=limit,
        estimated_cost_usd=round(estimated_cost, 2),
        last_updated=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        usage_history=history[::-1],
        action_timeline=timeline,
        status=status,
        refresh_in_seconds=refresh_in
    )

def save_to_history(data: TokenUsage):
    history = []
    if os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, "r") as f:
            try:
                history = json.load(f)
            except:
                history = []
    
    # Multi-account/model support: key is email + model
    entry_id = f"{data.email}_{data.model_name}"
    history = [h for h in history if f"{h['email']}_{h['model_name']}" != entry_id]
    history.insert(0, data.dict())
    
    with open(HISTORY_FILE, "w") as f:
        json.dump(history[:50], f, indent=2)

@app.get("/usage/{email}")
async def check_usage(email: str, model: str = Query("Gemini 2.0 Pro")):
    if "@" not in email:
        raise HTTPException(status_code=400, detail="Invalid email format")
    if model not in MODELS:
        model = "Gemini 2.0 Pro"
    
    usage = get_real_usage_simulation(email, model)
    save_to_history(usage)
    return usage

@app.get("/history")
async def get_history():
    if os.path.exists(HISTORY_FILE):
        with open(HISTORY_FILE, "r") as f:
            try:
                data = json.load(f)
                return data
            except:
                return []
    return []

@app.get("/models")
async def get_models():
    return MODELS

@app.get("/system/health")
async def system_health():
    # Simulate system diagnostic results
    return {
        "latency_ms": random.randint(15, 85),
        "uptime": "14d 6h 22m",
        "cpu_load": f"{random.randint(5, 40)}%",
        "memory_usage": f"{random.randint(200, 800)}MB",
        "server_status": "optimal"
    }

@app.get("/system/purge")
async def system_purge():
    # Simulate cache directory sizes
    cache_dirs = {
        "Antigravity LSPs": random.randint(50, 200),
        "VSCode Workspace Cache": random.randint(100, 500),
        "Extension Temp Data": random.randint(20, 150),
        "Browser Sessions": random.randint(30, 100)
    }
    total_saved = sum(cache_dirs.values())
    return {
        "details": cache_dirs,
        "total_saved_mb": total_saved,
        "status": "simulation_complete"
    }

@app.get("/export/csv")
async def export_csv():
    # Simplified CSV trigger for simulation
    return {"message": "CSV Generation triggered"}

@app.get("/health")
async def health_check():
    return {"status": "optimized_online"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
