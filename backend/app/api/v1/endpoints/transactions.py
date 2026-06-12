from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.db.session import create_user_supabase_client
from app.schemas.transaction import (
    Transaction,
    TransactionAnalysis,
    TransactionAnalysisInput,
    TransactionCreate,
    TransactionUpdate,
)
from app.services.ai_service import analyze_spending
from app.core.security import get_current_user, oauth2_scheme

router = APIRouter()


@router.post("/analyze", response_model=TransactionAnalysis)
def analyze_transaction(
    transaction_in: TransactionAnalysisInput,
    current_user=Depends(get_current_user),
    token: str = Depends(oauth2_scheme),
):
    supabase = create_user_supabase_client(token)
    categories = (
        supabase.table("categories")
        .select("name")
        .eq("user_id", current_user.id)
        .execute()
    )
    mood_tags = (
        supabase.table("mood_tags")
        .select("name")
        .eq("user_id", current_user.id)
        .execute()
    )
    result = analyze_spending(
        transaction_in.description,
        category_names=[item["name"] for item in categories.data],
        mood_tag_names=[item["name"] for item in mood_tags.data],
    )
    return {
        "sentiment_score": result["score"],
        "spending_nature": result["nature"],
        "mood_suggestion": result["mood"],
        "analysis_source": result["source"],
        "suggested_title": result.get("suggested_title"),
        "suggested_amount": result.get("suggested_amount"),
        "suggested_category": result.get("suggested_category"),
        "suggested_mood_tag": result.get("suggested_mood_tag"),
    }


@router.post("/", response_model=Transaction)
def create_transaction(
    transaction_in: TransactionCreate,
    current_user = Depends(get_current_user),
    token: str = Depends(oauth2_scheme),
):
    supabase = create_user_supabase_client(token)
    ai_results = analyze_spending(transaction_in.description or transaction_in.title)
    transaction_data = transaction_in.model_dump()

    if transaction_data.get("mood_tag_id"):
        mood_tag = (
            supabase.table("mood_tags")
            .select("id")
            .eq("id", transaction_data["mood_tag_id"])
            .eq("user_id", current_user.id)
            .limit(1)
            .execute()
        )

        if not mood_tag.data:
            raise HTTPException(status_code=400, detail="Ruh hali etiketi bulunamadi.")

    data = {
        **transaction_data,
        "user_id": current_user.id,
        "sentiment_score": ai_results["score"],
        "spending_nature": ai_results["nature"],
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


@router.put("/{transaction_id}", response_model=Transaction)
def update_transaction(
    transaction_id: str,
    transaction_in: TransactionUpdate,
    current_user = Depends(get_current_user),
    token: str = Depends(oauth2_scheme),
):
    supabase = create_user_supabase_client(token)
    transaction_data = transaction_in.model_dump()

    existing = (
        supabase.table("transactions")
        .select("id,title,description,sentiment_score,spending_nature")
        .eq("id", transaction_id)
        .eq("user_id", current_user.id)
        .limit(1)
        .execute()
    )

    if not existing.data:
        raise HTTPException(status_code=404, detail="Islem bulunamadi.")

    existing_transaction = existing.data[0]
    analysis_text = transaction_in.description or transaction_in.title
    existing_analysis_text = (
        existing_transaction.get("description") or existing_transaction.get("title")
    )

    if (
        analysis_text == existing_analysis_text
        and existing_transaction.get("sentiment_score") is not None
        and existing_transaction.get("spending_nature") is not None
    ):
        ai_results = {
            "score": existing_transaction["sentiment_score"],
            "nature": existing_transaction["spending_nature"],
        }
    else:
        ai_results = analyze_spending(analysis_text)

    if transaction_data.get("mood_tag_id"):
        mood_tag = (
            supabase.table("mood_tags")
            .select("id")
            .eq("id", transaction_data["mood_tag_id"])
            .eq("user_id", current_user.id)
            .limit(1)
            .execute()
        )

        if not mood_tag.data:
            raise HTTPException(status_code=400, detail="Ruh hali etiketi bulunamadi.")

    data = {
        **transaction_data,
        "sentiment_score": ai_results["score"],
        "spending_nature": ai_results["nature"],
    }

    response = (
        supabase.table("transactions")
        .update(data)
        .eq("id", transaction_id)
        .eq("user_id", current_user.id)
        .select("*")
        .execute()
    )

    if not response.data:
        raise HTTPException(status_code=400, detail="Islem guncellenemedi.")

    return response.data[0]


@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: str,
    current_user = Depends(get_current_user),
    token: str = Depends(oauth2_scheme),
):
    supabase = create_user_supabase_client(token)

    existing = (
        supabase.table("transactions")
        .select("id")
        .eq("id", transaction_id)
        .eq("user_id", current_user.id)
        .limit(1)
        .execute()
    )

    if not existing.data:
        raise HTTPException(status_code=404, detail="Islem bulunamadi.")

    response = (
        supabase.table("transactions")
        .delete()
        .eq("id", transaction_id)
        .eq("user_id", current_user.id)
        .execute()
    )

    if hasattr(response, "error") and response.error:
        raise HTTPException(status_code=400, detail="Islem silinemedi.")

    return {"message": "Islem silindi."}
