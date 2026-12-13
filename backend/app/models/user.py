from pydantic import BaseModel, EmailStr, Field


class RegisterUser(BaseModel):
    user_id: str = Field(..., min_length=3, max_length=30)
    name: str = Field(..., min_length=1)
    email: EmailStr
    password: str = Field(..., min_length=4)


class LoginUser(BaseModel):
    email: EmailStr
    password: str
