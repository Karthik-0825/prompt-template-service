"""Execute agent and list logs."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.execution import ExecuteRequest, ExecuteResponse
from app.schemas.log import ExecutionLogResponse, ExecutionLogListResponse
from app.services.execution_service import ExecutionService
from app.models import AgentExecutionLog

router = APIRouter(tags=["execute"])


@router.post("/agents/{agent_id}/execute", response_model=ExecuteResponse)
def execute_agent(agent_id: int, request: ExecuteRequest, db: Session = Depends(get_db)):
    service = ExecutionService(db)
    return service.execute(agent_id, request)


@router.get("/agents/{agent_id}/logs", response_model=ExecutionLogListResponse)
def get_agent_logs(
    agent_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    from app.models import Agent
    agent = db.query(Agent).filter(Agent.id == agent_id).first()
    if not agent or not agent.active_version_id:
        raise HTTPException(status_code=404, detail="Agent or active version not found")
    logs = (
        db.query(AgentExecutionLog)
        .filter(AgentExecutionLog.version_id == agent.active_version_id)
        .order_by(AgentExecutionLog.executed_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    total = (
        db.query(AgentExecutionLog)
        .filter(AgentExecutionLog.version_id == agent.active_version_id)
        .count()
    )
    return ExecutionLogListResponse(logs=logs, total=total)
