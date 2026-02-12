# Prompt Template Management Web App

A production-ready web application for managing prompt templates used by AI Chat Systems, Insight Engines, NL2SQL Systems, and other AI Services.

## Features

- **Prompt Template CRUD**: Create, read, update, and delete prompt templates
- **Versioning**: Manage multiple versions of prompt templates
- **Variable Management**: Define and manage template variables
- **Prompt Rendering**: Render prompts with variable substitution
- **Prompt Testing**: Test prompts from the UI with sample variables
- **Environment Support**: Supports Local, Dev, UAT, and Production environments

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **SQLAlchemy**: ORM for database operations
- **Alembic**: Database migrations
- **Pydantic**: Data validation
- **MySQL 8+**: Database

### Frontend
- **React**: UI framework
- **Vite**: Build tool
- **React Router**: Routing
- **Tailwind CSS**: Styling

### Infrastructure
- **Docker**: Containerization
- **Docker Compose**: Multi-container orchestration

## Project Structure

```
prompt-template-app/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   │       └── prompts.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── database.py
│   │   ├── models/
│   │   │   └── prompt_template.py
│   │   ├── schemas/
│   │   │   └── prompt.py
│   │   ├── services/
│   │   │   └── prompt_service.py
│   │   ├── repositories/
│   │   │   └── prompt_repository.py
│   │   └── main.py
│   ├── alembic/
│   │   ├── versions/
│   │   └── env.py
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.*
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── PromptList.tsx
│   │   │   ├── CreatePrompt.tsx
│   │   │   ├── EditPrompt.tsx
│   │   │   └── TestPrompt.tsx
│   │   ├── api/
│   │   │   └── prompts.ts
│   │   └── App.tsx
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Environment Configuration

The application supports multiple environments:

- **Local**: `.env.local` - For local development
- **Dev**: `.env.dev` - For development server
- **UAT**: `.env.uat` - For UAT environment
- **Production**: `.env.prod` - For production environment

The backend automatically loads the appropriate `.env` file based on the `APP_ENV` environment variable.

### Environment Variables

```bash
# Environment
APP_ENV=local  # local, dev, uat, prod

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root
DB_NAME=prompt_governance

# App Configuration
APP_NAME=Prompt Template Management Platform
DEBUG=false
```

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Git

### Using Docker Compose (Recommended)

1. **Clone the repository** (if not already done):
   ```bash
   git clone <repository-url>
   cd prompt-template-app
   ```

2. **Set environment variables**:
   ```bash
   # Copy example environment file
   cp .env.example backend/.env.local
   
   # Edit backend/.env.local with your database credentials if needed
   ```

3. **Start all services**:
   ```bash
   docker-compose up --build
   ```

   This will start:
   - MySQL database on port 3306
   - Backend API on port 8005
   - Frontend on port 3002

4. **Access the application**:
   - Frontend: http://localhost:3002
   - Backend API: http://localhost:8005
   - API Docs: http://localhost:8005/docs

5. **Initialize database** (first time only):
   ```bash
   # Run migrations (automatically runs on container start)
   docker-compose exec backend alembic upgrade head
   ```

### Manual Setup (Local Development)

#### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create virtual environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**:
   ```bash
   cp .env.local .env
   # Edit .env with your database credentials
   ```

5. **Initialize database**:
   ```bash
   # Make sure MySQL is running
   alembic upgrade head
   ```

6. **Run the backend**:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8005 --reload
   ```

#### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the frontend**:
   ```bash
   npm run dev
   ```

   Frontend will be available at http://localhost:3001 (or port configured in vite.config.ts)

## Database Schema

### Tables

1. **prompt_templates**
   - `id` (PK)
   - `name`
   - `description`
   - `category`
   - `is_active`
   - `created_at`
   - `updated_at`

2. **prompt_versions**
   - `id` (PK)
   - `template_id` (FK)
   - `version_number`
   - `template_content` (TEXT)
   - `is_active_version`
   - `created_at`

3. **prompt_variables**
   - `id` (PK)
   - `template_id` (FK)
   - `variable_name`
   - `is_required`
   - `sample_value`
   - `description`

## API Endpoints

### Health Check
- `GET /health` - Health check endpoint

