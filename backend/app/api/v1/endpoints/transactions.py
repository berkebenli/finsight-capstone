from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.db.session import create_user_supabase_client
from app.schemas.transaction import Transaction, TransactionCreate
from app.services.ai_service import analyze_spending
from app.core.security import get_current_user, oauth2_scheme

router = APIRouter()

@router.post("/", response_model=Transaction)
def create_transaction(
    transaction_in: TransactionCreate,
    current_user = Depends(get_current_user),
    token: str = Depends(oauth2_scheme),
):
    supabase = create_user_supabase_client(token)
    ai_results = analyze_spending(transaction_in.description or transaction_in.title)

    data = {
        **transaction_in.dict(),
        "user_id": current_user.id,
        "sentiment_score": ai_results["score"],
        "spending_nature": ai_results["nature"],
        "mood_tag": ai_results["mood"]
    }

    response = supabase.table("transactions").insert(data).execute()

    if not response.data:
        raise HTTPException(status_code=400, detail="Harcama kaydedilemedi.")

    return response.data[0]

@router.get("/", response_model=List[Transaction])
def read_transactions(
    current_user = Depends(get_current_user),
    token: str = Depends(oauth2_scheme),
):
    supabase = create_user_supabase_client(token)
    response = (
        supabase.table("transactions")
        .select("*")
        .eq("user_id", current_user.id)
        .order("created_at", desc=True)
        .execute()
    )
    return response.data
