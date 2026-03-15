import random

# Simulated detection confidence ranges per incident type
# In production: replace with actual YOLOv8 model output
DETECTION_PROFILES = {
    "ACCIDENT": {
        "vision_min": 0.65, "vision_max": 0.98,
        "gps_min": 0.60, "gps_max": 0.95,
    },
    "CONGESTION": {
        "vision_min": 0.70, "vision_max": 0.99,
        "gps_min": 0.75, "gps_max": 0.99,
    },
    "BREAKDOWN": {
        "vision_min": 0.55, "vision_max": 0.92,
        "gps_min": 0.50, "gps_max": 0.88,
    },
    "SIGNAL_FAILURE": {
        "vision_min": 0.60, "vision_max": 0.95,
        "gps_min": 0.40, "gps_max": 0.75,
    },
    "WRONG_WAY": {
        "vision_min": 0.72, "vision_max": 0.99,
        "gps_min": 0.65, "gps_max": 0.95,
    },
}

def detect_incident(incident_type: str) -> dict:
    """
    Simulates AI detection output (YOLOv8 + GPS analysis).

    In a real system:
    - vision_score comes from YOLOv8 analyzing CCTV frames
    - gps_score comes from GPS speed/cluster anomaly detection

    Returns: vision_score, gps_score, vehicle_count
    """
    profile = DETECTION_PROFILES.get(incident_type, DETECTION_PROFILES["CONGESTION"])

    vision_score = round(random.uniform(profile["vision_min"], profile["vision_max"]), 3)
    gps_score = round(random.uniform(profile["gps_min"], profile["gps_max"]), 3)
    vehicle_count = random.randint(3, 25)

    # Add some randomness — sometimes detection is poor (simulate noise)
    if random.random() < 0.15:
        vision_score = round(random.uniform(0.3, 0.6), 3)  # False positive scenario

    return {
        "incident_type": incident_type,
        "vision_score": vision_score,
        "gps_score": gps_score,
        "vehicle_count": vehicle_count,
        "model": "YOLOv8n-simulated"
    }
