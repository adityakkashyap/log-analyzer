from datetime import datetime
from typing import Optional

from pydantic import BaseModel

# Base schema for log entry - Shared fields between create and read
class LogEntryBase(BaseModel):
    timestamp: Optional[datetime] = None
    level: Optional[str] = None
    source: Optional[str] = None
    message: str
    raw_line: str
    upload_id: str

# Writing to DB
class LogEntryCreate(LogEntryBase):
    pass

# Reading from DB
class LogEntryRead(LogEntryBase):
    id: int
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}

# Response schema for upload
class UploadResponse(BaseModel):
    upload_id: str
    filename: str
    message: str
