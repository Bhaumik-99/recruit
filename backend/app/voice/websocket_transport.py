import logging
from typing import Dict, Any
from fastapi import WebSocket
from app.voice.transport import BaseVoiceTransport

logger = logging.getLogger(__name__)


class WebSocketVoiceTransport(BaseVoiceTransport):
    """
    WebSocket-based real-time transport implementation.
    Manages active socket connections per interview session.
    """

    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}

    async def connect(self, session_id: str, connection_handle: WebSocket) -> None:
        await connection_handle.accept()
        self.active_connections[session_id] = connection_handle
        logger.info(f"WebSocket transport connected for session {session_id}")

    async def disconnect(self, session_id: str) -> None:
        if session_id in self.active_connections:
            try:
                ws = self.active_connections.pop(session_id)
                await ws.close()
            except Exception as e:
                logger.debug(f"Error closing WebSocket for session {session_id}: {e}")
        logger.info(f"WebSocket transport disconnected for session {session_id}")

    async def send_event(self, session_id: str, event_type: str, data: Dict[str, Any]) -> None:
        ws = self.active_connections.get(session_id)
        if ws:
            payload = {
                "event": event_type,
                "data": data
            }
            try:
                await ws.send_json(payload)
            except Exception as e:
                logger.error(f"Error sending WS event '{event_type}' to session {session_id}: {e}")

    async def send_audio(self, session_id: str, audio_bytes: bytes) -> None:
        ws = self.active_connections.get(session_id)
        if ws:
            try:
                # Send binary frame for audio chunk
                await ws.send_bytes(audio_bytes)
            except Exception as e:
                logger.error(f"Error sending audio bytes to session {session_id}: {e}")
