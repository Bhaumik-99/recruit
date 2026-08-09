# AI Recruiter — Local LLM Real-Time Voice Interview Platform

A production-style MVP of an **AI-powered voice recruitment platform** designed to simulate an AI recruiter conducting real-time adaptive technical interviews with candidates. 

The entire AI pipeline (LLM generation, Speech-to-Text transcription, and Text-to-Speech synthesis) runs **locally** without relying on paid cloud services like OpenAI, Gemini, or Claude.

---

## 🏗 Architecture Overview

```text
                    React + TypeScript (Vite + Tailwind CSS)
                                       │
                                 WebSocket / HTTP
                                       │
                                FastAPI Backend
                                       │
        ┌──────────────────────────────┼──────────────────────────────┐
        │                              │                              │
        ▼                              ▼                              ▼
   Whisper STT                   Interview Agent                 SQLite / Postgres
(faster-whisper)              (Ollama + Qwen3 8B)
        │                              │
        └──────────────┬───────────────┘
                       ▼
                   Piper TTS
                       │
                       ▼
                    Browser
```

### Transport Abstraction
The voice layer is built using an abstract transport interface (`BaseVoiceTransport`).
- **MVP Transport**: WebSockets (`WebSocketVoiceTransport`) for bi-directional audio binary & event JSON streaming.
- **Production Transport**: WebRTC/LiveKit (`LiveKitVoiceTransport`) stubbed and ready for high-concurrency production deployments without breaking local dev workflow.

---

## 🌟 Key Features

1. **Role & Difficulty Customization**: Choose between Software Engineer, ML Engineer, Data Scientist, Product Manager, or Data Analyst across Beginner, Intermediate, and Advanced levels.
2. **Adaptive AI Interviewer**: Dynamic question generation using local Qwen3 8B LLM based on previous answers, depth, remaining time, and role-specific skills.
3. **Local Voice Pipeline**:
   - **STT**: `faster-whisper` processes microphone audio locally on CPU/GPU.
   - **LLM**: Ollama runs `qwen3:8b` locally with Pydantic structured output validation.
   - **TTS**: Local Piper TTS synthesizes interviewer speech into audio playback.
4. **Real-Time Streaming UI**: Built with Apple design aesthetics — glowing animated orb avatar (`Listening`, `Thinking`, `Speaking`, `Idle`), auto-scrolling transcript timeline, live countdown timer.
5. **Evidence-Based Evaluation**: Post-interview analysis generates overall score, recommendation (`STRONG HIRE`, `HIRE`, `WEAK HIRE`, `NO HIRE`), score breakdown, strengths, weaknesses, and quoted transcript evidence per skill.
6. **Built-in Mock Fallback Mode**: Toggle `MOCK_AI=true` to instantly test and demonstrate the full interface even without pre-downloaded local model binaries.

---

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript & Vite
- **Styling**: Tailwind CSS (Apple design language palette, glassmorphism, SF Pro / Inter typography)
- **Routing**: React Router DOM v6
- **Real-Time**: WebSockets & MediaRecorder Web Audio API

### Backend
- **Framework**: Python 3.13 FastAPI & AsyncIO
- **Database**: Async SQLAlchemy with SQLite (`aiosqlite`) / PostgreSQL
- **Validation**: Pydantic v2
- **Audio Processing**: `faster-whisper`, Piper TTS, NumPy, SciPy

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+) & npm
- Python (3.10+)
- Ollama (installed & running locally)

### 1. Local AI Model Setup

#### Step 1: Install Ollama & Pull Model
```bash
# Download and install Ollama from https://ollama.com
# Pull local Qwen3 8B model (or qwen2.5:7b / qwen3:4b / llama3.2 depending on VRAM)
ollama pull qwen3:8b
```

#### Step 2: Verify Ollama is Running
```bash
curl http://localhost:11434/api/tags
```

---

### 2. Backend Installation & Launch

```bash
cd backend

# Create virtual environment (optional)
python -m venv venv
# Windows: venv\Scripts\activate
# Linux/macOS: source venv/bin/activate

# Install backend dependencies
pip install -r requirements.txt

# Start FastAPI dev server
python app/main.py
```
The FastAPI backend will start at `http://localhost:8000`.

---

### 3. Frontend Installation & Launch

```bash
cd frontend

# Install node dependencies
npm install

# Start Vite dev server
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env`:

```env
# Ollama Local LLM Settings
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen3:8b

# Speech Recognition Settings
WHISPER_MODEL=small

# Piper TTS Voice Model
PIPER_VOICE=en_US-lessac-medium

# Async Database URL
DATABASE_URL=sqlite+aiosqlite:///./interviews.db

# Development Fallback Mock Mode (Set to true if running without local model binaries)
MOCK_AI=false
```

---

## 📡 REST & WebSocket API Documentation

### REST Endpoints
- `POST /api/interviews` — Create a new interview session.
- `GET /api/interviews/{id}` — Fetch session details and conversation messages.
- `POST /api/interviews/{id}/message` — Process candidate text answer & generate AI audio response.
- `POST /api/interviews/{id}/audio` — Process candidate audio file via faster-whisper STT.
- `POST /api/interviews/{id}/complete` — Mark interview complete & trigger local LLM evaluation.
- `GET /api/interviews/{id}/results` — Retrieve evidence-backed score report & analytics.

### WebSocket Route
- `WS /ws/interview/{session_id}` — Bi-directional real-time event & audio stream:
  - Events: `interview.started`, `audio.processing`, `transcription.completed`, `agent.thinking`, `agent.response`, `tts.started`, `tts.completed`, `interview.completed`, `error`.

---

## 🐳 Docker Deployment

```bash
docker-compose up --build
```

---

## 🔮 Future Improvements
- Multi-lingual interview support (Spanish, Mandarin, German).
- LiveKit WebRTC cloud transport integration for sub-100ms latency.
- Video stream analysis for candidate non-verbal engagement signals.
