from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum

class TransactionType(str, Enum):
    INCOME = "income"
    EXPENSE = "expense"

class SpendingNature(str, Enum):
    IMPULSIVE = "impulsive"
    GOAL_ORIENTED = "goal_oriented"
    ESSENTIAL = "essential"
    UNKNOWN = "unknown"

# Shared properties
class TransactionBase(BaseModel):
    amount: float
    description: Optional[str] = None
    type: TransactionType = TransactionType.EXPENSE
    category_id: int
    user_id: str # For simplicity in MVP, normally inferred from token

# Properties to receive on creation
class TransactionCreate(TransactionBase):
    pass

# Properties to return to client
class Transaction(TransactionBase):
    id: str
    transaction_date: datetime
    sentiment_score: Optional[float] = None
    spending_nature: SpendingNature = SpendingNature.UNKNOWN
    mood_tag: Optional[str] = None

    class Config:
        from_attributes = True
