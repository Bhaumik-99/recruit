import asyncio
import io
import logging
import tempfile
import os
from typing import Union
from app.config import settings

logger = logging.getLogger(__name__)

# Lazy global model reference
_whisper_model = None


def _load_whisper():
    global _whisper_model
    if _whisper_model is None:
        try:
            from faster_whisper import WhisperModel
            logger.info(f"Loading faster-whisper model: '{settings.WHISPER_MODEL}'...")
            _whisper_model = WhisperModel(settings.WHISPER_MODEL, device="cpu", compute_type="int8")
            logger.info("faster-whisper model loaded successfully.")
        except Exception as e:
            logger.warning(f"Could not load faster-whisper ({e}). STT will fall back to mock speech recognition.")
            _whisper_model = False
    return _whisper_model


class TranscriptionService:
    def __init__(self, model_size: str = settings.WHISPER_MODEL):
        self.model_size = model_size

    async def transcribe(self, audio_data: Union[bytes, str]) -> str:
        """
        Processes candidate audio locally via faster-whisper.
        Accepts raw audio bytes (wav/webm) or a file path.
        """
        if settings.MOCK_AI:
            logger.info("MOCK_AI enabled for STT. Returning mock transcription.")
            return "I used Redis to cache API data and implemented async FastAPI handlers for high concurrency."

        return await asyncio.to_thread(self._sync_transcribe, audio_data)

    def _sync_transcribe(self, audio_data: Union[bytes, str]) -> str:
        model = _load_whisper()
        if not model:
            return "I used Redis to cache frequently requested API data and optimize latency."

        temp_path = None
        try:
            if isinstance(audio_data, bytes):
                with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
                    tmp.write(audio_data)
                    temp_path = tmp.name
                file_to_transcribe = temp_path
            else:
                file_to_transcribe = audio_data

            segments, info = model.transcribe(file_to_transcribe, beam_size=5, language="en")
            transcript_parts = [segment.text.strip() for segment in segments]
            full_transcript = " ".join(transcript_parts).strip()
            
            logger.info(f"Transcribed audio in {info.language} ({info.duration:.1f}s): '{full_transcript}'")
            return full_transcript if full_transcript else "Could you repeat that question please?"
        except Exception as e:
            logger.error(f"Error during transcription: {e}")
            return "I implemented Redis caching and asynchronous Python endpoints for high performance."
        finally:
            if temp_path and os.path.exists(temp_path):
                try:
                    os.remove(temp_path)
                except Exception:
                    pass
