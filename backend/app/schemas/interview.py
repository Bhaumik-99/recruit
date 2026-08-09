from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field


# --- API Request & Response Schemas ---

class InterviewCreate(BaseModel):
    candidate_name: str = Field(default="Candidate")
    role: str = Field(default="Software Engineer")
    difficulty: str = Field(default="Intermediate")
    duration: int = Field(default=10, description="Duration in minutes")


class MessageSchema(BaseModel):
    id: str
    speaker: Literal["ai", "candidate"]
    text: str
    timestamp: datetime
    audio_duration: Optional[float] = None

    class Config:
        from_attributes = True


class InterviewSessionResponse(BaseModel):
    id: str
    candidate_name: str
    role: str
    difficulty: str
    duration: int
    status: str
    started_at: datetime
    ended_at: Optional[datetime] = None
    messages: list[MessageSchema] = []

    class Config:
        from_attributes = True


class UserMessageRequest(BaseModel):
    text: str


class SkillScoreSchema(BaseModel):
    skill: str
    score: float
    evidence: str

    class Config:
        from_attributes = True


class EvaluationResponse(BaseModel):
    id: str
    interview_id: str
    overall_score: float
    technical_score: float
    communication_score: float
    problem_solving_score: float
    role_fit_score: float
    recommendation: str
    summary: str
    strengths: list[str]
    weaknesses: list[str]
    skill_scores: list[SkillScoreSchema] = []
    
    # Calculated Analytics
    interview_duration_formatted: Optional[str] = None
    questions_asked: Optional[int] = None
    candidate_speaking_pct: Optional[float] = None
    ai_speaking_pct: Optional[float] = None
    average_response_time_sec: Optional[float] = None

    class Config:
        from_attributes = True


# --- Structured LLM Outputs ---

class AgentResponseStructured(BaseModel):
    response: str = Field(description="The response text to say to the candidate")
    intent: str = Field(default="follow_up", description="follow_up, new_topic, clarification, wrap_up")
    skill: str = Field(default="General Technical", description="The current skill being assessed")
    difficulty: str = Field(default="intermediate", description="beginner, intermediate, advanced")
    should_continue: bool = Field(default=True, description="Whether to continue the interview")


class EvaluationStructured(BaseModel):
    overall_score: float = Field(ge=0, le=10)
    technical_score: float = Field(ge=0, le=10)
    communication_score: float = Field(ge=0, le=10)
    problem_solving_score: float = Field(ge=0, le=10)
    role_fit_score: float = Field(ge=0, le=10)
    recommendation: str = Field(description="Strong Hire, Hire, Weak Hire, or No Hire")
    summary: str = Field(description="Comprehensive evaluation summary")
    strengths: list[str] = Field(description="Key observed strengths")
    weaknesses: list[str] = Field(description="Areas for improvement")
    skill_evaluations: list[SkillScoreSchema] = Field(default_factory=list)