### Prompt Templates
- `POST /api/prompts` - Create a new prompt template
- `GET /api/prompts` - Get all prompt templates (with pagination)
- `GET /api/prompts/{id}` - Get a specific prompt template
- `PUT /api/prompts/{id}` - Update a prompt template
- `DELETE /api/prompts/{id}` - Delete a prompt template
- `POST /api/prompts/{id}/render` - Render a prompt with variables

### Example API Request

**Create Prompt Template**:
```bash
curl -X POST http://localhost:8005/api/prompts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Customer Support Prompt",
    "description": "Template for customer support interactions",
    "category": "Support",
    "template_content": "Hello {{customer_name}}, thank you for contacting us about {{issue_type}}.",
    "version_number": "1.0.0",
    "variables": [
      {
        "variable_name": "customer_name",
        "is_required": true,
        "sample_value": "John Doe"
      },
      {
        "variable_name": "issue_type",
        "is_required": true,
        "sample_value": "billing"
      }
    ]
  }'
```

**Render Prompt**:
```bash
curl -X POST http://localhost:8005/api/prompts/1/render \
  -H "Content-Type: application/json" \
  -d '{
    "template_id": 1,
    "variables": {
      "customer_name": "Jane Smith",
      "issue_type": "technical support"
    }
  }'
```

## Usage Guide

### Creating a Prompt Template

1. Navigate to "Prompt Templates" in the sidebar
2. Click "New Prompt Template"
3. Fill in the form:
   - **Name**: Template name
   - **Description**: Optional description
   - **Category**: Optional category
   - **Template Content**: Your prompt template using `{{variable_name}}` syntax
   - **Version Number**: Initial version (default: 1.0.0)
4. Variables are automatically extracted from the template content
5. Configure each variable:
   - Mark as required/optional
   - Add sample values
   - Add descriptions
6. Click "Create Prompt Template"

### Testing a Prompt

1. Navigate to a prompt template
2. Click "Test" button
3. Fill in variable values
4. Click "Render Prompt" to see the rendered output

### Editing a Prompt Template

1. Navigate to "Prompt Templates"
2. Click on a template name or "Edit" button
3. Update the fields
4. Click "Save Changes"

## Database Migrations

The project uses Alembic for database migrations.

### Create a new migration:
```bash
docker-compose exec backend alembic revision --autogenerate -m "Description"
```

### Apply migrations:
```bash
docker-compose exec backend alembic upgrade head
```

### Rollback migration:
```bash
docker-compose exec backend alembic downgrade -1
```

## Development

### Running Tests

Tests can be added to the `tests/` directory. Run tests with:
```bash
pytest
```

### Code Quality

- Backend follows PEP 8 style guidelines
- Frontend uses ESLint for code quality
- TypeScript for type safety

## Deployment

### Production Deployment

1. **Set environment variables**:
   ```bash
   cp backend/.env.prod backend/.env
   # Update with production database credentials
   ```

2. **Build and run**:
   ```bash
   docker-compose -f docker-compose.yml up --build -d
   ```

3. **Run migrations**:
   ```bash
   docker-compose exec backend alembic upgrade head
   ```

### Environment-Specific Deployment

Set `APP_ENV` environment variable:
- `APP_ENV=local` - Uses `.env.local`
- `APP_ENV=dev` - Uses `.env.dev`
- `APP_ENV=uat` - Uses `.env.uat`
- `APP_ENV=prod` - Uses `.env.prod`

## Troubleshooting

### Database Connection Issues

1. Ensure MySQL is running
2. Check database credentials in `.env` file
3. Verify network connectivity between containers

### Migration Issues

1. Check Alembic version table: `SELECT * FROM alembic_version;`
2. Review migration files in `alembic/versions/`
3. Manually fix conflicts if needed

### Frontend Not Connecting to Backend

1. Check `vite.config.ts` proxy configuration
2. Verify backend is running on correct port
3. Check CORS settings in `main.py`

## Future Enhancements

The following features are planned but not yet implemented:
- RBAC (Role-Based Access Control)
- Multi-Tenant support
- Prompt Analytics
- LLM Direct Integration
- Event Streaming

## License

[Add your license here]

## Support

For issues and questions, please contact [your support contact].
