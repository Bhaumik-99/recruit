import uuid
from datetime import datetime
from sqlalchemy import String, Integer, Float, Text, ForeignKey, DateTime, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.session import Base


class Interview(Base):
    __tablename__ = "interviews"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    candidate_name: Mapped[str] = mapped_column(String(100), default="Candidate")
    role: Mapped[str] = mapped_column(String(100), default="Software Engineer")
    difficulty: Mapped[str] = mapped_column(String(50), default="Intermediate")
    duration: Mapped[int] = mapped_column(Integer, default=10) # in minutes
    status: Mapped[str] = mapped_column(String(50), default="in_progress") # pending, in_progress, completed, failed
    started_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    ended_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    messages: Mapped[list["Message"]] = relationship("Message", back_populates="interview", cascade="all, delete-orphan")
    evaluation: Mapped["Evaluation | None"] = relationship("Evaluation", back_populates="interview", uselist=False, cascade="all, delete-orphan")


class Message(Base):
    __tablename__ = "messages"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    interview_id: Mapped[str] = mapped_column(String(36), ForeignKey("interviews.id"))
    speaker: Mapped[str] = mapped_column(String(20)) # ai or candidate
    text: Mapped[str] = mapped_column(Text)
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    audio_duration: Mapped[float | None] = mapped_column(Float, nullable=True) # in seconds

    interview: Mapped["Interview"] = relationship("Interview", back_populates="messages")


class Evaluation(Base):
    __tablename__ = "evaluations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    interview_id: Mapped[str] = mapped_column(String(36), ForeignKey("interviews.id"), unique=True)
    overall_score: Mapped[float] = mapped_column(Float)
    technical_score: Mapped[float] = mapped_column(Float)
    communication_score: Mapped[float] = mapped_column(Float)
    problem_solving_score: Mapped[float] = mapped_column(Float)
    role_fit_score: Mapped[float] = mapped_column(Float)
    recommendation: Mapped[str] = mapped_column(String(50)) # Strong Hire, Hire, Weak Hire, No Hire
    summary: Mapped[str] = mapped_column(Text)
    strengths: Mapped[list[str]] = mapped_column(JSON)
    weaknesses: Mapped[list[str]] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    interview: Mapped["Interview"] = relationship("Interview", back_populates="evaluation")
    skill_scores: Mapped[list["SkillScore"]] = relationship("SkillScore", back_populates="evaluation", cascade="all, delete-orphan")


class SkillScore(Base):
    __tablename__ = "skill_scores"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    evaluation_id: Mapped[str] = mapped_column(String(36), ForeignKey("evaluations.id"))
    skill: Mapped[str] = mapped_column(String(100))
    score: Mapped[float] = mapped_column(Float)
    evidence: Mapped[str] = mapped_column(Text)

    evaluation: Mapped["Evaluation"] = relationship("Evaluation", back_populates="skill_scores")
