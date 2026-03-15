from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import datetime

DATABASE_URL = "sqlite:///./trafficsense.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    type = Column(String)           # ACCIDENT, CONGESTION, BREAKDOWN, SIGNAL_FAILURE
    location = Column(String)       # Location name
    latitude = Column(Float)
    longitude = Column(Float)
    confidence = Column(Float)      # 0.0 - 1.0
    vision_score = Column(Float)
    gps_score = Column(Float)
    priority_level = Column(String) # LOW, MEDIUM, HIGH
    priority_score = Column(Float)
    severity = Column(Float)
    density = Column(Float)
    emergency_presence = Column(Boolean, default=False)
    status = Column(String, default="PENDING")  # PENDING, APPROVED, REJECTED, EXECUTED
    source = Column(String)         # CCTV, GPS, SENSOR
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "type": self.type,
            "location": self.location,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "confidence": round(self.confidence, 2),
            "vision_score": round(self.vision_score, 2),
            "gps_score": round(self.gps_score, 2),
            "priority_level": self.priority_level,
            "priority_score": round(self.priority_score, 2),
            "severity": round(self.severity, 2),
            "density": round(self.density, 2),
            "emergency_presence": self.emergency_presence,
            "status": self.status,
            "source": self.source,
            "timestamp": self.timestamp.strftime("%H:%M:%S") if self.timestamp else ""
        }

class Decision(Base):
    __tablename__ = "decisions"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer)
    recommended_actions = Column(Text)  # JSON string
    approved = Column(Boolean, default=False)
    executed = Column(Boolean, default=False)
    execution_log = Column(Text, default="")
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

def init_db():
    Base.metadata.create_all(bind=engine)
    print("✅ Database initialized")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
