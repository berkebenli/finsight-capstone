from typing import Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import crud, schemas
from app.api import deps

router = APIRouter()

@router.post("/access-token", response_model=schemas.Token)
from fastapi.security import OAuth2PasswordRequestForm

@router.post("/access-token", response_model=schemas.Token)
def login_access_token(
    db: Session = Depends(deps.get_db),
    form_data: OAuth2PasswordRequestForm = Depends(),
) -> Any:
    """
    OAuth2 compatible token login, get an access token for future requests
    """
    user = crud.get_user_by_email(db, email=form_data.username)
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    # Fake Hash Check
    fake_hashed_password = form_data.password + "notreallyhashed"
    if user.hashed_password != fake_hashed_password:
        raise HTTPException(status_code=400, detail="Incorrect email or password")
        
    return {
        "access_token": str(user.id), # Şimdilik user ID'yi token gibi kullanalım
        "token_type": "bearer",
    }
