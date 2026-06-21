from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    app_name: str = "Livraison Pro"
    api_v1_prefix: str = "/api"
    cors_origins: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]
    database_url: str = "sqlite:///./data/app.db"
    upload_dir: str = "./uploads"

settings = Settings()
