"""Execution log per run."""
from datetime import datetime
from sqlalchemy import Column, Integer, Text, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from app.database import Base


class AgentExecutionLog(Base):
    __tablename__ = "agent_execution_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    version_id = Column(Integer, ForeignKey("agent_versions.id", ondelete="CASCADE"), nullable=False)

    input_data = Column(JSON, nullable=False)
    output_data = Column(JSON, nullable=True)
    success = Column(Boolean, nullable=False, default=True)
    error_message = Column(Text, nullable=True)
    executed_at = Column(DateTime, default=datetime.utcnow)
    duration_ms = Column(Integer, nullable=True)

    version = relationship("AgentVersion", back_populates="execution_logs")
    token_usage = relationship("AgentTokenUsage", back_populates="execution_log", uselist=False, cascade="all, delete-orphan")
