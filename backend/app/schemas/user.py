from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# Shared properties
class UserBase(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None

# Properties to receive via API on creation
class UserCreate(UserBase):
    email: EmailStr
    password: str
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Properties to return to client
class User(UserBase):
    id: str
    created_at: datetime
    financial_profile_score: Optional[float] = None

    class Config:
        from_attributes = True

# Login schema
class Token(BaseModel):
    access_token: str
    token_type: str
