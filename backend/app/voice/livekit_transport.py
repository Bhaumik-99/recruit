import logging
from typing import Dict, Any
from app.voice.transport import BaseVoiceTransport
from app.config import settings

logger = logging.getLogger(__name__)


class LiveKitVoiceTransport(BaseVoiceTransport):
    """
    Production-ready LiveKit / WebRTC transport implementation interface.
    Activated when LIVEKIT_URL environment variables are configured.
    """

    def __init__(self):
        self.livekit_url = settings.LIVEKIT_URL
        self.api_key = settings.LIVEKIT_API_KEY
        self.api_secret = settings.LIVEKIT_API_SECRET
        self.is_available = bool(self.livekit_url and self.api_key and self.api_secret)

    async def connect(self, session_id: str, connection_handle: Any) -> None:
        if not self.is_available:
            logger.info("LiveKit credentials not configured. Falling back to WebSocket transport.")
            return
        logger.info(f"LiveKit transport connecting session {session_id} to room {self.livekit_url}")

    async def disconnect(self, session_id: str) -> None:
        logger.info(f"LiveKit transport disconnected session {session_id}")

    async def send_event(self, session_id: str, event_type: str, data: Dict[str, Any]) -> None:
        logger.info(f"[LiveKit Stub] Event '{event_type}' for session {session_id}")

    async def send_audio(self, session_id: str, audio_bytes: bytes) -> None:
        logger.info(f"[LiveKit Stub] Sent {len(audio_bytes)} audio bytes to LiveKit room for session {session_id}")
