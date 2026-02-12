"""Pydantic schemas for Prompt Templates."""
from datetime import datetime
from typing import Optional, Dict, List
from pydantic import BaseModel, Field, field_validator


class PromptVariableBase(BaseModel):
    """Base schema for prompt variable."""
    variable_name: str = Field(..., min_length=1, max_length=100)
    is_required: bool = True
    sample_value: Optional[str] = Field(None, max_length=500)
    description: Optional[str] = None


class PromptVariableCreate(PromptVariableBase):
    """Schema for creating a prompt variable."""
    pass


class PromptVariableResponse(PromptVariableBase):
    """Schema for prompt variable response."""
    id: int
    template_id: int

    class Config:
        from_attributes = True


class PromptVersionBase(BaseModel):
    """Base schema for prompt version."""
    version_number: str = Field(..., min_length=1, max_length=50)
    template_content: str = Field(..., min_length=1)
    is_active_version: bool = False


class PromptVersionCreate(PromptVersionBase):
    """Schema for creating a prompt version."""
    pass


class PromptVersionResponse(PromptVersionBase):
    """Schema for prompt version response."""
    id: int
    template_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class PromptTemplateBase(BaseModel):
    """Base schema for prompt template."""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = Field(None, max_length=100)
    is_active: bool = True


class PromptTemplateCreate(PromptTemplateBase):
    """Schema for creating a prompt template."""
    template_content: str = Field(..., min_length=1)
    version_number: str = Field(default="1.0.0", max_length=50)
    variables: Optional[List[PromptVariableCreate]] = None


class PromptTemplateUpdate(BaseModel):
    """Schema for updating a prompt template."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = Field(None, max_length=100)
    is_active: Optional[bool] = None
    template_content: Optional[str] = None
    version_number: Optional[str] = Field(None, max_length=50)


class PromptTemplateResponse(PromptTemplateBase):
    """Schema for prompt template response."""
    id: int
    created_at: datetime
    updated_at: datetime
    versions: List[PromptVersionResponse] = []
    variables: List[PromptVariableResponse] = []

    class Config:
        from_attributes = True


class PromptTemplateListResponse(BaseModel):
    """Schema for prompt template list response."""
    id: int
    name: str
    description: Optional[str]
    category: Optional[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime
    active_version: Optional[str] = None

    class Config:
        from_attributes = True


class PromptRenderRequest(BaseModel):
    """Schema for prompt rendering request."""
    template_id: int
    variables: Dict[str, str] = Field(default_factory=dict)
    version_id: Optional[int] = None

    @field_validator('variables')
    @classmethod
    def validate_variables(cls, v):
        """Validate variables dictionary."""
        if not isinstance(v, dict):
            raise ValueError("variables must be a dictionary")
        return v


class PromptRenderResponse(BaseModel):
    """Schema for prompt rendering response."""
    rendered_prompt: str
    template_id: int
    version_number: Optional[str] = None
    used_variables: Dict[str, str]
