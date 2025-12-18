from datetime import datetime
from pydantic import BaseModel, Field
from typing import Dict, Any

class PredictionIn(BaseModel):
    patient_id: str
    email: str
    age: int
    gender: str
    bloodPressure: str
    heartRate: int
    oxygenLevel: int
    temperature: float
    diagnosis: str
    medications: str

class PredictionOut(BaseModel):
    patient_id: str
    predicted_los: int
    mortality: float
    created_at: datetime

class PredictionDB(PredictionOut):
    input_data: Dict[str, Any]
