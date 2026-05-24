from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class UploadRead(BaseModel):
    upload_id: str
    filename: str
    entry_count: int
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class LevelCount(BaseModel):
    level: str
    count: int


class TimelineBucket(BaseModel):
    bucket: str
    count: int


class SourceCount(BaseModel):
    source: str
    count: int


class AnalyticsResponse(BaseModel):
    upload_id: str
    total_entries: int
    by_level: list[LevelCount]
    timeline: list[TimelineBucket]
    top_sources: list[SourceCount]
