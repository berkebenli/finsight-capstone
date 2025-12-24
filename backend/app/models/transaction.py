from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Integer, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base_class import Base
import uuid
import enum

class TransactionType(str, enum.Enum):
    INCOME = "income"
    EXPENSE = "expense"

class SpendingNature(str, enum.Enum):
    IMPULSIVE = "impulsive"
    GOAL_ORIENTED = "goal_oriented"
    ESSENTIAL = "essential"
    UNKNOWN = "unknown"

class Category(Base):
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    type = Column(Enum(TransactionType), default=TransactionType.EXPENSE)
    icon = Column(String, nullable=True)

    transactions = relationship("Transaction", back_populates="category")

class Transaction(Base):
    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    amount = Column(Float, nullable=False)
    description = Column(String, nullable=True) # Source for NLP
    transaction_date = Column(DateTime(timezone=True), server_default=func.now())
    type = Column(Enum(TransactionType), nullable=False)
    
    # Foreign Keys
    user_id = Column(String, ForeignKey("user.id"))
    category_id = Column(Integer, ForeignKey("category.id"))
    
    # Relationships
    category = relationship("Category", back_populates="transactions")
    # user = relationship("User", back_populates="transactions") # Add backref in User if needed

    # AI / Behavioral Fields
    sentiment_score = Column(Float, nullable=True)
    spending_nature = Column(Enum(SpendingNature), default=SpendingNature.UNKNOWN)
    mood_tag = Column(String, nullable=True)
