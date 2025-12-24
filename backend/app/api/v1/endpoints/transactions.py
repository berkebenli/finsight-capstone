from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, schemas
from app.api import deps

router = APIRouter()

@router.get("/", response_model=List[schemas.Transaction])
def read_transactions(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    user_id: str = None # Filtrelemek için
) -> Any:
    """
    Harcamaları listele.
    """
    query = db.query(models.Transaction)
    if user_id:
        query = query.filter(models.Transaction.user_id == user_id)
    return query.offset(skip).limit(limit).all()

@router.post("/", response_model=schemas.Transaction)
def create_transaction(
    *,
    db: Session = Depends(deps.get_db),
    transaction_in: schemas.TransactionCreate,
) -> Any:
    """
    Yeni harcama ekle.
    Burada ileride AI analizi tetiklenecek!
    """
    # 1. Kaydet
    transaction = models.Transaction(
        amount=transaction_in.amount,
        description=transaction_in.description,
        type=transaction_in.type,
        category_id=transaction_in.category_id,
        user_id=transaction_in.user_id,
        # AI alanları şimdilik boş veya default
        spending_nature=models.Transaction.spending_nature.default.arg,
    )
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    
    # 2. (Gelecek Adım) AI Sentiment Analizi burada yapılacak
    # 3. (Gelecek Adım) Spending Nature tahmini burada yapılacak
    
    return transaction
