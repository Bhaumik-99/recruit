import logging
from typing import Dict, Any, List
from app.services.llm_service import LocalLLM
from app.schemas.interview import AgentResponseStructured

logger = logging.getLogger(__name__)

ROLE_SKILLS_MAP: Dict[str, List[str]] = {
    "Software Engineer": ["Python Fundamentals", "Data Structures & Algorithms", "System Design", "Concurrency & APIs", "Problem Solving"],
    "ML Engineer": ["Machine Learning Algorithms", "PyTorch / TensorFlow", "Model Deployment & Serving", "Data Pipelines", "MLOps"],
    "Data Scientist": ["Exploratory Data Analysis", "Statistical Modeling", "SQL & Big Query", "Experimental Design", "Feature Engineering"],
    "Product Manager": ["Product Vision & Roadmap", "User Experience & Analytics", "Prioritization Frameworks", "Stakeholder Communication", "Technical Fluency"],
    "Data Analyst": ["SQL & Data Transformation", "Data Visualization", "Business Intelligence", "Metrics & KPIs", "A/B Testing Analysis"]
}


class InterviewAgent:
    def __init__(self, llm: LocalLLM = None):
        self.llm = llm or LocalLLM()

    def get_role_skills(self, role: str) -> List[str]:
        return ROLE_SKILLS_MAP.get(role, ROLE_SKILLS_MAP["Software Engineer"])

    async def get_next_question(
        self,
        role: str,
        difficulty: str,
        questions_asked: int,
        messages: List[Dict[str, str]],
        latest_answer: str,
        duration_minutes: int = 10
    ) -> AgentResponseStructured:
        skills = self.get_role_skills(role)
        current_skill_index = min(questions_asked // 2, len(skills) - 1)
        current_skill = skills[current_skill_index]

        # Calculate approximate remaining time in seconds
        elapsed_seconds = questions_asked * 75  # ~1.15 min per exchange
        total_seconds = duration_minutes * 60
        remaining_seconds = max(0, total_seconds - elapsed_seconds)

        interview_state = {
            "role": role,
            "difficulty": difficulty,
            "skills": skills,
            "questions_asked": questions_asked,
            "current_skill": current_skill,
            "remaining_time": remaining_seconds
        }

        # Build formatted conversation history
        formatted_conversation = ""
        for m in messages[-10:]: # last 10 turns
            speaker_label = "AI Interviewer" if m.get("speaker") == "ai" else "Candidate"
            formatted_conversation += f"{speaker_label}: {m.get('text')}\n"

        system_prompt = f"""You are an AI technical interviewer conducting a real-time voice interview.
Your goal is to evaluate the candidate fairly and naturally.

Role:
{role}

Difficulty:
{difficulty}

Skills to evaluate:
{", ".join(skills)}

Interview State:
- Questions Asked: {questions_asked}
- Current Focus Skill: {current_skill}
- Time Remaining (seconds): {remaining_seconds}

Rules:
1. Ask one question at a time.
2. Keep responses concise (1-3 sentences) because they will be converted to speech.
3. Adapt questions based on previous answers.
4. Ask follow-up questions when an answer lacks depth.
5. Do not repeat questions.
6. Increase difficulty when the candidate performs well.
7. Decrease difficulty when the candidate struggles.
8. Focus on the selected role's skills.
9. Never reveal internal scores.
10. Maintain a professional conversational tone.
11. Do not give unnecessary explanations.
12. End the interview when the time limit or evaluation requirements are satisfied (set should_continue to false).

Conversation:
{formatted_conversation if formatted_conversation else "No conversation yet. Greet the candidate and ask the first technical question."}

Latest candidate answer:
{latest_answer if latest_answer else "Initial greeting."}
"""

        messages_for_llm = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Generate the next interviewer response for {role} role focused on {current_skill}."}
        ]

        logger.info(f"Generating question {questions_asked + 1} for role '{role}', focus skill '{current_skill}'...")
        
        response_structured: AgentResponseStructured = await self.llm.generate_structured(
            messages_for_llm,
            AgentResponseStructured
        )

        return response_structured
