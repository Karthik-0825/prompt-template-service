"""Execution request/response schemas."""
from typing import Any, Optional
from pydantic import BaseModel


class ExecuteRequest(BaseModel):
    input_data: dict[str, Any]
    use_examples: bool = True


class ExecuteResponse(BaseModel):
    success: bool
    output_data: Optional[dict[str, Any]] = None
    error_message: Optional[str] = None
    execution_log_id: Optional[int] = None
    duration_ms: Optional[int] = None
    input_tokens: Optional[int] = None
    output_tokens: Optional[int] = None
    estimated_cost: Optional[float] = None
