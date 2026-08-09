import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database.session import init_db
from app.api import interviews, websockets

# Configure logging format
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("ai_recruiter")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing AI Recruiter backend & database...")
    await init_db()
    logger.info(f"Loaded config: Ollama model='{settings.OLLAMA_MODEL}', Whisper model='{settings.WHISPER_MODEL}', Mock mode={settings.MOCK_AI}")
    yield
    logger.info("Shutting down AI Recruiter backend...")


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Real-Time Voice AI Recruiter Interview Platform with local LLM, STT, and TTS pipeline",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount REST API & WebSocket routers
app.include_router(interviews.router, prefix=settings.API_V1_STR)
app.include_router(websockets.router)


@app.get("/")
async def root():
    return {
        "status": "online",
        "app": settings.PROJECT_NAME,
        "ollama_base_url": settings.OLLAMA_BASE_URL,
        "ollama_model": settings.OLLAMA_MODEL,
        "whisper_model": settings.WHISPER_MODEL,
        "mock_ai": settings.MOCK_AI
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
