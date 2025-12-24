from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# CORS Ayarları (Web tarayıcısı ve Mobil uygulamanın erişmesi için)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8081", # Expo Web
        "http://localhost:8000", # Backend Swagger UI
        "http://127.0.0.1:8081",
        "http://127.0.0.1:8000",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to Finsight API", "status": "running"}

from app.api.v1.api import api_router
app.include_router(api_router, prefix=settings.API_V1_STR)
