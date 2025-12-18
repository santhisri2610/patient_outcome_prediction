from fastapi import APIRouter, HTTPException
from database.mongodb import users_collection, predictions_collection
from bson import ObjectId

router = APIRouter(prefix="/admin", tags=["Admin"])


# ✅ Get all users (REAL users only)
@router.get("/users")
async def get_all_users():
    cursor = users_collection.find({}, {"password": 0})
    users = []

    async for user in cursor:
        user["_id"] = str(user["_id"])  # 🔥 THIS fixes Internal Server Error
        users.append(user)

    return {
        "count": len(users),
        "users": users
    }



# ✅ Get REAL doctors (no dummy)
@router.get("/doctors")
async def get_doctors(hospital: str | None = None):
    query = {
        "role": "Doctor",
        "is_verified": True
    }
    if hospital:
        query["hospital"] = hospital

    doctors = []
    async for doc in users_collection.find(query):
        doctors.append({
    "doctor_id": doc.get("patient_id"),
    "name": f"Dr. {doc.get('username')}",
    "email": doc.get("email"),
    "hospital": doc.get("hospital"),
    "designation": doc.get("designation"),   # ✅ ADD THIS
    "online": True                            # ✅ TEMP (for UI)
})


    return {
        "count": len(doctors),
        "doctors": doctors
    }


# ✅ Assign doctor to consult
@router.post("/assign-doctor/{consult_id}")
async def assign_doctor(consult_id: str, doctor_email: str):
    from database.mongodb import consult_requests_collection

    doctor = await users_collection.find_one({
        "email": doctor_email,
        "role": "Doctor",
        "is_verified": True
    })

    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    result = await consult_requests_collection.update_one(
        {"_id": ObjectId(consult_id)},
        {
            "$set": {
                "status": "assigned",
                "assigned_doctor": {
                    "doctor_id": doctor.get("patient_id"),
                    "name": f"Dr. {doctor.get('username')}",
                    "email": doctor.get("email"),
                    "hospital": doctor.get("hospital")
                }
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Consult not found")

    return {"message": "Doctor assigned successfully"}
