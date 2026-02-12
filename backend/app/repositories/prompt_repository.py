"""Repository for prompt template database operations."""
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.models.prompt_template import PromptTemplate, PromptVersion, PromptVariable
from app.schemas.prompt import PromptTemplateCreate, PromptTemplateUpdate, PromptVersionCreate


class PromptRepository:
    """Repository for prompt template operations."""

    @staticmethod
    def create_template(db: Session, template_data: PromptTemplateCreate) -> PromptTemplate:
        """Create a new prompt template with initial version."""
        # Create template
        template = PromptTemplate(
            name=template_data.name,
            description=template_data.description,
            category=template_data.category,
            is_active=template_data.is_active,
        )
        db.add(template)
        db.flush()

        # Create initial version
        version = PromptVersion(
            template_id=template.id,
            version_number=template_data.version_number,
            template_content=template_data.template_content,
            is_active_version=True,
        )
        db.add(version)

        # Create variables if provided
        if template_data.variables:
            for var_data in template_data.variables:
                variable = PromptVariable(
                    template_id=template.id,
                    variable_name=var_data.variable_name,
                    is_required=var_data.is_required,
                    sample_value=var_data.sample_value,
                    description=var_data.description,
                )
                db.add(variable)

        db.commit()
        db.refresh(template)
        return template

    @staticmethod
    def get_template_by_id(db: Session, template_id: int) -> Optional[PromptTemplate]:
        """Get a template by ID."""
        return db.query(PromptTemplate).filter(PromptTemplate.id == template_id).first()

    @staticmethod
    def get_all_templates(db: Session, skip: int = 0, limit: int = 100) -> List[PromptTemplate]:
        """Get all templates with pagination."""
        return db.query(PromptTemplate).offset(skip).limit(limit).all()

    @staticmethod
    def update_template(
        db: Session, template_id: int, template_data: PromptTemplateUpdate
    ) -> Optional[PromptTemplate]:
        """Update a template."""
        template = db.query(PromptTemplate).filter(PromptTemplate.id == template_id).first()
        if not template:
            return None

        # Handle version update if content is provided
        if template_data.template_content:
            # Deactivate current active versions
            db.query(PromptVersion).filter(
                and_(
                    PromptVersion.template_id == template_id,
                    PromptVersion.is_active_version == True
                )
            ).update({"is_active_version": False})

            # Determine new version number if not provided
            new_version_number = template_data.version_number
            if not new_version_number:
                # Find the latest version and increment it if it's numeric
                latest = db.query(PromptVersion).filter(
                    PromptVersion.template_id == template_id
                ).order_by(PromptVersion.created_at.desc()).first()
                if latest:
                    try:
                        # Simple version incrementing (e.g. 1.0.0 -> 1.0.1)
                        parts = latest.version_number.split('.')
                        parts[-1] = str(int(parts[-1]) + 1)
                        new_version_number = '.'.join(parts)
                    except (ValueError, IndexError):
                        new_version_number = f"{latest.version_number}_new"
                else:
                    new_version_number = "1.0.0"

            # Create new version
            new_version = PromptVersion(
                template_id=template_id,
                version_number=new_version_number,
                template_content=template_data.template_content,
                is_active_version=True,
            )
            db.add(new_version)

        # Update base template fields
        update_data = template_data.model_dump(exclude_unset=True, exclude={'template_content', 'version_number'})
        for field, value in update_data.items():
            setattr(template, field, value)

        db.commit()
        db.refresh(template)
        return template

    @staticmethod
    def delete_template(db: Session, template_id: int) -> bool:
        """Delete a template."""
        template = db.query(PromptTemplate).filter(PromptTemplate.id == template_id).first()
        if not template:
            return False

        db.delete(template)
        db.commit()
        return True

    @staticmethod
    def create_version(
        db: Session, template_id: int, version_data: PromptVersionCreate
    ) -> Optional[PromptVersion]:
        """Create a new version for a template."""
        template = db.query(PromptTemplate).filter(PromptTemplate.id == template_id).first()
        if not template:
            return None

        # If this is set as active, deactivate other versions
        if version_data.is_active_version:
            db.query(PromptVersion).filter(
                and_(
                    PromptVersion.template_id == template_id,
                    PromptVersion.is_active_version == True
                )
            ).update({"is_active_version": False})

        version = PromptVersion(
            template_id=template_id,
            version_number=version_data.version_number,
            template_content=version_data.template_content,
            is_active_version=version_data.is_active_version,
        )
        db.add(version)
        db.commit()
        db.refresh(version)
        return version

    @staticmethod
    def get_active_version(db: Session, template_id: int) -> Optional[PromptVersion]:
        """Get the active version of a template."""
        return db.query(PromptVersion).filter(
            and_(
                PromptVersion.template_id == template_id,
                PromptVersion.is_active_version == True
            )
        ).first()

    @staticmethod
    def get_version_by_id(db: Session, version_id: int) -> Optional[PromptVersion]:
        """Get a version by ID."""
        return db.query(PromptVersion).filter(PromptVersion.id == version_id).first()

    @staticmethod
    def get_all_versions(db: Session, template_id: int) -> List[PromptVersion]:
        """Get all versions for a template."""
        return db.query(PromptVersion).filter(
            PromptVersion.template_id == template_id
        ).order_by(PromptVersion.created_at.desc()).all()

    @staticmethod
    def create_variable(
        db: Session, template_id: int, variable_data
    ) -> Optional[PromptVariable]:
        """Create a variable for a template."""
        template = db.query(PromptTemplate).filter(PromptTemplate.id == template_id).first()
        if not template:
            return None

        variable = PromptVariable(
            template_id=template_id,
            variable_name=variable_data.variable_name,
            is_required=variable_data.is_required,
            sample_value=variable_data.sample_value,
            description=variable_data.description,
        )
        db.add(variable)
        db.commit()
        db.refresh(variable)
        return variable

    @staticmethod
    def get_template_variables(db: Session, template_id: int) -> List[PromptVariable]:
        """Get all variables for a template."""
        return db.query(PromptVariable).filter(
            PromptVariable.template_id == template_id
        ).all()
