# 🚦 TrafficSense — Semi-Autonomous AI Traffic Incident Management System

TrafficSense is a fully integrated, AI-powered traffic incident detection, validation, and resolution system. It uses a combination of Vision AI (like YOLOv8) and simulated GPS/telemetry data to identify incidents like accidents, congestion, or disabled vehicles, validating them via a multi-source confidence engine. 

The system leverages a **Human-In-The-Loop** Operator Dashboard for quick and decisive response management, offering data-driven, actionable recommendations to improve situational awareness and urban traffic flow.

---

## 🏗️ Project Architecture

This repository contains the core application divided into two main services:

### 1. Backend (`/trafficsense`)
The brain of the system, powered by **Python** and **FastAPI**. It contains:
- AI Simulation Engine (Vision scores, GPS density).
- Confidence & Priority scoring logic.
- SQLite Database for storing events and system logs.
- WebSocket streaming for real-time frontend updates.
- Incident generator (simulator) for hackathon demo purposes.

### 2. Frontend (`/trafficsense-frontend`)
The **Operator Dashboard**, powered by **Node.js, Express, and EJS**. It provides:
- Real-time incident logs.
- Detailed metrics (System Uptime, Detection Accuracy, Active incidents).
- Live Action Approval System, allowing operators to oversee AI decision-making.
- Interactive map components and analytical views.

---

## ✨ Key Features

* **Multi-modal Validation**: Combines simulated CCTV feeds (Vision AI) with telemetry data (GPS density/speed drops) to reduce false positives.
* **Smart Priority Ranking**: Analyzes severity, traffic density, and emergency vehicle presence to assign incident priorities (HIGH, MEDIUM, LOW).
* **Action Recommendation Engine**: Recommends responses (e.g., dispatching emergency services, adjusting traffic signals, re-routing traffic) which an operator can easily approve.
* **Real-time Synchronization**: Frontend connects to the backend through WebSockets, automatically displaying newly simulated inputs.

---

## 💻 Setup & Installation Guide

To run the entire TrafficSense stack locally, follow these instructions:

### Prerequisites
- [Python 3.11+](https://www.python.org/downloads/)
- [Node.js v18+](https://nodejs.org/)
- Git (optional, but recommended)

### Step 1: Run the Backend (FastAPI Engine)

1. Open your terminal and navigate to the `trafficsense/` folder:
    ```bash
    cd trafficsense
    ```
2. Create and activate a Virtual Environment:
    **Windows**:
    ```bash
    python -m venv venv
    venv\Scripts\activate
    ```
    **Mac/Linux**:
    ```bash
    python -m venv venv
    source venv/bin/activate
    ```
3. Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4. Start the backend server:
    ```bash
    python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
    ```
*(The backend is now live at `http://localhost:8000`. The simulator starts generating traffic events automatically).*

### Step 2: Run the Frontend (Operator Dashboard)

1. Open a **new** terminal window and navigate to the frontend folder:
    ```bash
    cd trafficsense-frontend
    ```
2. Install npm packages (this might require bypassing script execution policies on Windows if `npm` is not working directly):
    ```bash
    npm install
    ```
3. Start the node server:
    ```bash
    npm start
    # OR if npm execution policies restrict you:
    # node server.js
    ```
*(The frontend dashboard is now live at `http://localhost:3000`).*

---

## 🚀 How to Use the System

1. Navigate to **[http://localhost:3000/dashboard](http://localhost:3000/dashboard)** in your browser.
2. Ensure both the Node.js server and the Python backend are running in their respective terminals.
3. Wait about 8–15 seconds for the backend generator to start dispatching simulated incidents.
4. **Interact**: Review incidents on the left panel, check out the confidence distributions in the right-hand panel, and click **Approve & Execute** on recommended AI actions.

---

## 🛠 Tech Stack

- **Backend / AI Engine**: Python 3.11, FastAPI, Uvicorn, SQLite, SQLAlchemy
- **Frontend / Dashboard**: Node.js, Express.js, EJS (Embedded JavaScript), Axios
- **Mock Inference**: PyTorch / YOLO placeholders

---

## 🧑‍💻 Contributing / Hackathon Notes
*(This project was formulated for a Hackathon environment)*

- **Simulation Configurations:** You can tweak how often incidents occur by modifying `trafficsense/simulator.py`.
- **API Documentation:** You can interact with the mock backend directly via FastAPI auto-docs at `http://localhost:8000/docs`.

---
*Created for the TrafficSense initiative — Building Smarter, Safer Roads using Artificial Intelligence.*
