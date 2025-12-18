from fastapi import APIRouter, HTTPException
from datetime import datetime
from bson import ObjectId

from database.mongodb import (
    consult_requests_collection,
    users_collection
)

# -------------------------------
# Routers
# -------------------------------


consult_router = APIRouter(prefix="/consult", tags=["Consult"])
admin_router = APIRouter(prefix="/admin", tags=["Admin"])



# =========================================================
# PATIENT → CREATE CONSULT REQUEST
# =========================================================
@consult_router.post("/request")
async def create_consult_request(data: dict):
    required_fields = [
        "patient_id",
        "patient_name",
        "email",
        "hospital",
        "diagnosis",
        "symptoms",
        "report_summary"
    ]

    for field in required_fields:
        if not data.get(field):
            raise HTTPException(status_code=400, detail=f"{field} is required")

    consult_doc = {
        "patient_id": data["patient_id"],
        "patient_name": data["patient_name"],
        "email": data["email"],
        "hospital": data["hospital"],
        "diagnosis": data["diagnosis"],
        "symptoms": data["symptoms"],
        "report_summary": data["report_summary"],
        "status": "pending",           # pending | assigned | closed
        "assigned_doctor": None,
        "created_at": datetime.utcnow()
    }

    await consult_requests_collection.insert_one(consult_doc)

    return {
        "message": "Consult request submitted successfully. Please wait for admin to assign a doctor."
    }


# =========================================================
# ADMIN → VIEW PENDING REQUESTS
# =========================================================
@consult_router.get("/pending")
async def get_pending_consults():
    cursor = consult_requests_collection.find({"status": "pending"})
    results = []

    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        results.append(doc)

    return results


# =========================================================
# ADMIN → ASSIGN DOCTOR TO CONSULT (REAL FIX)
# =========================================================
@consult_router.post("/assign/{consult_id}")
async def assign_doctor_to_consult(consult_id: str, doctor_email: str):
    doctor = await users_collection.find_one({
        "email": doctor_email,
        "role": "Doctor",
        "is_verified": True
    })

    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found or not verified")

    assigned_doctor = {
        "email": doctor["email"],
        "name": f"Dr. {doctor['username']}",
        "hospital": doctor.get("hospital"),
        "designation": doctor.get("designation")
    }

    result = await consult_requests_collection.update_one(
        {"_id": ObjectId(consult_id)},
        {
            "$set": {
                "status": "assigned",
                "assigned_doctor": assigned_doctor
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Consult not found")

    return {
        "message": "Doctor assigned successfully",
        "assigned_doctor": assigned_doctor
    }




@consult_router.get("/doctor/{doctor_email}")
async def get_assigned_patients_for_doctor(doctor_email: str):
    cursor = consult_requests_collection.find({
        "status": "assigned",
        "assigned_doctor.email": doctor_email
    })

    results = []

    async for doc in cursor:
        results.append({
            "consult_id": str(doc["_id"]),
            "patient_id": doc["patient_id"],
            "patient_name": doc["patient_name"],
            "hospital": doc["hospital"],
            "diagnosis": doc["diagnosis"],
            "symptoms": doc["symptoms"],
            "report_summary": doc["report_summary"],
            "assigned_at": doc["created_at"]
        })

    return results
