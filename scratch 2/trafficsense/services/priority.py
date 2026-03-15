def calculate_priority(severity: float, density: float, emergency_presence: bool) -> dict:
    """
    Priority Ranking Engine.

    Formula from TrafficSense spec:
        priority_score = (severity * 0.5) + (density * 0.3) + (emergency_presence * 0.2)

    Levels:
        0.0 – 0.4  →  LOW
        0.4 – 0.7  →  MEDIUM
        > 0.7      →  HIGH
    """
    emergency_val = 1.0 if emergency_presence else 0.0
    score = round(
        (severity * 0.5) + (density * 0.3) + (emergency_val * 0.2),
        3
    )

    if score > 0.7:
        level = "HIGH"
    elif score > 0.4:
        level = "MEDIUM"
    else:
        level = "LOW"

    return {
        "score": score,
        "level": level,
        "severity": severity,
        "density": density,
        "emergency_presence": emergency_presence
    }
