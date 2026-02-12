"""Application configuration."""
import os
from pathlib import Path
from pydantic_settings import BaseSettings
from functools import lru_cache


def get_env_file() -> str:
    """Determine which .env file to load based on APP_ENV."""
    app_env = os.getenv("APP_ENV", "local").lower()
    env_files = {
        "local": ".env.local",
        "dev": ".env.dev",
        "uat": ".env.uat",
        "prod": ".env.prod",
    }
    
    env_file = env_files.get(app_env, ".env.local")
    backend_dir = Path(__file__).resolve().parent.parent
    
    # Check if environment-specific file exists, fallback to .env
    env_path = backend_dir / env_file
    if env_path.exists():
        return str(env_path)
    
    # Fallback to .env if environment-specific file doesn't exist
    return str(backend_dir / ".env")


class Settings(BaseSettings):
    """Application settings from environment."""

    # Database
    DB_HOST: str = "localhost"
    DB_PORT: int = 3306
    DB_USER: str = "root"
    DB_PASSWORD: str = "root"
    DB_NAME: str = "prompt_governance"
    DATABASE_URL: str | None = None
    
    # Legacy support for MYSQL_* variables
    MYSQL_HOST: str | None = None
    MYSQL_PORT: int | None = None
    MYSQL_USER: str | None = None
    MYSQL_PASSWORD: str | None = None
    MYSQL_DATABASE: str | None = None
    
    @property
    def database_url(self) -> str:
        if self.DATABASE_URL:
            return self.DATABASE_URL
        
        # Use DB_* variables first, fallback to MYSQL_* for backward compatibility
        host = self.MYSQL_HOST or self.DB_HOST
        port = self.MYSQL_PORT or self.DB_PORT
        user = self.MYSQL_USER or self.DB_USER
        password = self.MYSQL_PASSWORD or self.DB_PASSWORD
        database = self.MYSQL_DATABASE or self.DB_NAME
        
        return (
            f"mysql+pymysql://{user}:{password}"
            f"@{host}:{port}/{database}"
        )

    # App
    APP_NAME: str = "Prompt Template Management Platform"
    APP_ENV: str = "local"
    DEBUG: bool = False

    class Config:
        env_file = get_env_file()
        env_file_encoding = "utf-8"
        extra = "allow"


@lru_cache
def get_settings() -> Settings:
    return Settings()
