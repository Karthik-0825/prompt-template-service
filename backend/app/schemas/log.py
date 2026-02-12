"""Execution log schemas."""
from datetime import datetime
from typing import Any, Optional
from pydantic import BaseModel


class ExecutionLogResponse(BaseModel):
    id: int
    version_id: int
    input_data: dict[str, Any]
    output_data: Optional[dict[str, Any]] = None
    success: bool
    error_message: Optional[str] = None
    executed_at: datetime
    duration_ms: Optional[int] = None

    class Config:
        from_attributes = True


class ExecutionLogListResponse(BaseModel):
    logs: list[ExecutionLogResponse]
    total: int
