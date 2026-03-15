from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json
from database import init_db, get_db, Incident, Decision
from simulator import start_simulator
from services.validation import validate_incident
from services.priority import calculate_priority
from services.decision import recommend_actions
from services.execution import execute_actions
from sqlalchemy.orm import Session

app = FastAPI(title="TrafficSense API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")

# Store all connected WebSocket clients
connected_clients = []

@app.on_event("startup")
async def startup():
    init_db()
    asyncio.create_task(start_simulator(broadcast))
    print("✅ TrafficSense Backend Started!")
    print("🌐 Open http://localhost:8000 in your browser")

async def broadcast(data: dict):
    """Send real-time updates to all connected dashboard clients"""
    disconnected = []
    for ws in connected_clients:
        try:
            await ws.send_text(json.dumps(data))
        except Exception:
            disconnected.append(ws)
    for ws in disconnected:
        if ws in connected_clients:
            connected_clients.remove(ws)

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connected_clients.append(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        if websocket in connected_clients:
            connected_clients.remove(websocket)

@app.get("/")
def root():
    with open("static/index.html") as f:
        return HTMLResponse(f.read())

@app.get("/incidents")
def get_incidents(db: Session = Depends(get_db)):
    incidents = db.query(Incident).order_by(Incident.timestamp.desc()).limit(30).all()
    return [i.to_dict() for i in incidents]

@app.get("/incidents/{incident_id}")
def get_incident(incident_id: int, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        return {"error": "Not found"}
    decision = db.query(Decision).filter(Decision.incident_id == incident_id).first()
    result = incident.to_dict()
    if decision:
        result["actions"] = decision.recommended_actions
    return result

@app.post("/approve/{incident_id}")
async def approve_incident(incident_id: int, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        return {"error": "Incident not found"}

    incident.status = "APPROVED"
    decision = db.query(Decision).filter(Decision.incident_id == incident_id).first()

    if decision:
        decision.approved = True
        logs = execute_actions(incident, decision)
        decision.executed = True
        decision.execution_log = json.dumps(logs)
        incident.status = "EXECUTED"

    db.commit()

    # Broadcast update to dashboard
    await broadcast({
        "type": "STATUS_UPDATE",
        "incident_id": incident_id,
        "status": "EXECUTED",
        "message": f"✅ Incident #{incident_id} approved & executed!"
    })

    return {"message": f"Incident {incident_id} approved and executed", "status": "EXECUTED"}

@app.post("/reject/{incident_id}")
async def reject_incident(incident_id: int, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        return {"error": "Not found"}
    incident.status = "REJECTED"
    db.commit()

    await broadcast({
        "type": "STATUS_UPDATE",
        "incident_id": incident_id,
        "status": "REJECTED",
        "message": f"❌ Incident #{incident_id} rejected by operator"
    })

    return {"message": f"Incident {incident_id} rejected"}

@app.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    total = db.query(Incident).count()
    pending = db.query(Incident).filter(Incident.status == "PENDING").count()
    executed = db.query(Incident).filter(Incident.status == "EXECUTED").count()
    rejected = db.query(Incident).filter(Incident.status == "REJECTED").count()
    high = db.query(Incident).filter(Incident.priority_level == "HIGH").count()
    medium = db.query(Incident).filter(Incident.priority_level == "MEDIUM").count()
    low = db.query(Incident).filter(Incident.priority_level == "LOW").count()
    return {
        "total": total,
        "pending": pending,
        "executed": executed,
        "rejected": rejected,
        "high_priority": high,
        "medium_priority": medium,
        "low_priority": low
    }
