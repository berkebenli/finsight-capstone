from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.db.session import supabase
from app.schemas.transaction import Transaction, TransactionCreate
from app.services.ai_service import analyze_spending # Birazdan oluşturacağız

router = APIRouter()

@router.post("/", response_model=Transaction)
def create_transaction(transaction_in: TransactionCreate):
    # 1. AI Analizini Çalıştır (spaCy/NLP)
    # Kullanıcının açıklamasından duygu ve harcama niteliği çıkarılır
    ai_results = analyze_spending(transaction_in.description) 

    # 2. Supabase'e Kaydet
    data = {
        **transaction_in.dict(),
        "sentiment_score": ai_results["score"],
        "spending_nature": ai_results["nature"],
        "mood_tag": ai_results["mood"]
    }
    
    response = supabase.table("transactions").insert(data).execute()
    
    if not response.data:
        raise HTTPException(status_code=400, detail="Harcama kaydedilemedi.")
        
    return response.data[0]

@router.get("/", response_model=List[Transaction])
def read_transactions(user_id: str):
    response = supabase.table("transactions").select("*").eq("user_id", user_id).execute()
    return response.data