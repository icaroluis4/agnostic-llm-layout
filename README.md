# Agnostic LLM Layout

Configurable interface template for demos and prototypes with multi-provider LLM support.

## Quick Start

### Local Development

```bash
# Backend
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Frontend (another terminal)
cd frontend
npm install
npm run dev
```

Access: http://localhost:5173

### Docker Compose

```bash
# Copy the environment file
cp .env.example .env
# Edit .env with your credentials

# Start the containers
docker-compose up --build
```

Access: http://localhost

## Architecture

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   Frontend      │      │   Backend API   │      │  LLM Provider   │
│   (React)       │─────▶│   (FastAPI)     │─────▶│  AWS/Azure/GCP  │
│   :80           │      │   :8000         │      │                 │
└─────────────────┘      └─────────────────┘      └─────────────────┘
                               │
                               ▼
                         ┌───────────┐
                         │  SQLite   │
                         │ (settings)│
                         └───────────┘
```

## Configuration

### LLM Providers

Configure via environment variables in `.env`:

| Provider | Variables |
|----------|-----------|
| **AWS Bedrock** | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` |
| **Azure OpenAI** | `AZURE_OPENAI_API_KEY`, `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_DEPLOYMENT` |
| **Google Vertex AI** | `GCP_PROJECT_ID`, `GCP_LOCATION`, `GOOGLE_APPLICATION_CREDENTIALS` |
| **Custom** | `CUSTOM_LLM_ENDPOINT`, `CUSTOM_LLM_API_KEY` |

### Operation Modes

- **Dev Mode**: Settings Panel visible, all settings editable
- **Prod Mode**: Settings Panel hidden, uses SQLite/CSV settings

```bash
# Enable prod mode
APP_MODE=prod docker-compose up

# Re-enable dev mode in production (via API)
curl -X POST http://localhost:8000/api/admin/dev-mode \
  -H "X-Dev-Secret: your-secret-key"
```

## CSV Import/Export

### Export settings
```bash
curl http://localhost:8000/api/settings/export/csv -o settings.csv
```

### Import settings
```bash
curl -X POST http://localhost:8000/api/settings/import/csv \
  -F "file=@settings.csv"
```

> **Important**: The CSV **does not contain credentials**. Configure them via environment variables.

## Production Deployment

1. Configure `config/settings.csv` with your desired settings
2. Set up environment variables with credentials
3. Start the containers:

```bash
APP_MODE=prod AUTO_IMPORT_CSV=true docker-compose up -d
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/settings` | Returns all settings |
| PUT | `/api/settings` | Updates settings |
| GET | `/api/settings/export/csv` | Exports CSV |
| POST | `/api/settings/import/csv` | Imports CSV |
| GET | `/api/mode` | Returns current mode |
| POST | `/api/mode` | Changes mode (dev→prod) |
| GET | `/api/providers` | Providers status |
| POST | `/chat` | Sends message to LLM |

Swagger Documentation: http://localhost:8000/docs

## Structure

```
LLMLAYOUTS/
├── backend/                # FastAPI Backend
│   ├── main.py            # API Routes
│   ├── database.py        # SQLite
│   ├── csv_handler.py     # CSV Import/Export
│   ├── llm_providers.py   # AWS, Azure, GCP
│   └── Dockerfile
├── frontend/              # React Frontend
│   ├── src/
│   │   ├── components/    # UI Components
│   │   ├── layout/        # Layout components
│   │   └── settings/      # Types and defaults
│   └── Dockerfile
├── config/
│   └── settings.csv       # Default settings
├── docker-compose.yml
├── .env.example
└── .gitignore
```



