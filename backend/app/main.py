from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import Base, engine
from app.controllers import log_controller
from app.models import log_entry, upload  # noqa: F401 - ensures tables are registered

Base.metadata.create_all(bind=engine)

# Create FastAPI app instance
app = FastAPI(
    title="Log Analyzer API",
    description="Upload and analyze .log files.",
    version="0.1.0",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server
        "http://localhost:80",    # Docker frontend
        "http://localhost",       # Docker frontend (no port)
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include log controller router
app.include_router(log_controller.router)


# Health check endpoint
@app.get("/health", tags=["health"])
def health_check():
    return {"status": "ok"}
