# backend/app/routes/dashboard_routes.py
from fastapi import APIRouter, Depends
from app.utils.auth_utils import role_required

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

# ✅ Admin-only
@router.get("/admin")
async def admin_dashboard(user=Depends(role_required(["Admin"]))):
    return {
        "message": "Welcome Admin 👑",
        "email": user["email"],
        "role": user["role"]
    }

# ✅ Doctor-only (Admin allowed)
@router.get("/doctor")
async def doctor_dashboard(user=Depends(role_required(["Doctor", "Admin"]))):
    return {
        "message": "Welcome Doctor 🩺",
        "email": user["email"],
        "role": user["role"]
    }

# ✅ Patient-only
@router.get("/user")
async def user_dashboard(user=Depends(role_required(["Patient"]))):
    return {
        "message": f"Welcome {user['username']} 👋",
        "email": user["email"],
        "role": user["role"]
    }
