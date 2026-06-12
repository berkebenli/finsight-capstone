from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import EmailStr, BaseModel
from app.db.session import supabase
from app.schemas.user import Token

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


@router.post("/token", response_model=Token)
def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
):
    try:
        response = supabase.auth.sign_in_with_password({
            "email": form_data.username,
            "password": form_data.password,
        })
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-posta veya şifre hatalı.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    if not response.session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Oturum açılamadı.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return {
        "access_token": response.session.access_token,
        "token_type": "bearer",
    }
