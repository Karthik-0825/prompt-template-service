"""Agent CRUD and version activation."""
from sqlalchemy.orm import Session

from app.models import Agent, AgentVersion
from app.schemas.agent import AgentCreate, AgentUpdate
from app.schemas.version import AgentVersionCreate, VersionSnapshot, FullVersionResponse, PromptConfig, LLMConfig, InputSchemaConfig, OutputSchemaConfig, ExampleConfig, CostEstimate
from app.services.version_service import VersionService


class AgentService:
    """Agent and version management."""

    def __init__(self, db: Session):
        self.db = db
        self.version_service = VersionService(db)

    def create_agent(self, payload: AgentCreate) -> Agent:
        agent = Agent(
            name=payload.name,
            description=payload.description,
            workflow_type=payload.workflow_type,
        )
        self.db.add(agent)
        self.db.flush()
        # Create initial version v1 with defaults
        v = self.version_service.create_version(agent.id, AgentVersionCreate(notes="Initial version"), None)
        agent.active_version_id = v.id
        self.db.add(agent)
        self.db.commit()
        self.db.refresh(agent)
        return agent

    def list_agents(self, skip: int = 0, limit: int = 100) -> tuple[list[Agent], int]:
        q = self.db.query(Agent)
        total = q.count()
        agents = q.order_by(Agent.updated_at.desc()).offset(skip).limit(limit).all()
        return agents, total

    def get_agent(self, agent_id: int) -> Agent | None:
        return self.db.query(Agent).filter(Agent.id == agent_id).first()

    def update_agent(self, agent_id: int, payload: AgentUpdate) -> Agent | None:
        agent = self.get_agent(agent_id)
        if not agent:
            return None
        if payload.name is not None:
            agent.name = payload.name
        if payload.description is not None:
            agent.description = payload.description
        if payload.workflow_type is not None:
            agent.workflow_type = payload.workflow_type
        if payload.active_version_id is not None:
            agent.active_version_id = payload.active_version_id
        self.db.add(agent)
        self.db.commit()
        self.db.refresh(agent)
        return agent

    def create_version_from_snapshot(
        self, agent_id: int, notes: str | None, snapshot: VersionSnapshot | None
    ) -> AgentVersion | None:
        agent = self.get_agent(agent_id)
        if not agent:
            return None
        version = self.version_service.create_version(
            agent_id, AgentVersionCreate(notes=notes or ""), snapshot
        )
        self.db.commit()
        self.db.refresh(version)
        return version

    def get_full_version(self, version_id: int) -> FullVersionResponse | None:
        return self.version_service.get_full_version(version_id)

    def get_agent_versions(self, agent_id: int) -> list[AgentVersion]:
        return self.db.query(AgentVersion).filter(AgentVersion.agent_id == agent_id).order_by(AgentVersion.version_number.desc()).all()
