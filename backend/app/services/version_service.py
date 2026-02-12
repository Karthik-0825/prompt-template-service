"""Version CRUD and full snapshot read/write."""
from sqlalchemy.orm import Session, joinedload

from app.models import (
    AgentVersion,
    AgentPrompt,
    AgentLLMConfig,
    AgentInputSchema,
    AgentOutputSchema,
    AgentExample,
)
from app.schemas.version import (
    AgentVersionCreate,
    VersionSnapshot,
    FullVersionResponse,
    PromptConfig,
    LLMConfig,
    InputSchemaConfig,
    OutputSchemaConfig,
    ExampleConfig,
    CostEstimate,
)


class VersionService:
    """Create and load full agent versions."""

    def __init__(self, db: Session):
        self.db = db

    def _next_version_number(self, agent_id: int) -> int:
        from sqlalchemy import func
        r = self.db.query(func.coalesce(func.max(AgentVersion.version_number), 0)).filter(
            AgentVersion.agent_id == agent_id
        ).scalar()
        return int(r) + 1

    def create_version(
        self,
        agent_id: int,
        payload: AgentVersionCreate,
        snapshot: VersionSnapshot | None,
    ) -> AgentVersion:
        version_number = self._next_version_number(agent_id)
        version = AgentVersion(
            agent_id=agent_id,
            version_number=version_number,
            notes=payload.notes,
        )
        self.db.add(version)
        self.db.flush()

        if snapshot:
            if snapshot.prompt:
                self.db.add(AgentPrompt(
                    version_id=version.id,
                    system_prompt=snapshot.prompt.system_prompt,
                    user_template_prompt=snapshot.prompt.user_template_prompt,
                    instructions=snapshot.prompt.instructions,
                    constraints=snapshot.prompt.constraints,
                    expected_behavior=snapshot.prompt.expected_behavior,
                    data_mapping_definition=snapshot.prompt.data_mapping_definition,
                ))
            if snapshot.llm_config:
                self.db.add(AgentLLMConfig(
                    version_id=version.id,
                    model_name=snapshot.llm_config.model_name,
                    temperature=snapshot.llm_config.temperature,
                    max_input_tokens=snapshot.llm_config.max_input_tokens,
                    max_output_tokens=snapshot.llm_config.max_output_tokens,
                    top_p=snapshot.llm_config.top_p,
                    frequency_penalty=snapshot.llm_config.frequency_penalty,
                    presence_penalty=snapshot.llm_config.presence_penalty,
                ))
            if snapshot.input_schema:
                self.db.add(AgentInputSchema(
                    version_id=version.id,
                    input_schema=snapshot.input_schema.input_schema,
                    required_fields=snapshot.input_schema.required_fields,
                    validation_rules=snapshot.input_schema.validation_rules,
                ))
            if snapshot.output_schema:
                self.db.add(AgentOutputSchema(
                    version_id=version.id,
                    output_schema=snapshot.output_schema.output_schema,
                    scoring_fields=snapshot.output_schema.scoring_fields,
                    classification_categories=snapshot.output_schema.classification_categories,
                    validation_rules=snapshot.output_schema.validation_rules,
                    deterministic_mode=snapshot.output_schema.deterministic_mode,
                ))
            for ex in snapshot.examples or []:
                self.db.add(AgentExample(
                    version_id=version.id,
                    example_input=ex.example_input,
                    example_output=ex.example_output,
                    sort_order=ex.sort_order,
                ))
        else:
            # Defaults for new version
            self.db.add(AgentPrompt(version_id=version.id, system_prompt="", user_template_prompt=""))
            self.db.add(AgentLLMConfig(version_id=version.id))
            self.db.add(AgentInputSchema(version_id=version.id, input_schema={}))
            self.db.add(AgentOutputSchema(version_id=version.id, output_schema={}))

        self.db.flush()
        self.db.refresh(version)
        return version

    def get_full_version(self, version_id: int) -> FullVersionResponse | None:
        version = (
            self.db.query(AgentVersion)
            .options(
                joinedload(AgentVersion.prompt),
                joinedload(AgentVersion.llm_config),
                joinedload(AgentVersion.input_schema),
                joinedload(AgentVersion.output_schema),
                joinedload(AgentVersion.examples),
            )
            .filter(AgentVersion.id == version_id)
            .first()
        )
        if not version:
            return None

        prompt = None
        if version.prompt:
            prompt = PromptConfig(
                system_prompt=version.prompt.system_prompt or "",
                user_template_prompt=version.prompt.user_template_prompt or "",
                instructions=version.prompt.instructions,
                constraints=version.prompt.constraints,
                expected_behavior=version.prompt.expected_behavior,
                data_mapping_definition=version.prompt.data_mapping_definition,
            )

        llm_config = None
        if version.llm_config:
            llm_config = LLMConfig(
                model_name=version.llm_config.model_name,
                temperature=version.llm_config.temperature,
                max_input_tokens=version.llm_config.max_input_tokens,
                max_output_tokens=version.llm_config.max_output_tokens,
                top_p=version.llm_config.top_p,
                frequency_penalty=version.llm_config.frequency_penalty,
                presence_penalty=version.llm_config.presence_penalty,
            )

        input_schema = None
        if version.input_schema:
            input_schema = InputSchemaConfig(
                input_schema=version.input_schema.input_schema or {},
                required_fields=version.input_schema.required_fields,
                validation_rules=version.input_schema.validation_rules,
            )

        output_schema = None
        if version.output_schema:
            output_schema = OutputSchemaConfig(
                output_schema=version.output_schema.output_schema or {},
                scoring_fields=version.output_schema.scoring_fields,
                classification_categories=version.output_schema.classification_categories,
                validation_rules=version.output_schema.validation_rules,
                deterministic_mode=version.output_schema.deterministic_mode or False,
            )

        examples = []
        for ex in sorted(version.examples or [], key=lambda e: e.sort_order):
            examples.append(ExampleConfig(example_input=ex.example_input, example_output=ex.example_output, sort_order=ex.sort_order))

        return FullVersionResponse(
            id=version.id,
            agent_id=version.agent_id,
            version_number=version.version_number,
            notes=version.notes,
            created_at=version.created_at,
            prompt=prompt,
            llm_config=llm_config,
            input_schema=input_schema,
            output_schema=output_schema,
            examples=examples,
            cost_estimate=None,
        )
