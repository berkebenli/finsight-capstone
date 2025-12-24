from typing import Any, List
from fastapi import APIRouter, Body, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models
from app.schemas.user import User, UserCreate # Direct import to avoid AttributeError
from app.api import deps
from app.core.config import settings
from app import models, schemas
import app.crud as crud  # <--- İşte sihirli dokunuş bu!
router = APIRouter()

@router.post("/", response_model=User)
def create_user(
    *,
    db: Session = Depends(deps.get_db),
    user_in: UserCreate,
) -> Any:
    """
    Yeni kullanıcı oluştur (Sign Up).
    """
    user = db.query(models.User).filter(models.User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="Bu email ile kayıtlı bir kullanıcı zaten var.",
        )
    user = models.User(
        email=user_in.email,
        hashed_password=user_in.password, # Gerçek hayatta hashlenmeli! Proje demosunda düz metin tutuyoruz şimdilik.
        full_name=user_in.full_name,
        financial_profile_score=50.0 # Başlangıç puanı
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@router.get("/", response_model=List[schemas.User])
def read_users(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Tüm kullanıcıları listele (Admin yetkisi gerekir normalde).
    """
    users = db.query(models.User).offset(skip).limit(limit).all()
    return users
