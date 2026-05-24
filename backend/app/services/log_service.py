import uuid
from datetime import datetime
from typing import List, Optional

from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.parsers.log_parser import parse_log_lines
from app.repositories.log_repository import LogRepository
from app.schemas.log_entry import LogEntryCreate, LogEntryRead, UploadResponse
from app.schemas.upload import AnalyticsResponse, UploadRead


class LogService:
    def __init__(self, db: Session):
        self.repo = LogRepository(db)

    async def handle_upload(self, file: UploadFile) -> UploadResponse:
        upload_id = str(uuid.uuid4())

        content = await file.read()
        lines = content.decode("utf-8").splitlines()
        parsed = parse_log_lines(lines)

        for entry_data in parsed:
            # Create log entry into DB by creating a LogEntryCreate object by destructuring the 
            # entry_data dictionary and adding the upload_id
            self.repo.create_log_entry(
                LogEntryCreate(**entry_data, upload_id=upload_id)
            )

        self.repo.create_upload(
            upload_id=upload_id,
            filename=file.filename,
            entry_count=len(parsed),
        )

        return UploadResponse(
            upload_id=upload_id,
            filename=file.filename,
            message=f"Parsed and stored {len(parsed)} log entries.",
        )

    def get_logs(
        self,
        upload_id: Optional[str] = None,
        level: Optional[str] = None,
        source: Optional[str] = None,
        from_date: Optional[datetime] = None,
        to_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[LogEntryRead]:
        entries = self.repo.get_filtered_entries(
            upload_id=upload_id,
            level=level,
            source=source,
            from_date=from_date,
            to_date=to_date,
            skip=skip,
            limit=limit,
        )
        # Convert from SQLAlchemy models to Pydantic schemas
        return [LogEntryRead.model_validate(e) for e in entries]

    def get_uploads(self) -> List[UploadRead]:
        uploads = self.repo.get_all_uploads()
        return [UploadRead.model_validate(u) for u in uploads]

    def get_analytics(self, upload_id: str) -> AnalyticsResponse:
        total = self.repo.get_entry_count(upload_id)
        if total == 0:
            return AnalyticsResponse(
                upload_id=upload_id,
                total_entries=0,
                by_level=[],
                timeline=[],
                top_sources=[],
            )

        return AnalyticsResponse(
            upload_id=upload_id,
            total_entries=total,
            by_level=self.repo.get_level_counts(upload_id),
            timeline=self.repo.get_timeline(upload_id),
            top_sources=self.repo.get_top_sources(upload_id),
        )
