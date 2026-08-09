import pytest
from app.services.interview_agent import InterviewAgent
from app.services.llm_service import LocalLLM
from app.schemas.interview import AgentResponseStructured


@pytest.mark.asyncio
async def test_agent_question_generation():
    llm = LocalLLM()
    agent = InterviewAgent(llm=llm)

    response = await agent.get_next_question(
        role="Software Engineer",
        difficulty="Intermediate",
        questions_asked=1,
        messages=[
            {"speaker": "ai", "text": "Tell me about a challenging technical project."},
            {"speaker": "candidate", "text": "I built an API using FastAPI and Redis caching."}
        ],
        latest_answer="I built an API using FastAPI and Redis caching.",
        duration_minutes=10
    )

    assert isinstance(response, AgentResponseStructured)
    assert len(response.response) > 0
    assert response.should_continue is True


def test_llm_json_extraction():
    llm = LocalLLM()
    raw_text = '```json\n{"response": "Why Redis?", "intent": "follow_up", "skill": "Caching", "difficulty": "intermediate", "should_continue": true}\n```'
    extracted = llm._extract_json(raw_text)
    assert extracted is not None
    assert extracted["response"] == "Why Redis?"
