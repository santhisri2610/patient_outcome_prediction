from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database import users_collection
from passlib.context import CryptContext
from app.utils.otp_utils import send_email_otp, verify_email_otp   # <-- ADD THIS

router = APIRouter()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class LoginRequest(BaseModel):
    username_or_email: str
    password: str

@router.post("/login")
async def login_user(request: LoginRequest):
    user = await users_collection.find_one({
        "$or": [
            {"email": request.username_or_email},
            {"username": request.username_or_email}
        ]
    })

    if not user:
        raise HTTPException(status_code=400, detail="Invalid username or email")

    if not user.get("verified"):
        raise HTTPException(status_code=400, detail="Please verify OTP before logging in")

    if not pwd_context.verify(request.password, user["password"]):
        raise HTTPException(status_code=400, detail="Incorrect password")

    return {
        "message": "Login successful 🎉",
        "user": {"username": user.get("username"), "email": user["email"]}
    }



@router.post("/register")
async def register_user(data: dict):
    email = data.get("email")
    password = data.get("password")
    username = data.get("username")
    role = data.get("role")
    hospital = data.get("hospital")
    designation = data.get("designation")

    existing = await users_collection.find_one({"email": email})

    # 🔁 CASE 1: User exists but NOT verified → RESEND OTP
    if existing and not existing.get("verified", False):
        otp_result = send_email_otp(email)
        if "error" in otp_result:
            raise HTTPException(status_code=500, detail="Failed to send OTP")
        return {"message": "OTP resent to email"}

    # ❌ CASE 2: User exists and verified
    if existing and existing.get("verified"):
        raise HTTPException(status_code=400, detail="User already exists")

    # ✅ CASE 3: New user
    hashed_pw = pwd_context.hash(password)

    await users_collection.insert_one({
        "username": username,
        "email": email,
        "password": hashed_pw,
        "role": role,
        "hospital": hospital,
        "designation": designation,
        "verified": False
    })

    otp_result = send_email_otp(email)
    if "error" in otp_result:
        raise HTTPException(status_code=500, detail="Failed to send OTP")

    return {"message": "OTP sent to email"}

@router.post("/verify-otp")
async def verify_user(data: dict):
    email = data.get("email")
    otp = data.get("otp")

    # Verify OTP from otp_store
    result = verify_email_otp(email, otp)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])

    # Mark user as verified
    await users_collection.update_one(
        {"email": email},
        {"$set": {"verified": True}}
    )

    return {"message": "User verified successfully!"}
