import logging
from typing import List, Dict, Any
from app.services.llm_service import LocalLLM
from app.schemas.interview import EvaluationStructured, SkillScoreSchema

logger = logging.getLogger(__name__)


class EvaluationService:
    def __init__(self, llm: LocalLLM = None):
        self.llm = llm or LocalLLM()

    async def evaluate_interview(
        self,
        role: str,
        difficulty: str,
        messages: List[Dict[str, Any]]
    ) -> EvaluationStructured:
        """
        Analyzes the full interview transcript using local LLM to generate an evidence-based evaluation.
        """
        transcript = ""
        for msg in messages:
            speaker = "AI Interviewer" if msg.get("speaker") == "ai" else "Candidate"
            text = msg.get("text", "")
            transcript += f"{speaker}: {text}\n"

        prompt = f"""You are a Principal AI Recruiter and Senior Technical Evaluator.
Analyze the following interview transcript for a candidate interviewed for the role of '{role}' at '{difficulty}' difficulty.

Transcript:
{transcript if transcript else "Candidate did not answer questions."}

Your task is to provide an objective, evidence-based technical evaluation.

Instructions:
1. Provide overall_score and sub-scores (technical_score, communication_score, problem_solving_score, role_fit_score) on a scale of 0.0 to 10.0.
2. Select a final recommendation from: 'Strong Hire', 'Hire', 'Weak Hire', or 'No Hire'.
3. Write a concise executive summary.
4. List key strengths and weaknesses.
5. Provide skill_evaluations for key technical skills relevant to {role}, including explicit evidence quoted or derived from what the candidate said in the transcript.

Return ONLY a structured JSON response matching the schema.
"""

        messages_for_llm = [
            {"role": "system", "content": "You are a fair, precise technical recruitment evaluator."},
            {"role": "user", "content": prompt}
        ]

        logger.info(f"Evaluating transcript of {len(messages)} messages for {role}...")
        evaluation: EvaluationStructured = await self.llm.generate_structured(
            messages_for_llm,
            EvaluationStructured
        )

        return evaluation
