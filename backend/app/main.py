from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1.api import api_router # Üste aldık
from app.db.session import supabase # Supabase bağlantısını doğrulamak için

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# CORS Ayarları
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Geliştirme aşamasında tümüne izin vermek kolaylık sağlar
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Router'ı dahil et
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def read_root():
    return {
        "message": "Welcome to Finsight API", 
        "status": "running",
        "database": "connected" if supabase else "error"
    }