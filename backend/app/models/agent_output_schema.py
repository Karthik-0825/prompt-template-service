"""Output schema definition per agent version."""
from sqlalchemy import Column, Integer, Boolean, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base


class AgentOutputSchema(Base):
    __tablename__ = "agent_output_schemas"

    id = Column(Integer, primary_key=True, autoincrement=True)
    version_id = Column(Integer, ForeignKey("agent_versions.id", ondelete="CASCADE"), nullable=False)

    output_schema = Column(JSON, nullable=False)
    scoring_fields = Column(JSON, nullable=True)
    classification_categories = Column(JSON, nullable=True)
    validation_rules = Column(JSON, nullable=True)
    deterministic_mode = Column(Boolean, nullable=False, default=False)

    version = relationship("AgentVersion", back_populates="output_schema")
