from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional


class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Recruiter"
    API_V1_STR: str = "/api"
    
    # LLM Settings
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "qwen3:8b"
    
    # Audio Settings
    WHISPER_MODEL: str = "small"
    PIPER_VOICE: str = "en_US-lessac-medium"
    
    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./interviews.db"
    
    # Mock Mode Fallback (Allows full UI testing without external model binaries)
    MOCK_AI: bool = False
    
    # LiveKit settings (Optional)
    LIVEKIT_URL: Optional[str] = None
    LIVEKIT_API_KEY: Optional[str] = None
    LIVEKIT_API_SECRET: Optional[str] = None

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
