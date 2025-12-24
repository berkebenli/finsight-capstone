from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Finsight API"
    
    # DATABASE_URL: str = "postgresql://user:password@localhost/finsight_db"

    class Config:
        case_sensitive = True

settings = Settings()
