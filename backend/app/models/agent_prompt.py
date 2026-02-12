"""Agent prompt configuration per version."""
from sqlalchemy import Column, Integer, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base


class AgentPrompt(Base):
    __tablename__ = "agent_prompts"

    id = Column(Integer, primary_key=True, autoincrement=True)
    version_id = Column(Integer, ForeignKey("agent_versions.id", ondelete="CASCADE"), nullable=False)

    system_prompt = Column(Text, nullable=False, default="")
    user_template_prompt = Column(Text, nullable=False, default="")
    instructions = Column(Text, nullable=True)
    constraints = Column(Text, nullable=True)
    expected_behavior = Column(Text, nullable=True)
    data_mapping_definition = Column(JSON, nullable=True)

    version = relationship("AgentVersion", back_populates="prompt")
