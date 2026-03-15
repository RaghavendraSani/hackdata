def recommend_actions(priority_level: str, incident_type: str, emergency: bool) -> list:
    """
    Rule-based Decision Recommendation Engine.

    Returns a list of recommended actions based on:
    - Priority level (HIGH / MEDIUM / LOW)
    - Incident type
    - Emergency vehicle presence
    """
    actions = []

    # ── HIGH PRIORITY ──────────────────────────────────────────────
    if priority_level == "HIGH":
        actions.append("🚨 SIGNAL OVERRIDE — Green corridor activated")
        actions.append("🚔 POLICE ALERT — Nearest unit dispatched")
        actions.append("📡 TRAFFIC REROUTING — Alternate routes broadcasted")
        if emergency:
            actions.append("🚑 EMERGENCY CORRIDOR — Ambulance priority routing enabled")
        if incident_type == "ACCIDENT":
            actions.append("🏥 AMBULANCE DISPATCH — Emergency medical response")
            actions.append("⚠️ PUBLIC ALERT — Accident zone warning on message boards")
        if incident_type == "CONGESTION":
            actions.append("🔁 DYNAMIC SIGNAL TIMING — Adaptive cycle optimization")
        if incident_type == "WRONG_WAY":
            actions.append("🔔 WRONG-WAY ALERT — Driver warning system triggered")
            actions.append("🚧 ROAD CLOSURE — Entry block initiated")

    # ── MEDIUM PRIORITY ────────────────────────────────────────────
    elif priority_level == "MEDIUM":
        actions.append("⚡ SIGNAL ADJUSTMENT — Timing modified for flow")
        actions.append("📢 NAVIGATION UPDATE — Waze/Google Maps notified")
        if incident_type == "BREAKDOWN":
            actions.append("🔧 ROAD ASSISTANCE — Recovery vehicle requested")
        if incident_type == "SIGNAL_FAILURE":
            actions.append("👮 MANUAL CONTROL — Traffic officer dispatched")
        if emergency:
            actions.append("🛣️ PARTIAL CORRIDOR — Lane cleared for emergency")

    # ── LOW PRIORITY ───────────────────────────────────────────────
    else:
        actions.append("📝 INCIDENT LOGGED — Monitoring initiated")
        actions.append("📊 SENSOR WATCH — Increased data collection frequency")
        if incident_type == "CONGESTION":
            actions.append("ℹ️ PUBLIC INFO — Advisory on message boards")

    return actions
