# backend/app/utils/auth_utils.py

from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
import os
from database.mongodb import users_collection

security = HTTPBearer()

SECRET_KEY = os.getenv("SECRET_KEY", "team_eicu_secret_key_2025")
ALGORITHM = "HS256"


# 🔐 Step 1: Decode JWT & fetch user
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    token = credentials.credentials

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")

        if not email:
            raise HTTPException(status_code=401, detail="Invalid token")

        user = await users_collection.find_one({"email": email})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        return user

    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


# 🔐 Step 2: Role-based authorization (dependency factory)
def role_required(allowed_roles: list):
    async def checker(user=Depends(get_current_user)):
        if user.get("role") not in allowed_roles:
            raise HTTPException(status_code=403, detail="Access denied 🚫")
        return user
    return checker
