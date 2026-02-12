"""Agent version model - full snapshot per version."""
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class AgentVersion(Base):
    __tablename__ = "agent_versions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    agent_id = Column(Integer, ForeignKey("agents.id", ondelete="CASCADE"), nullable=False)
    version_number = Column(Integer, nullable=False)
    notes = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    agent = relationship("Agent", back_populates="versions", foreign_keys=[agent_id])
    prompt = relationship("AgentPrompt", back_populates="version", uselist=False, cascade="all, delete-orphan")
    llm_config = relationship("AgentLLMConfig", back_populates="version", uselist=False, cascade="all, delete-orphan")
    input_schema = relationship("AgentInputSchema", back_populates="version", uselist=False, cascade="all, delete-orphan")
    output_schema = relationship("AgentOutputSchema", back_populates="version", uselist=False, cascade="all, delete-orphan")
    examples = relationship("AgentExample", back_populates="version", cascade="all, delete-orphan")
    execution_logs = relationship("AgentExecutionLog", back_populates="version", cascade="all, delete-orphan")
    token_usage = relationship("AgentTokenUsage", back_populates="version", cascade="all, delete-orphan")
