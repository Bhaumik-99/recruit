import base64
import json
import logging
from datetime import datetime
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database.session import AsyncSessionLocal
from app.models.interview import Interview, Message
from app.voice.websocket_transport import WebSocketVoiceTransport
from app.services.llm_service import LocalLLM
from app.services.interview_agent import InterviewAgent
from app.services.transcription_service import TranscriptionService
from app.services.tts_service import TTSService

logger = logging.getLogger(__name__)

router = APIRouter(tags=["websockets"])

transport = WebSocketVoiceTransport()
llm_service = LocalLLM()
agent = InterviewAgent(llm=llm_service)
stt_service = TranscriptionService()
tts_service = TTSService()


@router.websocket("/ws/interview/{session_id}")
async def websocket_interview_endpoint(websocket: WebSocket, session_id: str):
    await transport.connect(session_id, websocket)

    async with AsyncSessionLocal() as db:
        stmt = select(Interview).where(Interview.id == session_id).options(selectinload(Interview.messages))
        res = await db.execute(stmt)
        interview = res.scalar_one_or_none()

        if not interview:
            await transport.send_event(session_id, "error", {"message": "Session not found"})
            await transport.disconnect(session_id)
            return

        # Broadcast interview.started event
        await transport.send_event(session_id, "interview.started", {
            "session_id": session_id,
            "role": interview.role,
            "difficulty": interview.difficulty,
            "duration": interview.duration
        })

    try:
        while True:
            # Receive either text JSON command or binary audio chunk from browser
            message = await websocket.receive()
            
            if "bytes" in message and message["bytes"]:
                audio_bytes = message["bytes"]
                await handle_audio_stream(session_id, audio_bytes)
            elif "text" in message and message["text"]:
                try:
                    payload = json.loads(message["text"])
                    event_type = payload.get("event")
                    data = payload.get("data", {})

                    if event_type == "candidate.audio_blob":
                        # Base64 encoded audio
                        raw_b64 = data.get("audio_b64", "")
                        if raw_b64:
                            audio_bytes = base64.b64decode(raw_b64)
                            await handle_audio_stream(session_id, audio_bytes)
                    elif event_type == "candidate.text_message":
                        text = data.get("text", "")
                        await process_candidate_text(session_id, text)
                except Exception as json_err:
                    logger.error(f"WS Payload error: {json_err}")
                    await transport.send_event(session_id, "error", {"message": "Invalid socket message format"})

    except WebSocketDisconnect:
        logger.info(f"WebSocket client disconnected for session {session_id}")
        await transport.disconnect(session_id)
    except Exception as e:
        logger.error(f"WebSocket handler error: {e}")
        await transport.send_event(session_id, "error", {"message": str(e)})
        await transport.disconnect(session_id)


async def handle_audio_stream(session_id: str, audio_bytes: bytes):
    """Orchestrates audio.processing -> transcription.completed -> agent.thinking -> agent.response -> tts.started -> tts.completed"""
    # 1. audio.processing
    await transport.send_event(session_id, "audio.processing", {"size_bytes": len(audio_bytes)})

    # 2. Transcribe
    transcribed_text = await stt_service.transcribe(audio_bytes)
    await transport.send_event(session_id, "transcription.completed", {"text": transcribed_text})

    # 3. Process candidate answer through interview agent
    await process_candidate_text(session_id, transcribed_text)


async def process_candidate_text(session_id: str, candidate_text: str):
    async with AsyncSessionLocal() as db:
        stmt = select(Interview).where(Interview.id == session_id).options(selectinload(Interview.messages))
        res = await db.execute(stmt)
        interview = res.scalar_one_or_none()
        if not interview or interview.status == "completed":
            return

        # Save candidate message
        cand_msg = Message(
            interview_id=session_id,
            speaker="candidate",
            text=candidate_text.strip()
        )
        db.add(cand_msg)
        await db.commit()

        # Refresh messages
        stmt = select(Interview).where(Interview.id == session_id).options(selectinload(Interview.messages))
        res = await db.execute(stmt)
        interview = res.scalar_one()

        ai_questions_count = sum(1 for m in interview.messages if m.speaker == "ai")
        msg_history = [{"speaker": m.speaker, "text": m.text} for m in interview.messages]

        # 4. agent.thinking
        await transport.send_event(session_id, "agent.thinking", {"status": "generating_question"})

        # Generate response
        agent_resp = await agent.get_next_question(
            role=interview.role,
            difficulty=interview.difficulty,
            questions_asked=ai_questions_count,
            messages=msg_history,
            latest_answer=candidate_text,
            duration_minutes=interview.duration
        )

        ai_msg = Message(
            interview_id=session_id,
            speaker="ai",
            text=agent_resp.response
        )
        db.add(ai_msg)

        if not agent_resp.should_continue:
            interview.status = "completed"
            interview.ended_at = datetime.utcnow()

        await db.commit()

        # 5. agent.response
        await transport.send_event(session_id, "agent.response", {
            "text": agent_resp.response,
            "intent": agent_resp.intent,
            "skill": agent_resp.skill,
            "should_continue": agent_resp.should_continue
        })

        # 6. tts.started
        await transport.send_event(session_id, "tts.started", {"text": agent_resp.response})

        audio_bytes = await tts_service.synthesize(agent_resp.response)
        audio_b64 = base64.b64encode(audio_bytes).decode("utf-8")

        # 7. tts.completed
        await transport.send_event(session_id, "tts.completed", {
            "audio_b64": audio_b64,
            "audio_duration_sec": len(audio_bytes) / 32000.0
        })

        if not agent_resp.should_continue:
            await transport.send_event(session_id, "interview.completed", {"session_id": session_id})
