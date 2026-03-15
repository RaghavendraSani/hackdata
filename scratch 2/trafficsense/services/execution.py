import datetime

def execute_actions(incident, decision) -> list:
    """
    Execution Simulation Module.

    Simulates what happens when an operator approves an incident.
    In production: this would call real APIs (traffic signals, police dispatch, etc.)

    Returns execution log entries.
    """
    import json
    actions = json.loads(decision.recommended_actions)
    logs = []
    timestamp = datetime.datetime.utcnow().strftime("%H:%M:%S")

    for action in actions:
        log = f"[{timestamp}] EXECUTED → {action}"
        logs.append(log)
        print(f"   ⚙️  {log}")

    # Simulate specific system calls
    if incident.priority_level == "HIGH":
        logs.append(f"[{timestamp}] SIGNAL_CTRL → Junction at {incident.location}: GREEN extended +45s")
        logs.append(f"[{timestamp}] POLICE_API → Unit #P-{100 + incident.id} dispatched to {incident.location}")

    if incident.emergency_presence:
        logs.append(f"[{timestamp}] CORRIDOR_SYS → Emergency corridor: {incident.location} → Hospital Route A")

    logs.append(f"[{timestamp}] DB_UPDATE → Incident #{incident.id} marked EXECUTED")
    print(f"✅ Execution complete for Incident #{incident.id} — {len(logs)} actions performed")

    return logs
