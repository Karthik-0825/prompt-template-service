"""Service layer for prompt template operations."""
import re
from typing import Dict, Optional
from sqlalchemy.orm import Session
from app.repositories.prompt_repository import PromptRepository
from app.schemas.prompt import PromptRenderRequest, PromptRenderResponse, PromptTemplateCreate
from app.models.prompt_template import PromptTemplate, PromptVersion


class PromptService:
    """Service for prompt template business logic."""

    def __init__(self, db: Session):
        self.db = db
        self.repository = PromptRepository()

    def create_template(self, template_data: PromptTemplateCreate) -> PromptTemplate:
        """Create a new prompt template."""
        # Extract variables from template content
        variables_in_content = self._extract_variables(template_data.template_content)
        
        # If variables are not provided, create them from template content
        if not template_data.variables:
            from app.schemas.prompt import PromptVariableCreate
            template_data.variables = []
            for var_name in variables_in_content:
                template_data.variables.append(
                    PromptVariableCreate(
                        variable_name=var_name,
                        is_required=True,
                        sample_value=None,
                        description=None,
                    )
                )
        
        return self.repository.create_template(self.db, template_data)

    def get_template(self, template_id: int) -> Optional[PromptTemplate]:
        """Get a template by ID."""
        return self.repository.get_template_by_id(self.db, template_id)

    def get_all_templates(self, skip: int = 0, limit: int = 100):
        """Get all templates."""
        return self.repository.get_all_templates(self.db, skip=skip, limit=limit)

    def update_template(self, template_id: int, template_data):
        """Update a template."""
        return self.repository.update_template(self.db, template_id, template_data)

    def delete_template(self, template_id: int) -> bool:
        """Delete a template."""
        return self.repository.delete_template(self.db, template_id)

    def render_prompt(self, render_request: PromptRenderRequest) -> PromptRenderResponse:
        """Render a prompt template with provided variables."""
        # Get template
        template = self.repository.get_template_by_id(self.db, render_request.template_id)
        if not template:
            raise ValueError(f"Template with id {render_request.template_id} not found")

        # Get version (use specified version or active version)
        if render_request.version_id:
            version = self.repository.get_version_by_id(self.db, render_request.version_id)
            if not version or version.template_id != template.id:
                raise ValueError(f"Version with id {render_request.version_id} not found")
        else:
            version = self.repository.get_active_version(self.db, template.id)
            if not version:
                raise ValueError(f"No active version found for template {template.id}")

        # Get required variables
        variables = self.repository.get_template_variables(self.db, template.id)
        required_vars = {var.variable_name for var in variables if var.is_required}

        # Validate required variables
        missing_vars = required_vars - set(render_request.variables.keys())
        if missing_vars:
            raise ValueError(f"Missing required variables: {', '.join(missing_vars)}")

        # Render the prompt
        rendered_prompt = self._render_template(version.template_content, render_request.variables)

        return PromptRenderResponse(
            rendered_prompt=rendered_prompt,
            template_id=template.id,
            version_number=version.version_number,
            used_variables=render_request.variables,
        )

    def _extract_variables(self, template_content: str) -> set:
        """Extract variable names from template content using {{variable_name}} pattern."""
        pattern = r'\{\{(\w+)\}\}'
        matches = re.findall(pattern, template_content)
        return set(matches)

    def _render_template(self, template_content: str, variables: Dict[str, str]) -> str:
        """Render template content by replacing {{variable_name}} with values."""
        rendered = template_content
        
        for var_name, var_value in variables.items():
            pattern = r'\{\{' + re.escape(var_name) + r'\}\}'
            rendered = re.sub(pattern, str(var_value), rendered)
        
        return rendered
