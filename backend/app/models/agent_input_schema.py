"""Input schema definition per agent version."""
from sqlalchemy import Column, Integer, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base


class AgentInputSchema(Base):
    __tablename__ = "agent_input_schemas"

    id = Column(Integer, primary_key=True, autoincrement=True)
    version_id = Column(Integer, ForeignKey("agent_versions.id", ondelete="CASCADE"), nullable=False)

    input_schema = Column(JSON, nullable=False)
    required_fields = Column(JSON, nullable=True)
    validation_rules = Column(JSON, nullable=True)

    version = relationship("AgentVersion", back_populates="input_schema")
