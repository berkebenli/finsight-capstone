from sqlalchemy import Column, String, Float, DateTime
from sqlalchemy.sql import func
from app.db.base_class import Base
import uuid

class User(Base):
    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    financial_profile_score = Column(Float, nullable=True) # AI generated score
