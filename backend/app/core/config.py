import os
from pathlib import Path
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

_env_file = Path(__file__).resolve().parent.parent.parent / ".env"

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(_env_file), env_file_encoding="utf-8", case_sensitive=True
    )

    PROJECT_NAME: str = "Praetor - Enterprise Legal AI"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = Field(default="SUPER_SECRET_PRAETOR_SECURITY_KEY_CHANGE_IN_PRODUCTION_928374928374", env="SECRET_KEY")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Multi-tenant Database
    POSTGRES_USER: str = Field(default="postgres", env="POSTGRES_USER")
    POSTGRES_PASSWORD: str = Field(default="postgres", env="POSTGRES_PASSWORD")
    POSTGRES_SERVER: str = Field(default="localhost", env="POSTGRES_SERVER")
    POSTGRES_PORT: str = Field(default="5432", env="POSTGRES_PORT")
    POSTGRES_DB: str = Field(default="praetor_db", env="POSTGRES_DB")
    
    USE_SQLITE: bool = False

    @property
    def DATABASE_URL(self) -> str:
        if self.USE_SQLITE:
            import os
            db_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "praetor.db")
            return f"sqlite:///{db_path}"
        return f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    # Redis Cache and Matter Memory
    REDIS_HOST: str = Field(default="localhost", env="REDIS_HOST")
    REDIS_PORT: int = Field(default=6379, env="REDIS_PORT")
    REDIS_PASSWORD: Optional[str] = Field(default=None, env="REDIS_PASSWORD")

    # AWS S3 Storage for Documents (Vaults)
    AWS_ACCESS_KEY_ID: Optional[str] = Field(default=None, env="AWS_ACCESS_KEY_ID")
    AWS_SECRET_ACCESS_KEY: Optional[str] = Field(default=None, env="AWS_SECRET_ACCESS_KEY")
    AWS_S3_BUCKET: str = Field(default="praetor-legal-vaults", env="AWS_S3_BUCKET")
    AWS_REGION: str = Field(default="us-east-1", env="AWS_REGION")
    
    # Fallback to local storage if S3 credentials not provided
    LOCAL_STORAGE_DIR: str = "c:/Users/win/Desktop/Praetor/storage"

    # AI Configurations
    OPENAI_API_KEY: Optional[str] = Field(default=None, env="OPENAI_API_KEY")
    EMBEDDING_MODEL: str = Field(default="text-embedding-3-small", env="EMBEDDING_MODEL")
    VECTOR_DIMENSION: int = Field(default=1536, env="VECTOR_DIMENSION")

    # Ollama (local AI)
    USE_OLLAMA: bool = Field(default=False, env="USE_OLLAMA")
    OLLAMA_BASE_URL: str = Field(default="http://localhost:11434", env="OLLAMA_BASE_URL")
    OLLAMA_CHAT_MODEL: str = Field(default="llama3.1:8b", env="OLLAMA_CHAT_MODEL")
    OLLAMA_EMBED_MODEL: str = Field(default="nomic-embed-text", env="OLLAMA_EMBED_MODEL")

    # Security & RBAC Roles
    ROLES: List[str] = ["admin", "partner", "associate", "reviewer"]

settings = Settings()
