"""API routes for prompt templates."""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.prompt_service import PromptService
from app.schemas.prompt import (
    PromptTemplateCreate,
    PromptTemplateUpdate,
    PromptTemplateResponse,
    PromptTemplateListResponse,
    PromptRenderRequest,
    PromptRenderResponse,
)

router = APIRouter(prefix="/prompts", tags=["prompts"])


@router.post("", response_model=PromptTemplateResponse, status_code=status.HTTP_201_CREATED)
def create_prompt(
    prompt_data: PromptTemplateCreate,
    db: Session = Depends(get_db),
):
    """Create a new prompt template."""
    try:
        service = PromptService(db)
        template = service.create_template(prompt_data)
        return template
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.get("", response_model=List[PromptTemplateListResponse])
def get_prompts(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    """Get all prompt templates."""
    service = PromptService(db)
    templates = service.get_all_templates(skip=skip, limit=limit)
    
    # Transform to list response format
    result = []
    for template in templates:
        active_version = None
        for version in template.versions:
            if version.is_active_version:
                active_version = version.version_number
                break
        
        result.append(PromptTemplateListResponse(
            id=template.id,
            name=template.name,
            description=template.description,
            category=template.category,
            is_active=template.is_active,
            created_at=template.created_at,
            updated_at=template.updated_at,
            active_version=active_version,
        ))
    
    return result


@router.get("/{template_id}", response_model=PromptTemplateResponse)
def get_prompt(
    template_id: int,
    db: Session = Depends(get_db),
):
    """Get a prompt template by ID."""
    service = PromptService(db)
    template = service.get_template(template_id)
    
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Prompt template with id {template_id} not found",
        )
    
    return template


@router.put("/{template_id}", response_model=PromptTemplateResponse)
def update_prompt(
    template_id: int,
    prompt_data: PromptTemplateUpdate,
    db: Session = Depends(get_db),
):
    """Update a prompt template."""
    service = PromptService(db)
    template = service.update_template(template_id, prompt_data)
    
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Prompt template with id {template_id} not found",
        )
    
    return template


@router.delete("/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_prompt(
    template_id: int,
    db: Session = Depends(get_db),
):
    """Delete a prompt template."""
    service = PromptService(db)
    success = service.delete_template(template_id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Prompt template with id {template_id} not found",
        )


@router.post("/{template_id}/render", response_model=PromptRenderResponse)
def render_prompt(
    template_id: int,
    render_request: PromptRenderRequest,
    db: Session = Depends(get_db),
):
    """Render a prompt template with provided variables."""
    # Ensure template_id matches
    render_request.template_id = template_id
    
    try:
        service = PromptService(db)
        result = service.render_prompt(render_request)
        return result
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error rendering prompt: {str(e)}",
        )
