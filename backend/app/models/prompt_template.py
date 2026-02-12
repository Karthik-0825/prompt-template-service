"""Prompt Template database models."""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from app.database import Base


class PromptTemplate(Base):
    """Prompt Template model."""
    __tablename__ = "prompt_templates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    category = Column(String(100), nullable=True, index=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    versions = relationship("PromptVersion", back_populates="template", cascade="all, delete-orphan")
    variables = relationship("PromptVariable", back_populates="template", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<PromptTemplate(id={self.id}, name='{self.name}')>"


class PromptVersion(Base):
    """Prompt Version model."""
    __tablename__ = "prompt_versions"

    id = Column(Integer, primary_key=True, index=True)
    template_id = Column(Integer, ForeignKey("prompt_templates.id", ondelete="CASCADE"), nullable=False, index=True)
    version_number = Column(String(50), nullable=False)
    template_content = Column(Text, nullable=False)
    is_active_version = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    template = relationship("PromptTemplate", back_populates="versions")

    def __repr__(self):
        return f"<PromptVersion(id={self.id}, template_id={self.template_id}, version='{self.version_number}')>"


class PromptVariable(Base):
    """Prompt Variable model."""
    __tablename__ = "prompt_variables"

    id = Column(Integer, primary_key=True, index=True)
    template_id = Column(Integer, ForeignKey("prompt_templates.id", ondelete="CASCADE"), nullable=False, index=True)
    variable_name = Column(String(100), nullable=False)
    is_required = Column(Boolean, default=True, nullable=False)
    sample_value = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)

    # Relationships
    template = relationship("PromptTemplate", back_populates="variables")

    def __repr__(self):
        return f"<PromptVariable(id={self.id}, template_id={self.template_id}, name='{self.variable_name}')>"
