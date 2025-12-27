from fastapi import APIRouter, HTTPException
from pydantic import EmailStr, BaseModel
from app.db.session import supabase

router = APIRouter()

class UserAuth(BaseModel):
    email: EmailStr
    password: str

@router.post("/signup")
def signup(user_data: UserAuth):
    res = supabase.auth.sign_up({
        "email": user_data.email,
        "password": user_data.password,
    })
    return {"message": "Kayıt başarılı, lütfen e-postanızı onaylayın.", "data": res}

@router.post("/login")
def login(user_data: UserAuth):
    res = supabase.auth.sign_in_with_password({
        "email": user_data.email,
        "password": user_data.password,
    })
    return res