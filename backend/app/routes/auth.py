from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime

from app.database.database import users_collection
from app.models.user import RegisterUser, LoginUser
from app.utils.security import (
    hash_password,
    verify_password,
    create_token,
    get_current_user
)

router = APIRouter()

ADMIN_EMAIL = "admin@canteen.com"
ADMIN_PASSWORD = "admin123"


@router.post("/register")
async def register(user: RegisterUser):

    if user.email.lower() == ADMIN_EMAIL:
        raise HTTPException(
            status_code=400,
            detail="This email is reserved"
        )

    existing_email = await users_collection.find_one(
        {"email": user.email}
    )

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="User already exists"
        )

    existing_id = await users_collection.find_one(
        {"user_id": user.user_id}
    )

    if existing_id:
        raise HTTPException(
            status_code=400,
            detail="User ID already taken"
        )

    new_user = {
        "user_id": user.user_id,
        "name": user.name,
        "email": user.email,
        "password": hash_password(user.password),
        "role": "user",
        "created_at": datetime.utcnow()
    }

    await users_collection.insert_one(new_user)

    token = create_token({
        "user_id": user.user_id,
        "email": user.email,
        "name": user.name,
        "role": "user"
    })

    return {
        "token": token,
        "user": {
            "user_id": user.user_id,
            "name": user.name,
            "email": user.email,
            "role": "user"
        }
    }


@router.post("/login")
async def login(user: LoginUser):

    if (
        user.email.lower() == ADMIN_EMAIL
        and user.password == ADMIN_PASSWORD
    ):

        admin = {
            "user_id": "admin",
            "name": "Administrator",
            "email": ADMIN_EMAIL,
            "role": "admin"
        }

        return {
            "token": create_token(admin),
            "user": admin
        }

    db_user = await users_collection.find_one(
        {"email": user.email}
    )

    if not db_user:
        raise HTTPException(
            status_code=400,
            detail="Invalid credentials"
        )

    if not verify_password(
        user.password,
        db_user["password"]
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid credentials"
        )

    payload = {
        "user_id": db_user.get("user_id", db_user["email"]),
        "name": db_user.get("name", ""),
        "email": db_user["email"],
        "role": db_user.get("role", "user")
    }

    return {
        "token": create_token(payload),
        "user": payload
    }


@router.get("/me")
async def me(current_user: dict = Depends(get_current_user)):

    return {
        "user_id": current_user.get("user_id"),
        "name": current_user.get("name", ""),
        "email": current_user.get("email"),
        "role": current_user.get("role", "user")
    }
