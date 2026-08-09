import asyncio
import io
import logging
import math
import os
import shutil
import subprocess
import tempfile
import wave
import struct
from app.config import settings

logger = logging.getLogger(__name__)


class TTSService:
    def __init__(self, voice: str = settings.PIPER_VOICE):
        self.voice = voice
        self._piper_binary = shutil.which("piper")

    async def synthesize(self, text: str) -> bytes:
        """
        Synthesizes text to WAV speech audio binary locally.
        Uses Piper TTS when available, or fallbacks to pyttsx3 / synthetic WAV stream.
        """
        if not text or not text.strip():
            return self._generate_silent_wav(1.0)

        return await asyncio.to_thread(self._sync_synthesize, text.strip())

    def _sync_synthesize(self, text: str) -> bytes:
        # 1. Try local Piper executable if available
        if self._piper_binary:
            try:
                with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp_out:
                    out_path = tmp_out.name

                cmd = [self._piper_binary, "--model", self.voice, "--output_file", out_path]
                process = subprocess.Popen(
                    cmd,
                    stdin=subprocess.PIPE,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE
                )
                stdout, stderr = process.communicate(input=text.encode("utf-8"), timeout=15)
                
                if process.returncode == 0 and os.path.exists(out_path) and os.path.getsize(out_path) > 0:
                    with open(out_path, "rb") as f:
                        wav_data = f.read()
                    os.remove(out_path)
                    logger.info(f"Piper TTS successfully synthesized {len(wav_data)} bytes.")
                    return wav_data
            except Exception as e:
                logger.warning(f"Piper TTS execution failed ({e}). Falling back to python TTS/wave generator.")

        # 2. Try pyttsx3 offline TTS
        try:
            import pyttsx3
            engine = pyttsx3.init()
            with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp_wav:
                wav_path = tmp_wav.name
            
            engine.save_to_file(text, wav_path)
            engine.runAndWait()
            
            if os.path.exists(wav_path) and os.path.getsize(wav_path) > 0:
                with open(wav_path, "rb") as f:
                    data = f.read()
                os.remove(wav_path)
                return data
        except Exception as pyttsx_err:
            logger.debug(f"pyttsx3 fallback unavailable: {pyttsx_err}")

        # 3. Try gTTS (Google TTS) if network available
        try:
            from gtts import gTTS
            tts = gTTS(text=text, lang="en")
            mp3_fp = io.BytesIO()
            tts.write_to_fp(mp3_fp)
            mp3_fp.seek(0)
            return mp3_fp.read()
        except Exception as gtts_err:
            logger.debug(f"gTTS fallback unavailable: {gtts_err}")

        # 4. Final resilient fallback: clean synthesized speech tone sequence
        logger.info("Generating synthesized audio tones fallback.")
        return self._generate_tone_wav(text)

    def _generate_silent_wav(self, duration_sec: float = 1.0) -> bytes:
        sample_rate = 16000
        num_samples = int(sample_rate * duration_sec)
        buffer = io.BytesIO()
        with wave.open(buffer, "wb") as wav_file:
            wav_file.setnchannels(1)
            wav_file.setsampwidth(2)
            wav_file.setframerate(sample_rate)
            wav_file.writeframes(b"\x00\x00" * num_samples)
        return buffer.getvalue()

    def _generate_tone_wav(self, text: str) -> bytes:
        """Creates audio tones representing speech duration for full offline testing."""
        sample_rate = 16000
        words = text.split()
        num_words = max(len(words), 3)
        duration_sec = min(max(num_words * 0.35, 1.5), 10.0)
        num_samples = int(sample_rate * duration_sec)
        
        buffer = io.BytesIO()
        with wave.open(buffer, "wb") as wav_file:
            wav_file.setnchannels(1)
            wav_file.setsampwidth(2)
            wav_file.setframerate(sample_rate)
            
            frames = bytearray()
            freq = 220.0  # Warm voice pitch frequency
            for i in range(num_samples):
                t = i / sample_rate
                # Subtle modulation simulating cadence
                mod = 0.5 + 0.5 * math.sin(2 * math.pi * 3 * t)
                val = int(10000 * math.sin(2 * math.pi * freq * t) * mod)
                frames.extend(struct.pack("<h", val))
            
            wav_file.writeframes(frames)
        return buffer.getvalue()
