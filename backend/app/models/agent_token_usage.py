"""Token usage per execution (cost awareness)."""
from datetime import datetime
from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class AgentTokenUsage(Base):
    __tablename__ = "agent_token_usage"

    id = Column(Integer, primary_key=True, autoincrement=True)
    version_id = Column(Integer, ForeignKey("agent_versions.id", ondelete="CASCADE"), nullable=False)
    execution_log_id = Column(Integer, ForeignKey("agent_execution_logs.id", ondelete="SET NULL"), nullable=True)

    input_tokens = Column(Integer, nullable=False, default=0)
    output_tokens = Column(Integer, nullable=False, default=0)
    estimated_cost = Column(Float, nullable=True)
    recorded_at = Column(DateTime, default=datetime.utcnow)

    version = relationship("AgentVersion", back_populates="token_usage")
    execution_log = relationship("AgentExecutionLog", back_populates="token_usage")
