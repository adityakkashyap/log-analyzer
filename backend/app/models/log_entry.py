from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.sql import func

from app.database.database import Base


class LogEntry(Base):
    __tablename__ = "log_entries"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, nullable=True)
    level = Column(String(20), nullable=True, index=True)
    source = Column(String(255), nullable=True, index=True)
    message = Column(Text, nullable=False)
    raw_line = Column(Text, nullable=False)
    upload_id = Column(String(36), nullable=False, index=True)
    created_at = Column(DateTime, server_default=func.now())
