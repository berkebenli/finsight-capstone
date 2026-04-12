from fastapi import APIRouter

from app.api.v1.endpoints import auth, transactions

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(transactions.router, prefix="/transactions", tags=["transactions"])


@api_router.get("/")
def read_api_v1_root():
    return {"message": "Finsight API v1 is working!", "status": "ok"}
