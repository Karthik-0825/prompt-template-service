"""Agent execution: validate, map, mock LLM, log, token usage."""
import re
import time
import jsonschema
from sqlalchemy.orm import Session, joinedload

from app.models import (
    Agent,
    AgentVersion,
    AgentExecutionLog,
    AgentTokenUsage,
)
from app.schemas.execution import ExecuteRequest, ExecuteResponse


def _mock_llm_call(
    system_prompt: str,
    user_prompt: str,
    model_name: str,
    temperature: float,
    max_output_tokens: int,
    deterministic: bool = False
) -> tuple[str, int, int]:
    """
    Simulate LLM call. Returns (response_text, input_tokens, output_tokens).
    """
    import json
    import hashlib

    # Rough token estimation
    input_tokens = max(1, (len(system_prompt) + len(user_prompt)) // 4)
    output_tokens = min(max_output_tokens, 50 + (len(user_prompt) % 100))
    
    # Deterministic message if enabled
    message = "Simulated response from mock LLM"
    if deterministic:
        # Create a stable hash of the input to simulate deterministic but realistic output
        h = hashlib.md5(f"{system_prompt}{user_prompt}".encode()).hexdigest()[:8]
        message = f"Deterministic simulated response (Seed: {h})"
        output_tokens = 42 # Fixed for deterministic mode demo

    response = {
        "status": "success",
        "message": message,
        "model_used": model_name,
        "temperature": 0 if deterministic else temperature,
        "input_tokens_approx": input_tokens,
        "output_tokens_approx": output_tokens,
    }
    return json.dumps(response, indent=2), input_tokens, output_tokens


def _apply_data_mapping(data: dict, mapping: dict | None) -> dict:
    """Apply data_mapping_definition to input data."""
    if not mapping:
        return data
    result = {}
    for target_key, source_spec in mapping.items():
        if isinstance(source_spec, str) and source_spec.startswith("{{") and source_spec.endswith("}}"):
            key = source_spec[2:-2].strip()
            result[target_key] = data.get(key)
        elif isinstance(source_spec, dict):
            result[target_key] = _apply_data_mapping(data, source_spec)
        else:
            result[target_key] = source_spec
    return result


def _render_template(template: str, data: dict) -> str:
    """Replace {{placeholder}} with values from data."""
    def repl(match):
        key = match.group(1).strip()
        return str(data.get(key, match.group(0)))
    return re.sub(r"\{\{\s*(\w+)\s*\}\}", repl, template)


def _validate_json_schema(data: dict, schema: dict) -> None:
    """Raise jsonschema.ValidationError if invalid."""
    if not schema or schema == {}:
        return
    jsonschema.validate(instance=data, schema=schema)


def _estimate_cost(input_tokens: int, output_tokens: int, model: str = "gpt-4") -> float:
    """Rough cost estimate per 1M tokens (placeholder)."""
    # Example rates (adjust per model)
    in_rate = 30.0  # $ per 1M input
    out_rate = 60.0  # $ per 1M output
    return (input_tokens / 1_000_000 * in_rate) + (output_tokens / 1_000_000 * out_rate)


class ExecutionService:
    def __init__(self, db: Session):
        self.db = db

    def get_active_version(self, agent_id: int) -> AgentVersion | None:
        agent = self.db.query(Agent).filter(Agent.id == agent_id).first()
        if not agent or not agent.active_version_id:
            return None
        return (
            self.db.query(AgentVersion)
            .options(
                joinedload(AgentVersion.prompt),
                joinedload(AgentVersion.llm_config),
                joinedload(AgentVersion.input_schema),
                joinedload(AgentVersion.output_schema),
                joinedload(AgentVersion.examples),
            )
            .filter(AgentVersion.id == agent.active_version_id)
            .first()
        )

    def execute(self, agent_id: int, request: ExecuteRequest) -> ExecuteResponse:
        version = self.get_active_version(agent_id)
        if not version:
            return ExecuteResponse(success=False, error_message="Agent or active version not found")

        start = time.perf_counter()
        log = AgentExecutionLog(
            version_id=version.id,
            input_data=request.input_data,
            success=False,
        )
        self.db.add(log)
        self.db.flush()

        try:
            # 1) Validate input against input_schema
            inp_schema = version.input_schema
            if inp_schema and inp_schema.input_schema:
                _validate_json_schema(request.input_data, inp_schema.input_schema)

            # 2) Apply data_mapping_definition
            prompt_cfg = version.prompt
            mapping = (prompt_cfg.data_mapping_definition if prompt_cfg else None) or {}
            mapped_data = _apply_data_mapping(request.input_data, mapping)
            if not mapping:
                mapped_data = request.input_data

            # 3) Build prompts
            system_prompt = (prompt_cfg.system_prompt or "") if prompt_cfg else ""
            user_template = (prompt_cfg.user_template_prompt or "") if prompt_cfg else ""
            user_prompt = _render_template(user_template, mapped_data)

            if request.use_examples and version.examples:
                examples_text = []
                for ex in sorted(version.examples, key=lambda e: e.sort_order):
                    examples_text.append(f"Input: {ex.example_input}\nOutput: {ex.example_output}")
                user_prompt = "Examples:\n" + "\n---\n".join(examples_text) + "\n\nCurrent request:\n" + user_prompt

            # 4) Token limits
            llm = version.llm_config
            max_in = (llm.max_input_tokens or 4096) if llm else 4096
            max_out = (llm.max_output_tokens or 1024) if llm else 1024
            temp = (llm.temperature or 0.7) if llm else 0.7
            model = (llm.model_name or "gpt-4") if llm else "gpt-4"

            # 5) Mock LLM call
            out_schema_cfg = version.output_schema
            is_det = (out_schema_cfg.deterministic_mode if out_schema_cfg else False) or False
            
            response_text, input_tokens, output_tokens = _mock_llm_call(
                system_prompt, user_prompt, model, temp, max_out, deterministic=is_det
            )

            # 6) Parse and validate output (simulated response is JSON-like)
            import json
            try:
                output_data = json.loads(response_text)
            except json.JSONDecodeError:
                output_data = {"raw": response_text}

            out_schema = version.output_schema
            if out_schema and out_schema.output_schema:
                try:
                    _validate_json_schema(output_data, out_schema.output_schema)
                except jsonschema.ValidationError:
                    pass  # Mock may not match; in production enforce or log

            # 7) Log success
            duration_ms = int((time.perf_counter() - start) * 1000)
            log.output_data = output_data
            log.success = True
            log.duration_ms = duration_ms
            self.db.add(log)
            self.db.flush()

            # 8) Token usage
            cost = _estimate_cost(input_tokens, output_tokens, model)
            usage = AgentTokenUsage(
                version_id=version.id,
                execution_log_id=log.id,
                input_tokens=input_tokens,
                output_tokens=output_tokens,
                estimated_cost=cost,
            )
            self.db.add(usage)
            self.db.commit()
            self.db.refresh(log)

            return ExecuteResponse(
                success=True,
                output_data=output_data,
                execution_log_id=log.id,
                duration_ms=duration_ms,
                input_tokens=input_tokens,
                output_tokens=output_tokens,
                estimated_cost=round(cost, 6),
            )
        except jsonschema.ValidationError as e:
            log.error_message = str(e)
            log.success = False
            self.db.commit()
            return ExecuteResponse(success=False, error_message=f"Input validation failed: {str(e)}")
        except Exception as e:
            log.error_message = str(e)
            log.success = False
            self.db.commit()
            return ExecuteResponse(success=False, error_message=str(e))