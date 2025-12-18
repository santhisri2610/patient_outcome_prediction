from fastapi import APIRouter, HTTPException
from datetime import datetime
import time
import torch

from app.models.load_model import get_model
from app.services.graph_builder import build_graph_from_patient
from database.mongodb import predictions_collection

router = APIRouter()

@router.post("/predict")
async def predict(data: dict):
    try:
        email = data.get("email", "test@gmail.com")
        patient_id = data.get("patient_id", "P001")

        # Build graph
        x, edge_index = build_graph_from_patient(data)

        model = get_model()

        with torch.no_grad():
            output = model(x, edge_index)

        # ---------------------------------
        # 🔥 UNIVERSAL OUTPUT HANDLING
        # ---------------------------------

        if isinstance(output, tuple):
            if len(output) == 2:
                los_tensor, mortality_tensor = output
            else:
                output = output[0]
                los_tensor = output[:, 0]
                mortality_tensor = output[:, 1]
        else:
            los_tensor = output[:, 0]
            mortality_tensor = output[:, 1]

        # LOS
        predicted_los = round(float(los_tensor.squeeze().detach().cpu().numpy()), 2)

        # Mortality
        if mortality_tensor.ndim == 2 and mortality_tensor.shape[1] == 2:
            mortality_prob = torch.softmax(mortality_tensor, dim=1)[0, 1]
        else:
            mortality_prob = mortality_tensor.squeeze()

        mortality_percent = round(float(mortality_prob.detach().cpu().numpy()) * 100, 2)

        # Save to DB
        await predictions_collection.insert_one({
            "email": email,
            "patient_id": patient_id,
            "predicted_los": predicted_los,
            "mortality_percent": mortality_percent,
            "timestamp": int(time.time()),
            "created_at": datetime.utcnow()
        })

        return {
            "patient_id": patient_id,
            "predicted_los": predicted_los,
            "mortality_percent": mortality_percent,
            "message": "✅ Real model prediction successful"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
