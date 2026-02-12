"""Agent and version API routes."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.agent import AgentCreate, AgentUpdate, AgentResponse, AgentListResponse
from app.schemas.version import (
    AgentVersionCreate,
    AgentVersionResponse,
    AgentVersionListResponse,
    FullVersionResponse,
    CreateVersionRequest,
)
from app.services.agent_service import AgentService

router = APIRouter(prefix="/agents", tags=["agents"])


@router.post("", response_model=AgentResponse)
def create_agent(payload: AgentCreate, db: Session = Depends(get_db)):
    service = AgentService(db)
    agent = service.create_agent(payload)
    return agent


@router.get("", response_model=AgentListResponse)
def list_agents(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    service = AgentService(db)
    agents, total = service.list_agents(skip=skip, limit=limit)
    return AgentListResponse(agents=agents, total=total)


@router.get("/{agent_id}", response_model=AgentResponse)
def get_agent(agent_id: int, db: Session = Depends(get_db)):
    service = AgentService(db)
    agent = service.get_agent(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent


@router.put("/{agent_id}", response_model=AgentResponse)
def update_agent(agent_id: int, payload: AgentUpdate, db: Session = Depends(get_db)):
    service = AgentService(db)
    agent = service.update_agent(agent_id, payload)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent


@router.post("/{agent_id}/versions", response_model=AgentVersionResponse)
def create_version(
    agent_id: int,
    payload: CreateVersionRequest | None = None,
    db: Session = Depends(get_db),
):
    service = AgentService(db)
    body = payload or CreateVersionRequest()
    version = service.create_version_from_snapshot(
        agent_id, AgentVersionCreate(notes=body.notes or ""), body.snapshot
    )
    if not version:
        raise HTTPException(status_code=404, detail="Agent not found")
    return version


@router.get("/{agent_id}/versions", response_model=AgentVersionListResponse)
def list_versions(agent_id: int, db: Session = Depends(get_db)):
    service = AgentService(db)
    versions = service.get_agent_versions(agent_id)
    return AgentVersionListResponse(versions=versions, total=len(versions))


@router.get("/{agent_id}/versions/{version_id}", response_model=FullVersionResponse)
def get_version(agent_id: int, version_id: int, db: Session = Depends(get_db)):
    service = AgentService(db)
    full = service.get_full_version(version_id)
    if not full or full.agent_id != agent_id:
        raise HTTPException(status_code=404, detail="Version not found")
    return full
