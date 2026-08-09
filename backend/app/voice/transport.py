from abc import ABC, abstractmethod
from typing import Any, Callable, Dict


class BaseVoiceTransport(ABC):
    """
    Abstract transport interface for real-time voice & event communication.
    Allows seamless switching between WebSockets (MVP) and WebRTC/LiveKit (Production).
    """

    @abstractmethod
    async def connect(self, session_id: str, connection_handle: Any) -> None:
        """Initialize connection for a session."""
        pass

    @abstractmethod
    async def disconnect(self, session_id: str) -> None:
        """Close connection for a session."""
        pass

    @abstractmethod
    async def send_event(self, session_id: str, event_type: str, data: Dict[str, Any]) -> None:
        """Send JSON event message to client."""
        pass

    @abstractmethod
    async def send_audio(self, session_id: str, audio_bytes: bytes) -> None:
        """Send synthesized audio chunk to client."""
        pass
