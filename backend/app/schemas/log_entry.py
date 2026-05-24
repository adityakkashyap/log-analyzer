from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class LogEntryBase(BaseModel):
    timestamp: Optional[datetime] = None
    level: Optional[str] = None
    source: Optional[str] = None
    message: str
    raw_line: str
    upload_id: str


class LogEntryCreate(LogEntryBase):
    pass


class LogEntryRead(LogEntryBase):
    id: int
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class UploadResponse(BaseModel):
    upload_id: str
    filename: str
    message: str
