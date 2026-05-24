from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.log_entry import LogEntryRead, UploadResponse
from app.schemas.upload import AnalyticsResponse, UploadRead
from app.services.log_service import LogService

# Prefixed
router = APIRouter(prefix="/logs", tags=["logs"])

# DI function
def get_log_service(db: Session = Depends(get_db)) -> LogService:
    return LogService(db)


class LogController:
    @staticmethod
    @router.post("/upload", response_model=UploadResponse, status_code=201)
    async def upload_log_file(
        file: UploadFile = File(...),
        service: LogService = Depends(get_log_service),
    ):
        if not file.filename.endswith(".log"):
            raise HTTPException(status_code=400, detail="Only .log files are accepted.")

        return await service.handle_upload(file)

    @staticmethod
    @router.get("/uploads", response_model=List[UploadRead])
    def list_uploads(service: LogService = Depends(get_log_service)):
        return service.get_uploads()

    @staticmethod
    @router.get("/analytics/{upload_id}", response_model=AnalyticsResponse)
    def get_analytics(
        upload_id: str,
        service: LogService = Depends(get_log_service),
    ):
        return service.get_analytics(upload_id)

    @staticmethod
    @router.get("", response_model=List[LogEntryRead])
    def list_logs(
        upload_id: Optional[str] = Query(None), # Optional - str / None
        level: Optional[str] = Query(None),
        source: Optional[str] = Query(None),
        from_date: Optional[datetime] = Query(None),
        to_date: Optional[datetime] = Query(None),
        skip: int = Query(0, ge=0),
        limit: int = Query(100, ge=1, le=500),
        service: LogService = Depends(get_log_service),
    ):
        return service.get_logs(
            upload_id=upload_id,
            level=level,
            source=source,
            from_date=from_date,
            to_date=to_date,
            skip=skip,
            limit=limit,
        )
