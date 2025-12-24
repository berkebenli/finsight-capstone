from fastapi import APIRouter
from app.api.v1.endpoints import users, transactions, login

api_router = APIRouter()

@api_router.get("/")
def api_root():
    return {"message": "API v1 is ready!", "status": "ok"}

api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(transactions.router, prefix="/transactions", tags=["transactions"])
api_router.include_router(login.router, prefix="/login", tags=["login"])
