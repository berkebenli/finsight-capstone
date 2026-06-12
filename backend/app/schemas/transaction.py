from datetime import datetime
from enum import Enum
from typing import Literal, Optional

from pydantic import BaseModel, Field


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


class TransactionAnalysisInput(BaseModel):
    description: str = Field(min_length=1, max_length=1000)


class TransactionAnalysis(BaseModel):
    sentiment_score: float = Field(ge=0.0, le=1.0)
    spending_nature: SpendingNature
    mood_suggestion: str
    analysis_source: Literal["gemini", "bert_rules"]
    suggested_title: Optional[str] = None
    suggested_amount: Optional[float] = Field(default=None, gt=0)
    suggested_category: Optional[str] = None
    suggested_mood_tag: Optional[str] = None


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
