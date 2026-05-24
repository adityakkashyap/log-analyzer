# Log Analyzer

A full-stack web application for uploading, viewing, and analyzing `.log` files. Built with a React frontend and a FastAPI backend, deployable via Docker.

## Features

- Upload `.log` files via drag-and-drop
- Parse multiple log formats (Python logging, bracket format, simple format)
- Filter logs by level, source, and date range with server-side pagination
- Analytics dashboard with charts — log level breakdown, timeline, and top sources
- Fully Dockerized with nginx as a reverse proxy

## Tech Stack

**Frontend**
- React 19 + Vite
- React Router — client-side SPA navigation
- Axios — HTTP client with environment-aware base URL
- Recharts — analytics charts

**Backend**
- FastAPI — REST API with automatic OpenAPI docs
- SQLAlchemy — ORM with dynamic query building
- Pydantic — request validation and response serialization
- SQLite — lightweight persistent storage
- Uvicorn — ASGI server

**Infrastructure**
- Docker + Docker Compose
- nginx — reverse proxy + static file server (multi-stage build)

## Architecture

```
Browser
  └── nginx (port 80)
        ├── /           → serves React SPA (static files)
        └── /logs/*     → proxies to FastAPI backend (port 8000)

FastAPI
  └── Controller → Service → Repository → SQLite
```

**Backend layers:**
- **Controller** — HTTP endpoints, request/response handling
- **Service** — business logic, orchestration
- **Repository** — all database access via SQLAlchemy
- **Parser** — pure function, converts raw log lines to structured data

## Running with Docker

```bash
docker-compose up --build
```

- Frontend: http://localhost
- Backend API docs: http://localhost:8000/docs

## Running Locally (Development)

**Backend**
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/logs/upload` | Upload a `.log` file |
| GET | `/logs` | Get logs with optional filters + pagination |
| GET | `/logs/uploads` | List all uploads |
| GET | `/logs/analytics/{upload_id}` | Get analytics for an upload |
| GET | `/health` | Health check |

## Project Structure

```
LogAnalyzer/
├── backend/
│   ├── app/
│   │   ├── controllers/    # FastAPI route handlers
│   │   ├── services/       # Business logic
│   │   ├── repositories/   # Database access
│   │   ├── models/         # SQLAlchemy ORM models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── parsers/        # Log file parser
│   │   └── database/       # DB connection + session
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/          # UploadPage, LogViewerPage, DashboardPage
│   │   ├── components/     # Navbar, LevelBadge
│   │   └── services/       # api.js (axios instance)
│   └── nginx.conf
└── docker-compose.yml
```
