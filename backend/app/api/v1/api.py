from fastapi import APIRouter
from app.api.v1.endpoints import auth # auth.py dosyasını import ediyoruz

api_router = APIRouter()

# Auth endpoint'lerini "/auth" prefix'i ile dahil ediyoruz
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])

@api_router.get("/")
def read_api_v1_root():
    return {"message": "Finsight API v1 is working!", "status": "ok"}