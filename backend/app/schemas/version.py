"""Agent version and full configuration schemas."""
from datetime import datetime
from typing import Any, Optional
from pydantic import BaseModel, Field


class AgentVersionCreate(BaseModel):
    notes: Optional[str] = Field(None, max_length=500)


# Nested config schemas for full version payload
class PromptConfig(BaseModel):
    system_prompt: str = ""
    user_template_prompt: str = ""
    instructions: Optional[str] = None
    constraints: Optional[str] = None
    expected_behavior: Optional[str] = None
    data_mapping_definition: Optional[dict[str, Any]] = None


class LLMConfig(BaseModel):
    model_name: str = "gpt-4"
    temperature: float = 0.7
    max_input_tokens: int = 4096
    max_output_tokens: int = 1024
    top_p: Optional[float] = 1.0
    frequency_penalty: Optional[float] = 0.0
    presence_penalty: Optional[float] = 0.0


class InputSchemaConfig(BaseModel):
    input_schema: dict[str, Any] = Field(default_factory=dict)
    required_fields: Optional[list[str]] = None
    validation_rules: Optional[dict[str, Any]] = None


class OutputSchemaConfig(BaseModel):
    output_schema: dict[str, Any] = Field(default_factory=dict)
    scoring_fields: Optional[list[str]] = None
    classification_categories: Optional[list[str]] = None
    validation_rules: Optional[dict[str, Any]] = None
    deterministic_mode: bool = False


class ExampleConfig(BaseModel):
    example_input: dict[str, Any]
    example_output: dict[str, Any]
    sort_order: int = 0


class CostEstimate(BaseModel):
    estimated_input_tokens: Optional[int] = None
    estimated_output_tokens: Optional[int] = None
    estimated_cost_per_call: Optional[float] = None


class AgentVersionResponse(BaseModel):
    id: int
    agent_id: int
    version_number: int
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class FullVersionResponse(BaseModel):
    id: int
    agent_id: int
    version_number: int
    notes: Optional[str] = None
    created_at: datetime
    prompt: Optional[PromptConfig] = None
    llm_config: Optional[LLMConfig] = None
    input_schema: Optional[InputSchemaConfig] = None
    output_schema: Optional[OutputSchemaConfig] = None
    examples: list[ExampleConfig] = []
    cost_estimate: Optional[CostEstimate] = None


class AgentVersionListResponse(BaseModel):
    versions: list[AgentVersionResponse]
    total: int


# Payload for creating/updating a full version (used by services)
class VersionSnapshot(BaseModel):
    prompt: Optional[PromptConfig] = None
    llm_config: Optional[LLMConfig] = None
    input_schema: Optional[InputSchemaConfig] = None
    output_schema: Optional[OutputSchemaConfig] = None
    examples: list[ExampleConfig] = []
    cost_estimate: Optional[CostEstimate] = None


class CreateVersionRequest(BaseModel):
    """Request body for creating a new version (optional notes + full snapshot)."""
    notes: Optional[str] = Field(None, max_length=500)
    snapshot: Optional[VersionSnapshot] = None
