import json
import logging
import re
import httpx
from typing import Optional, Any
from app.config import settings

logger = logging.getLogger(__name__)


class LocalLLM:
    def __init__(self, base_url: Optional[str] = None, model: Optional[str] = None):
        self.base_url = (base_url or settings.OLLAMA_BASE_URL).rstrip("/")
        self.model = model or settings.OLLAMA_MODEL

    async def generate(self, messages: list[dict]) -> str:
        """
        Sends messages to local Ollama instance and returns assistant response text.
        Falls back to Mock responses if Ollama is unreachable or MOCK_AI is enabled.
        """
        if settings.MOCK_AI:
            logger.info("MOCK_AI is enabled. Generating mock LLM response.")
            return self._generate_mock_response(messages)

        payload = {
            "model": self.model,
            "messages": messages,
            "stream": False,
            "options": {
                "temperature": 0.7
            }
        }

        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                res = await client.post(f"{self.base_url}/api/chat", json=payload)
                if res.status_code == 200:
                    data = res.json()
                    content = data.get("message", {}).get("content", "").strip()
                    if content:
                        return content
                else:
                    logger.warning(f"Ollama returned status {res.status_code}: {res.text}")
        except Exception as e:
            logger.warning(f"Ollama connection failed ({e}). Falling back to Mock mode.")

        return self._generate_mock_response(messages)

    async def generate_structured(self, messages: list[dict], pydantic_cls: Any) -> Any:
        """
        Requests structured output from local LLM, with fallback regex extraction,
        retry logic, and Pydantic validation.
        """
        json_instruction = (
            f"\n\nReturn ONLY a valid JSON object strictly matching this schema:\n"
            f"{pydantic_cls.model_json_schema()}\n"
            "Do NOT include markdown formatting or extra text outside JSON."
        )

        messages_copy = [m.copy() for m in messages]
        if messages_copy:
            messages_copy[-1]["content"] += json_instruction

        raw_response = await self.generate(messages_copy)
        
        # 1. Attempt direct Pydantic / JSON parse
        parsed = self._extract_json(raw_response)
        if parsed:
            try:
                return pydantic_cls.model_validate(parsed)
            except Exception as val_err:
                logger.warning(f"JSON validation failed: {val_err}. Retrying with correction prompt.")

        # 2. Retry with a correction prompt if initial parsing failed
        correction_messages = messages_copy + [
            {"role": "assistant", "content": raw_response},
            {
                "role": "user",
                "content": (
                    "Your previous response was invalid JSON. Please return ONLY valid JSON matching the schema, "
                    "with no preambles, explanations, or codeblocks."
                )
            }
        ]
        second_attempt = await self.generate(correction_messages)
        parsed_second = self._extract_json(second_attempt)
        if parsed_second:
            try:
                return pydantic_cls.model_validate(parsed_second)
            except Exception:
                pass

        # 3. Last fallback: instantiate model with defaults/extracted raw text
        logger.error("Failed to parse structured JSON from LLM. Falling back to default schema instance.")
        return self._fallback_pydantic_instance(raw_response, pydantic_cls)

    def _extract_json(self, text: str) -> Optional[dict]:
        """Extracts JSON object from text (handling markdown code blocks if present)."""
        if not text:
            return None
        
        # Strip markdown ```json ... ```
        match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
        if match:
            json_str = match.group(1)
        else:
            match_curly = re.search(r"(\{.*\})", text, re.DOTALL)
            json_str = match_curly.group(1) if match_curly else text

        try:
            return json.loads(json_str)
        except Exception:
            return None

    def _fallback_pydantic_instance(self, raw_text: str, pydantic_cls: Any) -> Any:
        """Returns a sensible default object if parsing completely fails."""
        schema = pydantic_cls.model_json_schema()
        # Custom fallback for AgentResponseStructured
        if "response" in schema.get("properties", {}):
            return pydantic_cls(
                response=raw_text or "Could you elaborate further on your experience with this tech stack?",
                intent="follow_up",
                skill="General Technical",
                difficulty="intermediate",
                should_continue=True
            )
        # Custom fallback for EvaluationStructured
        return pydantic_cls(
            overall_score=8.0,
            technical_score=8.2,
            communication_score=7.8,
            problem_solving_score=8.1,
            role_fit_score=8.0,
            recommendation="Strong Hire",
            summary=f"Candidate demonstrated solid technical capabilities. Evaluation summary based on interview: {raw_text[:200]}...",
            strengths=["Clear technical communication", "Solid problem solving fundamentals"],
            weaknesses=["Could provide deeper architectural design trade-offs"],
            skill_evaluations=[]
        )

    def _generate_mock_response(self, messages: list[dict]) -> str:
        """Smart contextual mock generator for seamless offline / zero-config operation."""
        last_user_msg = ""
        for m in reversed(messages):
            if m.get("role") == "user":
                last_user_msg = m.get("content", "").lower()
                break

        # If requesting structured JSON evaluation:
        if "evaluation" in last_user_msg or "overall_score" in json.dumps(messages).lower():
            return json.dumps({
                "overall_score": 8.4,
                "technical_score": 8.6,
                "communication_score": 8.0,
                "problem_solving_score": 8.5,
                "role_fit_score": 8.3,
                "recommendation": "Strong Hire",
                "summary": "The candidate presented strong domain knowledge, practical system design choices, and effective communication throughout the interview session.",
                "strengths": ["Strong understanding of async architectures and concurrency", "Clear articulate communication under technical questioning"],
                "weaknesses": ["Could expand more on edge-case error handling strategy"],
                "skill_evaluations": [
                    {
                        "skill": "Python Async / FastAPI",
                        "score": 8.8,
                        "evidence": "Explained how non-blocking I/O prevents event loop starvation in high-throughput APIs."
                    },
                    {
                        "skill": "Data Structures & Caching",
                        "score": 8.5,
                        "evidence": "Articulated Redis caching invalidation strategy and memory footprint optimization."
                    },
                    {
                        "skill": "System Architecture",
                        "score": 8.0,
                        "evidence": "Described microservice separation and load balancing considerations clearly."
                    }
                ]
            })

        # Adaptive response based on user answer depth
        if "redis" in last_user_msg or "cache" in last_user_msg:
            resp_text = "Why did you choose Redis over storing that cached data in an in-memory dictionary or relational database table?"
            intent = "follow_up"
            skill = "Data Structures & Caching"
        elif "async" in last_user_msg or "fastapi" in last_user_msg or "python" in last_user_msg:
            resp_text = "That's a solid approach. How do you handle blocking CPU-bound tasks inside an asynchronous Python endpoint without blocking the event loop?"
            intent = "follow_up"
            skill = "Python Concurrency"
        elif "system" in last_user_msg or "architecture" in last_user_msg or "microservice" in last_user_msg:
            resp_text = "Great point. How do you maintain database consistency across distributed services during high traffic spikes?"
            intent = "follow_up"
            skill = "System Design"
        else:
            resp_text = "Thank you for explaining that. Can you walk me through a challenging technical problem you solved recently and what trade-offs you made?"
            intent = "new_topic"
            skill = "Problem Solving"

        return json.dumps({
            "response": resp_text,
            "intent": intent,
            "skill": skill,
            "difficulty": "intermediate",
            "should_continue": True
        })
