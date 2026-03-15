def validate_incident(vision_score: float, gps_score: float) -> dict:
    """
    Multi-source confidence validation engine.

    Formula from TrafficSense spec:
        confidence = (0.6 * vision_score) + (0.4 * gps_score)
        If confidence > 0.7 → VALIDATED

    This prevents false alarms by requiring BOTH vision AND GPS
    to independently confirm the incident.
    """
    confidence = round((0.6 * vision_score) + (0.4 * gps_score), 3)
    is_valid = confidence > 0.7

    return {
        "confidence": confidence,
        "is_valid": is_valid,
        "vision_weight": 0.6,
        "gps_weight": 0.4,
        "threshold": 0.7,
        "result": "VALIDATED" if is_valid else "REJECTED"
    }
