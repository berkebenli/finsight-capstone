from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel


class TransactionType(str, Enum):
    INCOME = "income"
    EXPENSE = "expense"


class SpendingNature(str, Enum):
    IMPULSIVE = "impulsive"
    GOAL_ORIENTED = "goal_oriented"
    ESSENTIAL = "essential"
    UNKNOWN = "unknown"


class TransactionBase(BaseModel):
    title: str
    amount: float
    type: TransactionType = TransactionType.EXPENSE
    description: Optional[str] = None
    category_id: Optional[str] = None
    mood_tag_id: Optional[str] = None


class TransactionCreate(TransactionBase):
    pass


class TransactionUpdate(TransactionBase):
    pass


class Transaction(TransactionBase):
    id: str
    user_id: str
    created_at: datetime
    sentiment_score: Optional[float] = None
    spending_nature: Optional[str] = None
    mood_tag: Optional[str] = None
    mood_tag_id: Optional[str] = None

    class Config:
        from_attributes = True
