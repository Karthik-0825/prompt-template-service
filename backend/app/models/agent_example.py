"""Few-shot example per agent version."""
from sqlalchemy import Column, Integer, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base


class AgentExample(Base):
    __tablename__ = "agent_examples"

    id = Column(Integer, primary_key=True, autoincrement=True)
    version_id = Column(Integer, ForeignKey("agent_versions.id", ondelete="CASCADE"), nullable=False)

    example_input = Column(JSON, nullable=False)
    example_output = Column(JSON, nullable=False)
    sort_order = Column(Integer, nullable=False, default=0)

    version = relationship("AgentVersion", back_populates="examples")
