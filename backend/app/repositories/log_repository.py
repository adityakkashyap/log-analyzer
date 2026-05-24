from datetime import datetime
from typing import Dict, List, Optional

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.log_entry import LogEntry
from app.models.upload import Upload
from app.schemas.log_entry import LogEntryCreate


class LogRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_log_entry(self, entry: LogEntryCreate) -> LogEntry:
        db_entry = LogEntry(**entry.model_dump()) # Create SQLAlchemy model from Pydantic schema
        self.db.add(db_entry)
        self.db.commit()
        self.db.refresh(db_entry)
        return db_entry

    def get_entries_by_upload(self, upload_id: str) -> List[LogEntry]:
        # Use LogEntry model to query database for entries with matching upload_id
        return self.db.query(LogEntry).filter(LogEntry.upload_id == upload_id).all()

    def get_filtered_entries(
        self,
        upload_id: Optional[str] = None,
        level: Optional[str] = None,
        source: Optional[str] = None,
        from_date: Optional[datetime] = None,
        to_date: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[LogEntry]:
        query = self.db.query(LogEntry) # Base query
        if upload_id:
            query = query.filter(LogEntry.upload_id == upload_id)
        if level:
            query = query.filter(LogEntry.level == level.upper())
        if source:
            query = query.filter(LogEntry.source.ilike(f"%{source}%"))
        if from_date:
            query = query.filter(LogEntry.timestamp >= from_date)
        if to_date:
            query = query.filter(LogEntry.timestamp <= to_date)
        return query.order_by(LogEntry.timestamp).offset(skip).limit(limit).all()

    def create_upload(self, upload_id: str, filename: str, entry_count: int) -> Upload:
        db_upload = Upload(upload_id=upload_id, filename=filename, entry_count=entry_count)
        self.db.add(db_upload)
        self.db.commit()
        self.db.refresh(db_upload)
        return db_upload

    def get_all_uploads(self) -> List[Upload]:
        return self.db.query(Upload).order_by(Upload.created_at.desc()).all()

    def get_entry_count(self, upload_id: str) -> int:
        return self.db.query(func.count(LogEntry.id)).filter(LogEntry.upload_id == upload_id).scalar()

    def get_level_counts(self, upload_id: str) -> List[Dict]:
        rows = (
            self.db.query(LogEntry.level, func.count(LogEntry.id).label("count"))
            .filter(LogEntry.upload_id == upload_id)
            .group_by(LogEntry.level)
            .all()
        )
        return [{"level": row.level or "UNKNOWN", "count": row.count} for row in rows]

    def get_timeline(self, upload_id: str) -> List[Dict]:
        # Bucket the entries by hour [{"bucket": "2024-01-15 08:00", "count": 3}]
        rows = (
            self.db.query(
                func.strftime("%Y-%m-%d %H:00", LogEntry.timestamp).label("bucket"),
                func.count(LogEntry.id).label("count"),
            )
            .filter(LogEntry.upload_id == upload_id, LogEntry.timestamp.isnot(None))
            .group_by("bucket")
            .order_by("bucket")
            .all()
        )
        return [{"bucket": row.bucket, "count": row.count} for row in rows]

    # Count occurrences of each source (Group by source)
    def get_top_sources(self, upload_id: str, limit: int = 10) -> List[Dict]:
        rows = (
            self.db.query(LogEntry.source, func.count(LogEntry.id).label("count"))
            .filter(LogEntry.upload_id == upload_id, LogEntry.source.isnot(None))
            .group_by(LogEntry.source)
            .order_by(func.count(LogEntry.id).desc())
            .limit(limit)
            .all()
        )
        return [{"source": row.source, "count": row.count} for row in rows]
