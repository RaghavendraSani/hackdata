import asyncio
import random
import datetime
import json
from database import SessionLocal, Incident, Decision
from services.detection import detect_incident
from services.validation import validate_incident
from services.priority import calculate_priority
from services.decision import recommend_actions

# Indian city locations for realistic simulation
LOCATIONS = [
    {"name": "NH-58 Ghaziabad Flyover", "lat": 28.6692, "lng": 77.4538},
    {"name": "DND Flyway, Noida Entry", "lat": 28.5672, "lng": 77.3211},
    {"name": "Sector 18 Noida Crossing", "lat": 28.5705, "lng": 77.3218},
    {"name": "Connaught Place, Delhi", "lat": 28.6315, "lng": 77.2167},
    {"name": "Lal Kuan Chowk, Ghaziabad", "lat": 28.6641, "lng": 77.4349},
    {"name": "Rajnagar Extension, GZB", "lat": 28.6925, "lng": 77.4326},
    {"name": "Vasundhara Sector 1", "lat": 28.6611, "lng": 77.3720},
    {"name": "Indirapuram Shipra Mall", "lat": 28.6433, "lng": 77.3612},
    {"name": "Mohan Nagar Underpass", "lat": 28.6870, "lng": 77.4210},
    {"name": "Hindon River Bridge", "lat": 28.6802, "lng": 77.4601},
    {"name": "Kaushambi Metro Station", "lat": 28.6456, "lng": 77.3290},
    {"name": "Gaur City Road, GN", "lat": 28.6089, "lng": 77.4251},
]

INCIDENT_TYPES = ["ACCIDENT", "CONGESTION", "BREAKDOWN", "SIGNAL_FAILURE", "WRONG_WAY"]
SOURCES = ["CCTV", "GPS_CLUSTER", "IOT_SENSOR", "CITIZEN_REPORT"]

async def start_simulator(broadcast_fn):
    """Continuously simulate traffic incidents"""
    print("🚦 TrafficSense Simulator Started — generating incidents every 8-15 seconds")
    await asyncio.sleep(2)  # Let server start first

    while True:
        try:
            await simulate_one_incident(broadcast_fn)
        except Exception as e:
            print(f"Simulator error: {e}")

        # Wait 8 to 15 seconds before next incident
        wait_time = random.randint(8, 15)
        await asyncio.sleep(wait_time)

async def simulate_one_incident(broadcast_fn):
    db = SessionLocal()
    try:
        location = random.choice(LOCATIONS)
        incident_type = random.choice(INCIDENT_TYPES)
        source = random.choice(SOURCES)
        emergency = random.random() < 0.25  # 25% chance of emergency vehicle

        # Step 1: AI Detection
        detection = detect_incident(incident_type)
        print(f"🔍 DETECTED: {incident_type} at {location['name']} | Vision: {detection['vision_score']:.2f}")

        # Step 2: Validation — combine vision + GPS
        validation = validate_incident(detection["vision_score"], detection["gps_score"])
        if not validation["is_valid"]:
            print(f"   ❌ Validation failed (confidence: {validation['confidence']:.2f}) — skipping")
            return

        print(f"   ✅ Validated! Confidence: {validation['confidence']:.2f}")

        # Step 3: Priority Engine
        severity = round(random.uniform(0.4, 1.0), 2)
        density = round(random.uniform(0.3, 1.0), 2)
        priority = calculate_priority(severity, density, emergency)
        print(f"   🎯 Priority: {priority['level']} (score: {priority['score']:.2f})")

        # Step 4: Save Incident to DB
        incident = Incident(
            type=incident_type,
            location=location["name"],
            latitude=location["lat"] + random.uniform(-0.002, 0.002),
            longitude=location["lng"] + random.uniform(-0.002, 0.002),
            confidence=validation["confidence"],
            vision_score=detection["vision_score"],
            gps_score=detection["gps_score"],
            priority_level=priority["level"],
            priority_score=priority["score"],
            severity=severity,
            density=density,
            emergency_presence=emergency,
            status="PENDING",
            source=source,
            timestamp=datetime.datetime.utcnow()
        )
        db.add(incident)
        db.flush()

        # Step 5: Decision Engine
        actions = recommend_actions(priority["level"], incident_type, emergency)

        decision = Decision(
            incident_id=incident.id,
            recommended_actions=json.dumps(actions),
            approved=False,
            executed=False
        )
        db.add(decision)
        db.commit()

        print(f"   📋 Decision: {', '.join(actions[:2])}...")

        # Step 6: Broadcast to Dashboard via WebSocket
        await broadcast_fn({
            "type": "NEW_INCIDENT",
            "incident": {
                **incident.to_dict(),
                "actions": actions
            }
        })

    except Exception as e:
        print(f"Error in simulation: {e}")
        db.rollback()
    finally:
        db.close()
