# 🚦 TrafficSense — Hackathon Setup Guide
## Complete Step-by-Step Instructions (No Coding Knowledge Required)

---

## STEP 1 — Install Python (if not installed)

1. Go to **https://python.org/downloads**
2. Click **"Download Python 3.11"** (big yellow button)
3. Run the installer
4. ⚠️ IMPORTANT: Check the box that says **"Add Python to PATH"**
5. Click **Install Now**
6. To verify: Open **Command Prompt** and type:
   ```
   python --version
   ```
   You should see something like `Python 3.11.x`

---

## STEP 2 — Download This Project

Option A — If you have Git:
```bash
git clone https://github.com/yourusername/trafficsense-hackathon.git
cd trafficsense-hackathon
```

Option B — Just copy all the files into a folder called `trafficsense-hackathon`

---

## STEP 3 — Open Terminal / Command Prompt

**Windows:**
- Press `Windows + R`, type `cmd`, press Enter
- Navigate to your folder:
  ```
  cd Desktop\trafficsense-hackathon
  ```

**Mac/Linux:**
- Open Terminal
- Navigate to your folder:
  ```
  cd ~/Desktop/trafficsense-hackathon
  ```

---

## STEP 4 — Create a Virtual Environment

```bash
python -m venv venv
```

Then activate it:

**Windows:**
```bash
venv\Scripts\activate
```

**Mac/Linux:**
```bash
source venv/bin/activate
```

You'll see `(venv)` appear at the start of your terminal line. ✅

---

## STEP 5 — Install Required Libraries

```bash
pip install -r requirements.txt
```

Wait for it to finish (1-2 minutes). You'll see packages being downloaded.

---

## STEP 6 — Run the System!

```bash
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

You'll see:
```
✅ Database initialized
🚦 TrafficSense Simulator Started
🌐 Open http://localhost:8000 in your browser
INFO:     Uvicorn running on http://0.0.0.0:8000
```

---

## STEP 7 — Open the Dashboard

Open your browser and go to:
```
http://localhost:8000
```

🎉 **The dashboard will load and incidents will start appearing automatically every 8-15 seconds!**

---

## HOW TO DEMO TO JUDGES

### The Demo Flow:
1. Open `http://localhost:8000` — show the live dashboard
2. Wait ~10 seconds — **an incident will appear automatically**
3. Click the incident card on the left
4. Show the judges the **right panel** — it shows:
   - Incident type and location
   - AI confidence score (Vision + GPS)
   - Priority level (HIGH/MEDIUM/LOW)
   - Recommended actions from the AI
5. Click **"✅ APPROVE & EXECUTE"** — system executes the response
6. Show the stats updating at the top
7. Wait for a HIGH priority incident with 🚑 emergency vehicle — best demo moment!

### Key Points to Explain:
- "The system detects incidents from simulated CCTV and GPS data"
- "Validation engine combines vision AI (60%) + GPS data (40%)"
- "Priority engine scores each incident using severity, density, and emergency presence"
- "The AI recommends actions but HUMANS approve — this is human-in-the-loop"
- "Once approved, execution is simulated (real system would call traffic signal APIs)"

---

## API ENDPOINTS (for judges who want to test the API)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Dashboard UI |
| `/incidents` | GET | List all incidents |
| `/stats` | GET | System statistics |
| `/approve/{id}` | POST | Approve an incident |
| `/reject/{id}` | POST | Reject an incident |
| `/ws` | WebSocket | Real-time updates |

**FastAPI auto-docs:** `http://localhost:8000/docs`

---

## PROJECT STRUCTURE

```
trafficsense-hackathon/
├── main.py              ← FastAPI app, all API routes
├── database.py          ← SQLite database models
├── simulator.py         ← Generates incidents automatically
├── services/
│   ├── detection.py     ← AI detection (simulates YOLOv8)
│   ├── validation.py    ← Multi-source confidence engine
│   ├── priority.py      ← Priority ranking engine
│   ├── decision.py      ← Action recommendation engine
│   └── execution.py     ← Simulates action execution
├── static/
│   └── index.html       ← Operator dashboard UI
├── requirements.txt     ← Python dependencies
└── README.md            ← This file
```

---

## SYSTEM FORMULAS

**Confidence Score:**
```
confidence = (0.6 × vision_score) + (0.4 × gps_score)
If confidence > 0.7 → VALIDATED ✅
```

**Priority Score:**
```
priority = (severity × 0.5) + (density × 0.3) + (emergency × 0.2)
> 0.7  → HIGH 🔴
> 0.4  → MEDIUM 🟡
≤ 0.4  → LOW 🔵
```

---

## TROUBLESHOOTING

**"python is not recognized"** → Reinstall Python with "Add to PATH" checked

**"pip is not recognized"** → Use `python -m pip install -r requirements.txt`

**Port already in use** → Change 8000 to 8001: `--port 8001`

**Nothing showing in browser** → Wait 10 seconds and refresh

---

## GITHUB UPLOAD

```bash
git init
git add .
git commit -m "TrafficSense Hackathon Implementation"
git branch -M main
git remote add origin https://github.com/yourusername/trafficsense-hackathon.git
git push -u origin main
```
