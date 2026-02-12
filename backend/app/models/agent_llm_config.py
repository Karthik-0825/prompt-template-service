"""LLM configuration per agent version."""
from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class AgentLLMConfig(Base):
    __tablename__ = "agent_llm_configs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    version_id = Column(Integer, ForeignKey("agent_versions.id", ondelete="CASCADE"), nullable=False)

    model_name = Column(String(100), nullable=False, default="gpt-4")
    temperature = Column(Float, nullable=False, default=0.7)
    max_input_tokens = Column(Integer, nullable=False, default=4096)
    max_output_tokens = Column(Integer, nullable=False, default=1024)
    top_p = Column(Float, nullable=True, default=1.0)
    frequency_penalty = Column(Float, nullable=True, default=0.0)
    presence_penalty = Column(Float, nullable=True, default=0.0)

    version = relationship("AgentVersion", back_populates="llm_config")
